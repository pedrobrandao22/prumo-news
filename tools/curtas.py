#!/usr/bin/env python3
"""Curtas: mais notícias no Prumo sem encarecer as rodadas (03/12, decisão do Pedro).

"Em qualquer site de notícia a gente encontra mais de 50 chamadas por dia. Por que não trazer todas?"
As notícias completas (30 a 35) continuam com as rodadas. O VOLUME vem das curtas: título e 2 ou 3 frases escritas pelo
Prumo a partir das manchetes que o robô já coleta (novidades.json), para todo assunto que saiu em 2 veículos ou mais.
O que não cabe nas seções vai para "Demais notícias" (secao "demais"). Meta: 30 a 35 curtas no ar.

A curta é uma breve com "texto" (o app mostra o texto; a breve antiga, só título e link, continua valendo).
Quem escreve é a tarefa agendada "Versões e curtas", depois de cada rodada, sem busca e sem ler o feed inteiro:

  python3 -I curtas.py lista feed.json novidades.json [--max 12]
      imprime os assuntos novos (c1, c2, …) com as manchetes de cada veículo. "NADA A FAZER" na 1ª linha se não há.

  python3 -I curtas.py patch feed.json novidades.json respostas.json -o patch.json
      confere e grava o patch (ops breve_add / breve_remove do aplicar.py). Sai com 1 e lista os problemas.

respostas.json: {"c1": {"t": "título", "x": "2 ou 3 frases", "s": "politica"}, "c2": {"fora": true}}
  s = politica | economia | brasil | mundo | esportes | educacao | demais   ("fora": não é notícia, é repetida ou é lixo)
"""
import hashlib, json, os, re, sys, unicodedata
from datetime import datetime, timezone, timedelta

SP = timezone(timedelta(hours=-3))
META = 40            # notas no ar (com texto); a tarefa completa até aqui (16/12: de 34 para 40, com a saída em 24 h)
POR_RODADA = 12      # no máximo por rodada da tarefa (custo)
MINIMO = 8           # 16/12 (Etapa 2): havendo assuntos na fila, pelo menos 8 notas novas por rodada
VIDA_H = 24          # 16/12 (Etapa 2): a nota fica 24 h no ar e sai sozinha no patch
SECOES = ("politica", "economia", "brasil", "mundo", "esportes", "educacao", "demais")
LIM_T, LIM_X_MIN, LIM_X = 90, 90, 330
# veículo que vira a "fonte" da curta: os de redação própria primeiro
PREFERE = ("g1", "folha", "estadao", "uol", "cnn", "valor", "infomoney", "veja", "poder360", "agencia brasil", "bbc", "exame", "metropoles", "ge")
LIXO = re.compile(r"\b(hor[oó]scopo|loteria|mega-?sena|lotof[aá]cil|quina\b|resultado do jogo do bicho|novela|bbb\b|a fazenda\b|cupom|desconto|oferta|"
                  r"black friday|onde assistir|palpite|escala[cç][aã]o prov[aá]vel|previs[aã]o do tempo|signo|receita de|ao vivo:|assista|v[ií]deo:|podcast)", re.I)


def norm(s):
    return unicodedata.normalize("NFD", str(s or "")).encode("ascii", "ignore").decode().lower()


VAZIAS = set("para com que dos das uma por sobre apos mais nao diz sao the entre como seu sua tem vai ser foi ate pela pelo aos nas nos".split())


def toks(s):
    return {w for w in re.findall(r"[a-z0-9]{3,}", norm(s)) if w not in VAZIAS}


def nums(s):
    out = set()
    for n in re.findall(r"\d[\d.,]*", str(s or "")):
        n = n.rstrip(".,").replace(".", "").replace(",", ".")
        if n and n not in {"1", "2", "3"}: out.add(n)
    return out


def chave(g):
    ms = [m for m in g.get("manchetes") or [] if isinstance(m, dict) and m.get("url")]
    base = sorted(m["url"] for m in ms)[0] if ms else str(g.get("assunto"))
    return hashlib.sha1(base.encode("utf-8")).hexdigest()[:8]


