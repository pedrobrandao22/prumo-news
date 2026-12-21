#!/usr/bin/env python3
"""Pedidos de troca de foto do Leitor (21/12, pedido do Pedro: ligar o Leitor à troca de foto).

  python3 -I tools/leitor_fotos.py pedidos.json [--raiz .]

pedidos.json (escrito pelo Leitor): [{"noticia": "<id ou título da notícia>", "mostrar": ["termo 1", "termo 2"], "motivo": "..."}]
Confere cada pedido contra o feed.json (a notícia existe? os termos são nomes curtos?) e grava leitor-fotos.json na
raiz do repositório: {"dia", "pedidos": [{"id", "titulo", "mostrar", "motivo"}]}. Quem troca a foto é o robô de fotos
(tools/fotos_busca.py), sem IA: recusa a foto que está no ar para a notícia e procura os termos pedidos.
No máximo 10 pedidos por dia. Pedido que não passa é só avisado (não trava os outros).
"""
import json, os, re, sys, unicodedata
from datetime import datetime, timedelta, timezone
SP = timezone(timedelta(hours=-3)); MAX = 10


def norm(s):
    t = unicodedata.normalize("NFD", str(s or "")); t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", t.lower()).strip()


def acha(feed, noticia):
    ps = [p for p in feed.get("pautas") or [] if isinstance(p, dict) and isinstance(p.get("id"), str)]
    n = str(noticia or "").strip()
    for p in ps:
        if p["id"] == n: return p
    alvo = norm(n)
    if len(alvo) < 12: return None
    tit = lambda p: norm((p.get("neutro") or {}).get("titulo"))
    iguais = [p for p in ps if tit(p) == alvo] or [p for p in ps if tit(p).startswith(alvo) or alvo.startswith(tit(p)) and len(tit(p)) >= 20]
    return iguais[0] if len(iguais) == 1 else None


def termos(v):
    if isinstance(v, str): v = [v]
    out = []
    for t in v if isinstance(v, list) else []:
        if not isinstance(t, str): continue
        t = re.sub(r"\s+", " ", t).strip()
        if 3 <= len(t) <= 60 and not re.search(r"https?://|[\"<>|{}\[\]]", t) and len(t.split()) <= 6 and norm(t) not in [norm(x) for x in out]: out.append(t)
    return out[:3]


def confere(feed, pedidos, dia):
    ok, avisos, vistos = [], [], set()
    for i, x in enumerate(pedidos if isinstance(pedidos, list) else []):
        if not isinstance(x, dict): avisos.append(f"pedido {i + 1}: não é um objeto"); continue
        p = acha(feed, x.get("noticia") or x.get("id"))
        if not p: avisos.append(f"pedido {i + 1}: não achei a notícia '{str(x.get('noticia') or x.get('id'))[:60]}' na edição (use o id ou o título inteiro)"); continue
        if p["id"] in vistos: continue
        ts = termos(x.get("mostrar"))
        if not ts: avisos.append(f"pedido {i + 1} ({p['id']}): faltou 'mostrar' (1 a 3 termos curtos: o nome da pessoa, do lugar ou da coisa)"); continue
        if len(ok) >= MAX: avisos.append(f"pedido {i + 1}: passou de {MAX} por dia, ficou de fora"); continue
        vistos.add(p["id"])
        ok.append({"id": p["id"], "titulo": str((p.get("neutro") or {}).get("titulo") or "")[:100], "mostrar": ts,
                   "motivo": re.sub(r"\s+", " ", str(x.get("motivo") or ""))[:160]})
    return {"dia": dia, "pedidos": ok}, avisos


def main(argv):
    if len(argv) < 2: print(__doc__); return 2
    raiz = argv[argv.index("--raiz") + 1] if "--raiz" in argv else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
    feed = json.load(open(os.path.join(raiz, "feed.json"), encoding="utf-8"))
    pedidos = json.load(open(argv[1], encoding="utf-8"))
    res, avisos = confere(feed, pedidos, datetime.now(SP).strftime("%Y-%m-%d"))
    for a in avisos: print("AVISO:", a)
    if not res["pedidos"]: print("nenhum pedido válido: nada gravado"); return 1
    with open(os.path.join(raiz, "leitor-fotos.json"), "w", encoding="utf-8") as fh: json.dump(res, fh, ensure_ascii=False, indent=1)
    print(f"leitor-fotos.json: {len(res['pedidos'])} pedido(s) — " + "; ".join(f"{x['id']} → {x['mostrar'][0]}" for x in res["pedidos"]))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
