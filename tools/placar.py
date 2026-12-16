#!/usr/bin/env python3
"""Placar diário das metas de conteúdo (16/12/2026). Sem IA e sem rede: lê o histórico do git.

uso: python3 tools/placar.py [--dias 14] [-o placar.json]

Para cada dia (hora de Brasília) conta, comparando cada gravação do feed.json com a anterior:
  noticias_novas   pautas que entraram        notas_novas   curtas (breve com texto) que entraram
  com_fato_novo    pautas que já estavam e ganharam atualização (hora mais nova ou mais itens em atualizacoes)
  manchete_assunto vezes em que a manchete trocou de assunto     manchete_titulo  vezes em que o título dela mudou
  radar            gravações do novidades.json no dia (o robô de Manchetes)
  capa_7h          das 8 primeiras da Capa na 1ª edição depois das 6h30, quantas tinham fato das últimas 24 h
As metas ficam no próprio arquivo (degrau = em 2 semanas; alvo = objetivo final).
"""
import argparse, collections, datetime, json, subprocess, sys

BR = datetime.timezone(datetime.timedelta(hours=-3))
METAS = {
    "radar": {"degrau": 100, "alvo": 100, "nome": "Leituras do radar gravadas"},
    "noticias_novas": {"degrau": 8, "alvo": 12, "nome": "Notícias novas"},
    "notas_novas": {"degrau": 30, "alvo": 40, "nome": "Notas novas"},
    "com_fato_novo": {"degrau": 8, "alvo": 12, "nome": "Notícias com fato novo"},
    "capa_7h": {"degrau": 6, "alvo": 8, "nome": "8 primeiras da Capa das 7h com fato das últimas 24 h"},
}


def sh(*a):
    return subprocess.run(a, capture_output=True, text=True).stdout


def hora(s):
    try:
        return datetime.datetime.fromisoformat(s)
    except Exception:
        return None


def titulo(p):
    n = p.get("neutro")
    return (n or {}).get("titulo") if isinstance(n, dict) else None


def retrato(f):
    """O que interessa de uma gravação do feed."""
    P = {p["id"]: p for p in f.get("pautas") or [] if p.get("id")}
    B = {(b.get("url") or b.get("titulo")) for b in f.get("breves") or [] if b.get("texto")}
    capa = f.get("capa") or {}
    m = capa.get("manchete")
    ordem = [i for i in [m] + list(capa.get("destaques") or []) if i in P]
    ordem += [p["id"] for p in sorted(P.values(), key=lambda p: -(p.get("prioridade") or 0)) if p["id"] not in ordem]
    return {"P": P, "B": B, "manchete": m, "manchete_titulo": titulo(P.get(m, {})), "ordem": ordem}


def compara(ant, cur, c):
    c["noticias_novas"] += len(set(cur["P"]) - set(ant["P"]))
    c["notas_novas"] += len(cur["B"] - ant["B"])
    for i in set(cur["P"]) & set(ant["P"]):
        a, b = cur["P"][i], ant["P"][i]
        ha, hb = hora(a.get("hora")), hora(b.get("hora"))
        if (ha and hb and ha > hb) or len(a.get("atualizacoes") or []) > len(b.get("atualizacoes") or []):
            c["com_fato_novo"] += 1
    if cur["manchete"] != ant["manchete"]:
        c["manchete_assunto"] += 1
    elif cur["manchete_titulo"] != ant["manchete_titulo"]:
        c["manchete_titulo"] += 1


def capa_fresca(r, quando, n=8):
    ids = r["ordem"][:n]
    ok = 0
    for i in ids:
        h = hora(r["P"][i].get("hora"))
        if h and (quando - h).total_seconds() <= 24 * 3600:
            ok += 1
    return ok, len(ids)


def placar(dias=14):
    desde = (datetime.datetime.now(BR) - datetime.timedelta(days=dias + 1)).strftime("%Y-%m-%dT00:00:00-03:00")
    D = collections.defaultdict(collections.Counter)
    capa = {}
    ant = None
    for l in sh("git", "log", "--since=" + desde, "--format=%H %cI", "--reverse", "--", "feed.json").splitlines():
        h, t = l.split()
        q = datetime.datetime.fromisoformat(t).astimezone(BR)
        try:
            cur = retrato(json.loads(sh("git", "show", h + ":feed.json")))
        except Exception:
            continue
        d = q.strftime("%Y-%m-%d")
        D[d]["edicoes"] += 1
        if ant:
            compara(ant, cur, D[d])
        if d not in capa and q.strftime("%H%M") >= "0630":
            capa[d] = capa_fresca(cur, q)
        ant = cur
    for l in sh("git", "log", "--since=" + desde, "--format=%cI", "--", "novidades.json").splitlines():
        D[datetime.datetime.fromisoformat(l).astimezone(BR).strftime("%Y-%m-%d")]["radar"] += 1
    hoje = datetime.datetime.now(BR).strftime("%Y-%m-%d")
    out = []
    for d in sorted(D)[1:]:  # o 1º dia da janela não tem "anterior" completo
        c = D[d]
        item = {"dia": d, "parcial": d == hoje}
        for k in ("edicoes", "radar", "noticias_novas", "notas_novas", "com_fato_novo", "manchete_assunto", "manchete_titulo"):
            item[k] = c[k]
        if d in capa:
            item["capa_7h"], item["capa_7h_de"] = capa[d]
        out.append(item)
    return {"gerado": datetime.datetime.now(BR).isoformat(timespec="seconds"), "metas": METAS, "dias": out[-dias:]}


def tabela(p):
    ks = [("radar", "radar"), ("noticias_novas", "notícias"), ("notas_novas", "notas"), ("com_fato_novo", "fato novo"),
          ("manchete_assunto", "manch.troca"), ("manchete_titulo", "manch.título"), ("capa_7h", "capa 7h")]
    ls = ["dia         " + " ".join(n.rjust(12) for _, n in ks)]
    for d in p["dias"]:
        ls.append(d["dia"] + ("*" if d["parcial"] else " ") + " " + " ".join(str(d.get(k, "-")).rjust(12) for k, _ in ks))
    return "\n".join(ls)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--dias", type=int, default=14)
    ap.add_argument("-o")
    a = ap.parse_args()
    p = placar(a.dias)
    if a.o:
        json.dump(p, open(a.o, "w"), ensure_ascii=False, separators=(",", ":"))
    print(tabela(p))