def parecida(a, b):
    ta, tb = toks(a), toks(b)
    if not ta or not tb: return False
    i = len(ta & tb)
    return i >= 4 or (i >= 3 and i / min(len(ta), len(tb)) >= 0.5)


def candidatos(F, N):
    """Assuntos novos que ainda não estão no Prumo (nem notícia, nem breve), dos mais noticiados para os menos."""
    tit_p = [str((p.get("neutro") or {}).get("titulo") or "") + " " + str(p.get("tema") or "") for p in F.get("pautas") or [] if isinstance(p, dict)]
    # 16/12 (Etapa 2): o ALERTA (nota de uma linha, sem texto) não tira o assunto da fila: é aqui que ele vira nota
    tit_al = [str(b.get("titulo") or "") for b in F.get("breves") or [] if isinstance(b, dict) and b.get("alerta") is True and not b.get("texto")]
    brs = [b for b in F.get("breves") or [] if isinstance(b, dict) and not (b.get("alerta") is True and not b.get("texto"))]
    tit_b = [str(b.get("titulo") or "") for b in brs]; urls_b = {b.get("url") for b in brs}
    vistos = set(); out = []
    for g in sorted((g for g in (N or {}).get("novos") or [] if isinstance(g, dict)), key=lambda g: (-(g.get("n_fontes") or 0), str(g.get("assunto")))):
        ms = [m for m in g.get("manchetes") or [] if isinstance(m, dict) and m.get("titulo") and m.get("url")]
        ass = str(g.get("assunto") or (ms[0]["titulo"] if ms else ""))
        de_alerta = any(parecida(ass, t) for t in tit_al)
        if (g.get("n_fontes") or 0) < 2 or len(ms) < 2 or g.get("lixo") or (g.get("ja_e_breve") and not de_alerta): continue
        if LIXO.search(ass) or all(LIXO.search(m["titulo"]) for m in ms): continue
        if any(m["url"] in urls_b for m in ms): continue
        if any(parecida(ass, t) for t in tit_p + tit_b): continue
        # o assunto já é notícia do Prumo quando metade das manchetes bate com o título de uma notícia: é atualização, fica para a rodada
        if sum(1 for m in ms if any(parecida(m["titulo"], t) for t in tit_p)) * 2 >= len(ms): continue
        k = chave(g)
        if k in vistos or any(parecida(ass, o["assunto"]) for o in out): continue
        perto = next((t.strip() for t in tit_p if any(len(toks(m["titulo"]) & toks(t)) >= 3 for m in ms)), None)   # aviso para quem escreve
        vistos.add(k); out.append({"k": k, "assunto": ass, "secao": g.get("secao") if g.get("secao") in SECOES else "demais", "n": g.get("n_fontes") or len(ms), "ms": ms, "perto": perto})
    return out


def viraram(F):
    """Curtas cujo assunto a rodada já transformou em notícia completa: saem (o leitor não vê a mesma coisa duas vezes)."""
    tit_p = [str((p.get("neutro") or {}).get("titulo") or "") for p in F.get("pautas") or [] if isinstance(p, dict)]
    def mesma(a, b):
        ta, tb = toks(a), toks(b); i = len(ta & tb)
        return i >= 4 and i / max(1, min(len(ta), len(tb))) >= 0.5
    return [b for b in F.get("breves") or [] if isinstance(b, dict) and b.get("texto") and b.get("url") and any(mesma(b.get("titulo"), t) for t in tit_p)]


def n_curtas(F):
    return sum(1 for b in F.get("breves") or [] if isinstance(b, dict) and b.get("texto"))


def agora_sp():
    a = os.environ.get("PRUMO_AGORA")   # só para os testes
    return datetime.fromisoformat(a) if a else datetime.now(SP)


def vencidas(F, agora=None):
    """Notas com mais de 24 h no ar: saem no patch (Etapa 2: nota é fato fechado; ou sobe de tipo, ou sai)."""
    agora = agora or agora_sp(); out = []
    for b in F.get("breves") or []:
        if not (isinstance(b, dict) and b.get("texto") and b.get("url")): continue
        try: h = datetime.fromisoformat(str(b.get("hora")))
        except Exception: continue
        if (agora - h).total_seconds() > VIDA_H * 3600: out.append(b)
    return out


