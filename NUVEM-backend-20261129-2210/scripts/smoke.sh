#!/usr/bin/env bash
# Teste de fumaça ponta a ponta. Uso: bash scripts/smoke.sh
set -euo pipefail
B=http://127.0.0.1:8800
J=$(mktemp)
PY=~/.local/share/pentest-venv/bin/python

req() { curl -s --noproxy "*" -b "$J" -c "$J" "$@"; }

echo "1. login"; req -o /dev/null -w "%{http_code}\n" -X POST $B/api/auth/login \
  -H 'Content-Type: application/json' -d '{"email":"dvs@blacklive.app","password":"BlackLive#2026"}'

echo "2. cria aparelho e confere coerência"
DEV=$(req -X POST $B/api/devices -H 'Content-Type: application/json' -d '{"label":"smoke","pais":"BR"}')
echo "$DEV" | $PY -c "import sys,json;d=json.load(sys.stdin);f=d['fingerprint'];print('imei',f['imei'],'mac',f['mac_wifi'],'coerencia',d['coerencia'])"
ID=$(echo "$DEV" | $PY -c 'import sys,json;print(json.load(sys.stdin)["id"])')

echo "3. token"
TOK=$(req -X POST $B/api/tokens -H 'Content-Type: application/json' -d '{"nome":"smoke","escopo":"write"}' | $PY -c 'import sys,json;print(json.load(sys.stdin)["token"])')
echo "${TOK:0:12}…"

echo "4. lista por bearer"; curl -s --noproxy '*' -H "Authorization: Bearer $TOK" $B/api/v1/devices | head -c 120; echo

echo "5. adb"; curl -s --noproxy '*' -H "Authorization: Bearer $TOK" -X POST $B/api/v1/devices/$ID/adb \
  -H 'Content-Type: application/json' -d '{"comando":"getprop ro.product.model"}'; echo

echo "6. vídeo + fila + injeção"
VID=$(req -X POST $B/api/videos -H 'Content-Type: application/json' -d '{"title":"smoke video","seconds":5}' | $PY -c 'import sys,json;print(json.load(sys.stdin)["id"])')
req -X PUT $B/api/devices/$ID/camera -H 'Content-Type: application/json' -d "{\"videoId\":$VID}"; echo
curl -s --noproxy '*' -b "$J" -o /dev/null -w "inject http %{http_code} em %{time_total}s\n" -X POST $B/api/devices/$ID/camera \
  -H 'Content-Type: application/json' -d "{\"videoId\":$VID,\"loop\":true}"
sleep 2; req $B/api/devices/$ID/camera; echo
req -X DELETE $B/api/devices/$ID/camera >/dev/null; echo "parado"

echo "7. pix + confirmação"
PIX=$(req -X POST $B/api/checkout/trial)
CODE=$(echo "$PIX" | $PY -c 'import sys,json;print(json.load(sys.stdin)["pix"])')
OID=$(echo "$PIX" | $PY -c 'import sys,json;print(json.load(sys.stdin)["orderId"])')
$PY - "$CODE" <<'EOF'
import sys
c=sys.argv[1]
def crc(p):
    x=0xffff
    for ch in p:
        x^=ord(ch)<<8
        for _ in range(8): x=((x<<1)^0x1021)&0xffff if x&0x8000 else (x<<1)&0xffff
    return format(x,'04X')
print("crc", "ok" if crc(c[:-4])==c[-4:] else "ERRO", "len", len(c))
EOF
req -X PUT $B/api/checkout/trial -H 'Content-Type: application/json' -d "{\"orderId\":$OID}" | head -c 160; echo

echo "fim"
rm -f "$J"
