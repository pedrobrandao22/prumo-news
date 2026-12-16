#!/usr/bin/env python3
"""Plantão (16/12, Etapa 4 do plano de conteúdo combinado com o Pedro): fato grande no ar em até 1 hora.

Entre uma rodada e outra, a tarefa agendada "Plantão" olha o radar de manchetes de hora em hora. Quase sempre não há
nada a fazer. Quando um assunto NOVO (que não é notícia nem nota do Prumo) aparece em 8 ou mais veículos e a manchete
mais recente tem menos de 2 horas, ela grava um ALERTA: nota de uma linha, que o app mostra no alto da Capa por 3 h.
A rodada rápida seguinte transforma o alerta em notícia; a tarefa Versões e curtas, em nota completa.

  python3 -I plantao.py lista feed.json novidades.json
      "NADA A FAZER" na 1ª linha, ou os assuntos [a1], [a2] (no máximo 2) com as manchetes de cada veículo.

  python3 -I plantao.py patch feed.json novidades.json respostas.json -o patch.json
      respostas.json: {"a1": {"t": "título de 1 linha", "s": "brasil"}, "a2": {"fora": true}}
      Confere e grava o patch (breve_add com "alerta": true). Sai com 1 e lista os problemas.
"""
import json, os, re, sys
from datetime import datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import curtas as C

MIN_VEICULOS = 8     # só assunto grande
JANELA_MIN = 120     # a manchete mais recente tem de ser das últimas 2 horas
RADAR_MAX_MIN = 45   # radar mais velho que isso não serve para plantão
POR_RODADA = 2


def hora_m(h, agora):
    m = re.match(r"(\d{1,2})/(\d{1,2}) (\d{1,2})h(\d{2})", str(h or ""))
    if not m: return None
    try: return datetime(agora.year, int(m[2]), int(m[1]), int(m[3]), int(m[4]), tzinfo=C.SP)
    except ValueError: return None


def escolhe(F, N, agora=None):
    agora = agora or C.agora_sp()
    try: g = datetime.fromisoformat(str((N or {}).get("gerado")))
    except Exception: g = None
    if not g or (agora - g).total_seconds() > RADAR_MAX_MIN * 60: return [], "radar parado"
    alertas = [str(b.get("titulo") or "") for b in F.get("breves") or [] if isinstance(b, dict) and b.get("alerta") is True and not b.get("texto")]
    out = []
    for c in C.candidatos(F, N):
        if c["n"] < MIN_VEICULOS: continue
        hs = [h for h in (hora_m(m.get("hora"), agora) for m in c["ms"]) if h]
        if not hs or (agora - max(hs)).total_seconds() > JANELA_MIN * 60: continue
        if any(C.parecida(c["assunto"], t) for t in alertas): continue   # já tem alerta deste assunto
        out.append(c)
    return out[:POR_RODADA], ""


def cmd_lista(args):
    F = json.load(open(args[0], encoding="utf-8")); N = json.load(open(args[1], encoding="utf-8"))
    sel, motivo = escolhe(F, N)
    if not sel:
        print("NADA A FAZER" + (f" · {motivo}" if motivo else " · nenhum assunto novo com 8 ou mais veículos nas últimas 2 horas")); return 0
    print(f"PLANTÃO · {len(sel)} assunto(s) novo(s) grande(s) fora do Prumo")
    for i, c in enumerate(sel, 1):
        print(f"\n[a{i}] seção sugerida: {c['secao']} · {c['n']} veículos")
        if c.get("perto"): print(f"  (!) pode já ser a notícia do Prumo «{c['perto'][:90]}»: se for o mesmo assunto, responda fora")
        for m in c["ms"][:5]:
            print(f"  {m.get('veiculo')} ({m.get('hora')}): {re.sub(chr(10), ' ', str(m.get('titulo')))[:170]}")
            if m.get("lide"): print(f"      {re.sub(chr(10), ' ', str(m.get('lide')))[:220]}")
    return 0


def cmd_patch(args):
    saida = None
    if "-o" in args:
        i = args.index("-o"); saida = args[i + 1]; del args[i:i + 2]
    F = json.load(open(args[0], encoding="utf-8")); N = json.load(open(args[1], encoding="utf-8")); R = json.load(open(args[2], encoding="utf-8"))
    if not isinstance(R, dict): print("ERRO: respostas.json deve ser um objeto {a1: {...}}"); return 1
    sel, _ = escolhe(F, N); ops, erros = [], []
    for rk, r in R.items():
        m = re.fullmatch(r"a(\d+)", str(rk)); i = int(m.group(1)) - 1 if m else -1
        if not (0 <= i < len(sel)): erros.append(f"[{rk}] não está na lista desta rodada"); continue
        if not isinstance(r, dict): erros.append(f"[{rk}] fora do formato"); continue
        if r.get("fora") is True: continue
        c = sel[i]; t = re.sub(r"\s+", " ", str(r.get("t") or "")).strip(); s = r.get("s") or c["secao"]
        base = " ".join(str(mm.get("titulo")) + " " + str(mm.get("lide") or "") for mm in c["ms"]) + " " + c["assunto"]
        if not t: erros.append(f"[{rk}] falta o título (t)"); continue
        if s not in C.SECOES: erros.append(f"[{rk}] seção '{s}' não existe (use: {', '.join(C.SECOES)})"); continue
        if len(t) > C.LIM_T: erros.append(f"[{rk}] título com {len(t)} caracteres (máx. {C.LIM_T})"); continue
        extra = C.nums(re.sub(r"\((\d{1,2})\)", " ", t)) - C.nums(base)
        if extra: erros.append(f"[{rk}] números que não estão nas manchetes: {sorted(extra)}"); continue
        if any(C.norm(t) == C.norm(mm.get("titulo")) for mm in c["ms"]): erros.append(f"[{rk}] o título é cópia de uma manchete: reescreva com as suas palavras"); continue
        if re.search(r"\b(hoje|ontem|amanh[ãa]|nesta (segunda|ter[çc]a|quarta|quinta|sexta)|neste (s[áa]bado|domingo))\b", C.norm(t)): erros.append(f"[{rk}] título com dia relativo"); continue
        if re.search(r"[“\"«]", t): erros.append(f"[{rk}] alerta não leva aspas"); continue
        f = C.fonte_de(c["ms"])
        ops.append({"op": "breve_add", "breve": {"titulo": t, "fonte": f.get("veiculo"), "url": f.get("url"), "secao": s, "alerta": True, "veiculos": c["n"]}})
    if erros:
        print("ERROS (corrija as respostas e rode de novo):"); [print(" - " + e) for e in erros]; return 1
    if saida: json.dump({"ops": ops}, open(saida, "w", encoding="utf-8"), ensure_ascii=False)
    print(f"patch: {len(ops)} alerta(s)")
    return 0


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] not in ("lista", "patch") or len(a) < 3: print(__doc__); sys.exit(2)
    sys.exit(cmd_lista(a[1:]) if a[0] == "lista" else cmd_patch(a[1:]))