def escolhe(F, N, mx=POR_RODADA):
    c = candidatos(F, N)
    saem = {b.get("url") for b in vencidas(F) + viraram(F)}
    vaga = max(0, META - (n_curtas(F) - len(saem)))
    return c[:max(0, min(mx, vaga))], len(c), vaga


def cmd_lista(args):
    mx = POR_RODADA
    if "--max" in args:
        i = args.index("--max"); mx = int(args[i + 1]); del args[i:i + 2]
    F = json.load(open(args[0], encoding="utf-8")); N = json.load(open(args[1], encoding="utf-8")) if len(args) > 1 and os.path.exists(args[1]) else {}
    sel, tot, vaga = escolhe(F, N, mx); v = viraram(F); ve = [b for b in vencidas(F) if b not in v]
    if not sel and not v and not ve:
        print(f"NADA A FAZER · curtas no ar: {n_curtas(F)} de {META} · assuntos novos nos veículos: {tot}"); return 0
    if v: print(f"SAEM {len(v)} curtas que viraram notícia completa (o patch tira sozinho; sem curta nova, use respostas {{}})")
    if ve: print(f"SAEM {len(ve)} curtas com mais de {VIDA_H} h no ar (o patch tira sozinho; sem curta nova, use respostas {{}})")
    print(f"CURTAS · no ar: {n_curtas(F)} de {META} · assuntos novos nos veículos: {tot} · nesta rodada: {len(sel)}")
    if sel: print(f"MÍNIMO DESTA RODADA: {min(MINIMO, len(sel))} notas novas (\"fora\" só para o que não é notícia, é repetido ou é lixo)")
    # 04/12 (Leitor: "ataque em Kiev e atrito Alemanha-Rússia viraram duas curtas"): quem escreve vê o que já está no ar
    noar = [b for b in F.get("breves") or [] if isinstance(b, dict) and b.get("texto")]
    if noar:
        print("\nJÁ NO AR (curtas publicadas; se um item abaixo for o MESMO acontecimento de uma destas, responda fora):")
        for b in noar[-40:]: print(f"  - [{b.get('secao')}] {str(b.get('titulo'))[:90]}")
    for i, c in enumerate(sel, 1):
        print(f"\n[c{i}] seção sugerida: {c['secao']} · {c['n']} veículos")
        if c.get("perto"): print(f"  (!) pode já ser a notícia do Prumo «{c['perto'][:90]}»: se for o mesmo assunto, responda fora")
        for m in c["ms"][:4]: print(f"  {m.get('veiculo')}: {re.sub(chr(10), ' ', str(m.get('titulo')))[:170]}")
    return 0


def fonte_de(ms):
    def peso(m):
        v = norm(m.get("veiculo"))
        for i, p in enumerate(PREFERE):
            if v.startswith(p): return i
        return 99
    return sorted(ms, key=peso)[0]


