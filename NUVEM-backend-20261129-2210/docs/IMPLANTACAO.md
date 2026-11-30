# Implantação

Checklist completo para colocar em produção com domínio, TLS, backup e vigilância. Nenhum passo depende de adivinhação.

## 0. Pré-requisitos
- VPS Linux com 2 vCPU / 4 GB (para o produto; aparelhos ficam no provedor)
- Node 20+, `ffmpeg`/`ffprobe` no PATH
- Domínio com DNS em Cloudflare
- `ARMCLOUD_AK` e `ARMCLOUD_SK` (provedor de aparelhos)
- Chave do gateway Pix (Asaas) e segredo do webhook

## 1. Sistema
```bash
sudo adduser --system --group blm
sudo mkdir -p /srv/blm && sudo chown blm:blm /srv/blm
sudo apt update && sudo apt install -y ffmpeg nginx certbot python3-certbot-nginx
```

## 2. Código e dependências
```bash
sudo -u blm git clone <repo> /srv/blm/app
cd /srv/blm/app
sudo -u blm npm ci --omit=dev
```

## 3. Segredos (`/srv/blm/app/.env`, modo 600, dono blm)
```
NODE_ENV=production
PORT=8800
BLM_SECRET=<32 bytes aleatórios>
BLM_DATA_DIR=/srv/blm/data
BLM_MEDIA_DIR=/srv/blm/media
BLM_PROVIDER=armcloud
ARMCLOUD_AK=...
ARMCLOUD_SK=...
BLM_PIX_KEY=<chave Pix>
BLM_PIX_WEBHOOK_SECRET=<segredo>
```
`chmod 600 .env` e nunca versionar.

## 4. Build e serviço
```bash
sudo -u blm npm run build
sudo tee /etc/systemd/system/blm.service >/dev/null <<'EOF'
[Unit]
Description=BlackLiveMobili
After=network.target

[Service]
User=blm
WorkingDirectory=/srv/blm/app
EnvironmentFile=/srv/blm/app/.env
ExecStart=/usr/bin/node node_modules/next/dist/bin/next start -p 8800 -H 127.0.0.1
Restart=always
RestartSec=3
NoNewPrivileges=yes
PrivateTmp=yes
ProtectSystem=full
ReadWritePaths=/srv/blm

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload && sudo systemctl enable --now blm
```

## 5. Nginx e TLS
```nginx
server {
  server_name blm.semprefoisua.com.br;
  client_max_body_size 512m;

  location / {
    proxy_pass http://127.0.0.1:8800;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_read_timeout 900s;
  }
}
```
```bash
sudo certbot --nginx -d blm.semprefoisua.com.br --redirect
```

## 6. Cloudflare
1. Proxy ligado (nuvem laranja), SSL **Full (strict)**.
2. WAF: Bot Fight Mode, rate limit 60 req/min por IP em `/login` e `/api/auth/*`.
3. Desafio gerenciado em `/login` após 10 falhas.
4. `client_max_body_size` compatível com o nginx acima.

## 7. Banco e mídia
- Backup diário: `sqlite3 /srv/blm/data/blm.db ".backup '/srv/blm/backup/blm-$(date +%F).db'"` em cron 03:00, retenção 14 dias.
- Mídia: sincronizar `/srv/blm/media` para storage externo (`rclone`), retenção conforme cota.
- Testar restauração uma vez por mês em máquina separada.

## 8. Vigilância
- `/anti-recon` revisado na primeira semana, depois semanal.
- Alerta externo (Uptime Kuma) em `/login` e `/__canary/ping`.
- Log do systemd em `journalctl -u blm` com rotação (`journald` já limita).
- Rodar `nuclei -u https://blm...` e `ffuf -w paths.txt` uma vez por mês; tudo que aparecer deve virar regra.

## 9. Pós-deploy (smoke)
```bash
bash scripts/smoke.sh
curl -s -o /dev/null -w "%{http_code}\n" https://blm.semprefoisua.com.br/.env   # 403
curl -s -D- -o /dev/null https://blm.semprefoisua.com.br/__canary/ping | grep -i canary
curl -s -D- -o /dev/null https://blm.semprefoisua.com.br/login | grep -i strict-transport
```

## 10. Rollback
```bash
sudo systemctl stop blm
sudo -u blm git -C /srv/blm/app checkout <commit-anterior>
sudo -u blm npm ci --omit=dev && sudo -u blm npm run build
sudo systemctl start blm
```
Banco: restaurar o backup do dia anterior se houver migração problemática.

## 11. Go-live
1. Teste de compra real com valor mínimo e reembolso.
2. Provisionar 1 aparelho real e fazer LIVE de 5 min com vídeo na câmera.
3. Conferir extrato, cobrança e relatório.
4. Só então abrir tráfego.
