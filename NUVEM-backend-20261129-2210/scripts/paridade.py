import os, re, unicodedata, json, glob

TELA_DIR = "docs/referencia/telas"
MAPA = {
 "apps": "app/(panel)/apps/page.tsx", "tarefas": "app/(panel)/tarefas/page.tsx",
 "afiliados": "app/(panel)/afiliados/page.tsx", "amostras": "app/(panel)/amostras/page.tsx",
 "central": "app/(panel)/central/page.tsx", "grupo-vip": "app/(panel)/grupo-vip/page.tsx",
 "equipe": "app/(panel)/equipe/page.tsx", "videos": "app/(panel)/videos/page.tsx",
 "traducao": "app/(panel)/traducao/page.tsx", "ajuda": "app/(panel)/ajuda/page.tsx",
 "seguranca": "app/(panel)/seguranca/page.tsx", "config": "app/(panel)/configuracoes/page.tsx",
 "acesso-privado": "app/(panel)/acesso-privado/page.tsx", "saldo": "app/(panel)/carteira/page.tsx",
 "protecoes": "app/(panel)/central/page.tsx",
 "player-tela": "app/(panel)/dispositivo/[id]/page.tsx",
 "player-tela-cheia": "app/(panel)/dispositivo/[id]/page.tsx",
}

def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9 ]", " ", s)

SIDEBAR = set(["Operação","Celulares","Vídeos e imagens","Tarefas automáticas","Aplicativos","Proxy","Amostras grátis","Ferramentas","Tradução de vídeo","Central da LIVE","Comunidade","Grupo VIP","Conta","Saldo","Alugar celular","Afiliados","Equipe","Ajuda","Sair da conta","Instalar no celular","Acesso privado"])

def candidatos(txt):
    out = set()
    for l in txt.splitlines():
        l = l.strip()
        if not (4 <= len(l) <= 42): continue
        if re.fullmatch(r"[\d.,:/\-\s]+", l): continue
        if l.startswith("http"): continue
        if l in SIDEBAR: continue
        out.add(l)
    return sorted(out)

linhas = ["# Matriz de paridade (alvo → nosso)", "", "Gerado a partir dos textos capturados. `falta` = o rótulo existe no alvo e não aparece no nosso código.", ""]
for nome, alvo in MAPA.items():
    f = f"{TELA_DIR}/{nome}.txt"
    if not os.path.exists(f): continue
    txt = open(f, encoding="utf-8", errors="ignore").read()
    extra = ""
    for cat in ("lib/guia-conteudo.ts", "lib/catalogo-apps.ts", "lib/catalogo-tarefas.ts", "components/faixa-contexto.tsx", "components/sidebar.tsx", "components/topbar.tsx", "app/(panel)/layout.tsx"):
        if os.path.exists(cat): extra += open(cat, encoding="utf-8").read()
    canalvo = (norm(open(alvo, encoding="utf-8").read()) if os.path.exists(alvo) else "") + norm(extra)
    cands = candidatos(txt)
    faltando = [c for c in cands if norm(c) and norm(c) not in canalvo]
    cobertura = round(100 * (len(cands) - len(faltando)) / max(1, len(cands)))
    linhas.append(f"## {nome} — {cobertura}% ({len(cands)-len(faltando)}/{len(cands)})")
    if not os.path.exists(alvo): linhas.append("- TELA NÃO EXISTE no nosso app")
    for c in faltando: linhas.append(f"- falta: {c}")
    linhas.append("")
open("docs/PARIDADE.md", "w", encoding="utf-8").write("\n".join(linhas))
print("\n".join(l for l in linhas if l.startswith("## ") or "NAO EXISTE" in l or "NAO EXISTE no" in l))