def cmd_patch(args):
    saida = None
    if "-o" in args:
        i = args.index("-o"); saida = args[i + 1]; del args[i:i + 2]
    F = json.load(open(args[0], encoding="utf-8")); N = json.load(open(args[1], encoding="utf-8")); R = json.load(open(args[2], encoding="utf-8"))
    if not isinstance(R, dict): print("ERRO: respostas.json deve ser um objeto {c1: {...}}"); return 1
    sel, _, _ = escolhe(F, N, 99); ops, erros, n_ok, n_fora = [], [], 0, 0
    sai = viraram(F); velhas = [b for b in vencidas(F) if b not in sai]
    ops += [{"op": "breve_remove", "url": b["url"]} for b in sai + velhas]
    alertas = [b for b in F.get("breves") or [] if isinstance(b, dict) and b.get("alerta") is True and not b.get("texto")]
    tit_b = [str(b.get("titulo") or "") for b in F.get("breves") or [] if isinstance(b, dict) and b not in alertas]
    for rk, r in R.items():
        m = re.fullmatch(r"c(\d+)", str(rk)); i = int(m.group(1)) - 1 if m else -1
        if not (0 <= i < len(sel)): erros.append(f"[{rk}] não está na lista desta rodada"); continue
        c = sel[i]
        if not isinstance(r, dict): erros.append(f"[{rk}] fora do formato"); continue
        if r.get("fora") is True: n_fora += 1; continue
        t = re.sub(r"\s+", " ", str(r.get("t") or "")).strip(); x = re.sub(r"\s+", " ", str(r.get("x") or "")).strip(); s = r.get("s") or c["secao"]
        base = " ".join(str(mm.get("titulo")) for mm in c["ms"]) + " " + c["assunto"]; ruim = False
        if not t or not x: erros.append(f"[{rk}] faltam título (t) e texto (x)"); continue
        if s not in SECOES: erros.append(f"[{rk}] seção '{s}' não existe (use: {', '.join(SECOES)})"); ruim = True
        if len(t) > LIM_T: erros.append(f"[{rk}] título com {len(t)} caracteres (máx. {LIM_T})"); ruim = True
        if not LIM_X_MIN <= len(x) <= LIM_X: erros.append(f"[{rk}] texto com {len(x)} caracteres (de {LIM_X_MIN} a {LIM_X}: 2 ou 3 frases)"); ruim = True
        extra = nums(re.sub(r"\((\d{1,2})\)", " ", t + " " + x)) - nums(base)   # "sábado (5)": o dia entre parênteses é do calendário, não da manchete
        if extra: erros.append(f"[{rk}] números que não estão nas manchetes: {sorted(extra)} (use só o que os veículos deram)"); ruim = True
        if re.search(r"[“\"«][^”\"»]{12,}[”\"»]", t + " " + x) and not any(norm(q) in norm(base) for q in re.findall(r"[“\"«]([^”\"»]{12,})[”\"»]", t + " " + x)):
            erros.append(f"[{rk}] frase entre aspas que não está nas manchetes"); ruim = True
        if any(norm(t) == norm(mm.get("titulo")) for mm in c["ms"]): erros.append(f"[{rk}] o título é cópia de uma manchete: reescreva com as suas palavras"); ruim = True
        if re.search(r"\b(hoje|ontem|amanh[ãa]|nesta (segunda|ter[çc]a|quarta|quinta|sexta)|neste (s[áa]bado|domingo))\b", norm(t)): erros.append(f"[{rk}] título com dia relativo (hoje, ontem, nesta quinta): tire ou use a data"); ruim = True
        if any(parecida(t, tb) for tb in tit_b): erros.append(f"[{rk}] parecida com uma curta que já está no ar"); ruim = True
        if ruim: continue
        f = fonte_de(c["ms"])
        # o alerta do mesmo assunto sai: a nota completa ocupa o lugar dele
        for al in [a for a in alertas if a.get("url") and a.get("url") != f.get("url") and (parecida(t, a.get("titulo")) or parecida(c["assunto"], a.get("titulo")))]:
            ops.append({"op": "breve_remove", "url": al["url"]}); alertas.remove(al)
        ops.append({"op": "breve_add", "breve": {"titulo": t, "texto": x, "fonte": f.get("veiculo"), "url": f.get("url"), "secao": s, "veiculos": c["n"]}})
        tit_b.append(t); n_ok += 1
    if erros:
        print("ERROS (corrija as respostas e rode de novo):"); [print(" - " + e) for e in erros]; return 1
    if saida: json.dump({"ops": ops}, open(saida, "w", encoding="utf-8"), ensure_ascii=False)
    print(f"patch: {n_ok} curtas novas · {n_fora} deixadas de fora · {len(sai)} saíram (viraram notícia) · {len(velhas)} saíram (mais de {VIDA_H} h) · no ar depois: {n_curtas(F) + n_ok - len(sai) - len(velhas)} de {META}")
    falta = min(MINIMO, len(escolhe(F, N)[0])) - n_ok
    if falta > 0: print(f"AVISO: {n_ok} notas novas; o mínimo desta rodada era {n_ok + falta}. Se sobrou assunto que é notícia, escreva e rode de novo.")
    return 0


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] not in ("lista", "patch") or len(a) < 3: print(__doc__); sys.exit(2)
    sys.exit(cmd_lista(a[1:]) if a[0] == "lista" else cmd_patch(a[1:]))
