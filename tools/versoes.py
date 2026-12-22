#!/usr/bin/env python3
"""Versões Direita e Esquerda de cada notícia (02/12, pedido do Pedro: "toda notícia de Política e Economia com as duas
visões; quando um lado não noticiou, o Prumo escreve como esse lado tende a ver").

Feito para a tarefa agendada "Versões" gastar pouco: ela não lê o feed nem o manual; lê só a lista curta que sai daqui e
devolve um JSON curto, que este script confere e transforma no patch do aplicar.py.

  python3 -I versoes.py lista feed.json [novidades.json] [--max 14]
      imprime as notícias A ESCREVER (sem as duas versões) e A AJUSTAR (têm versões, mas ganharam fato novo depois).
      Sai com "NADA A FAZER" na 1ª linha quando não há trabalho.

  python3 -I versoes.py patch feed.json respostas.json -o patch.json [--agora ISO]
      confere as respostas e grava o patch (ops "set" do aplicar.py). Sai com 1 e lista os problemas se algo não passar.

respostas.json: {"<id>": {"d": {"t": título, "x": texto, "p": [3 pontos]}, "e": {...}, "c": "A direita destaca…; a esquerda…"}}
  - A ESCREVER: "d", "e" e "c" completos.
  - A AJUSTAR: mande SÓ o que muda (ex.: {"d": {"x": "..."}}); o resto fica como está. Sem mudança nenhuma: {"ok": true}.
"""
import hashlib, json, os, re, sys, unicodedata
from datetime import datetime, timezone, timedelta

SP = timezone(timedelta(hours=-3))
SECOES_SEMPRE = ("politica", "economia")          # sempre com as duas versões
SECOES_SE_POLITICA = ("brasil", "mundo")          # só quando há leitura política real
# veículos da régua de cada lado (os que o robô de manchetes lê, e os que aparecem nos links das rodadas)
DIREITA = ("gazeta do povo", "revista oeste", "oeste", "jovem pan", "o antagonista", "antagonista", "pleno.news", "conexao politica")
ESQUERDA = ("cartacapital", "carta capital", "brasil de fato", "icl", "brasil 247", "revista forum", "forum", "dcm", "intercept", "opera mundi")
IDS = {"gp": "d", "jp": "d", "oeste": "d", "antag": "d", "cc": "e", "bdf": "e", "icl": "e"}
# Brasil e Mundo: sinais de que a notícia tem leitura política (governo, lei, Justiça, segurança, disputa entre países)
POLITICA_RE = re.compile(r"\b(governo|lula|bolsonaro|congresso|senado|c[âa]mara|stf|supremo|pgr|pf\b|minist|presidente|eleiç|partido|"
                         r"lei\b|projeto|decreto|imposto|tarifa|sanç|greve|sindicat|pol[íi]cia|operaç|seguran|pris[ãa]o|preso|"
                         r"trump|putin|xi\b|netanyahu|milei|maduro|guerra|ataque|israel|ucr[âa]nia|china|eua|otan|onu|imigra|"
                         r"aborto|armas?|drogas|cotas|ind[íi]gena|amaz[ôo]nia|desmat|privatiz|estatal|sus\b|bolsa fam[íi]lia|piso|sal[áa]rio m[íi]nimo)", re.I)


def norm(s):
    return unicodedata.normalize("NFD", str(s or "")).encode("ascii", "ignore").decode().lower()


def lado(veiculo):
    v = str(veiculo or "")
    if v in IDS: return IDS[v]
    n = norm(v)
    if any(n.startswith(x) or x in n for x in DIREITA): return "d"
    if any(n.startswith(x) or x in n for x in ESQUERDA): return "e"
    return ""


def dt(s):
    try: return datetime.fromisoformat(str(s))
    except Exception: return None


def nums(s):
    out = set()
    for n in re.findall(r"\d[\d.,]*", str(s or "")):
        n = n.rstrip(".,").replace(".", "").replace(",", ".")
        if n and n not in {"1", "2"}: out.add(n)
    return out


# 21/12 (pedido do Pedro): a versão é escrita como um JORNAL daquele lado escreveria, numa leitura natural. O título, o
# texto e os pontos não dizem "Para a direita, …", "a esquerda vê…", "esse campo" nem "esse lado". As palavras direita e
# esquerda só entram quando fazem parte do próprio fato (estão no título ou no texto neutro: "frente de esquerda vence…").
ROTULO = re.compile(r"\b(direita|esquerda|direitistas?|esquerdistas?|(?:[dn]?es[st]e|[dn]?aquele) (?:campo|lado)|campo (?:conservador|progressista)|"
                    r"conservadores (?:veem|v[eê]m|dizem|criticam|defendem|destacam|avaliam|apontam|cobram)|progressistas (?:veem|v[eê]m|dizem|criticam|defendem|destacam|avaliam|apontam|cobram))\b", re.I)


def rotulos(v, p):
    """Palavras de rótulo de lado na versão v (dict titulo/texto/pontos) que não fazem parte do fato da notícia p."""
    if not isinstance(v, dict): return []
    n = (p or {}).get("neutro") or {}
    base = norm(" ".join([str(n.get("titulo") or ""), str(n.get("texto") or "")]))
    txt = " ".join([str(v.get("titulo") or ""), str(v.get("texto") or ""), str(v.get("materia") or "")] + [x for x in (v.get("pontos") or []) if isinstance(x, str)])
    out = []
    for m in ROTULO.finditer(txt):
        w = m.group(0).lower()
        if w in ("direita", "esquerda") and re.search(r"\b" + w + r"\b", base): continue
        if w not in out: out.append(w)
    return out


def completa(v):
    return isinstance(v, dict) and bool(v.get("titulo")) and bool(v.get("texto"))


def assinatura(p):
    """Muda quando a notícia ganha fato novo (título, texto neutro ou nº de atualizações)."""
    n = p.get("neutro") or {}
    s = "|".join([str(n.get("titulo") or ""), str(n.get("texto") or ""), str(len(p.get("atualizacoes") or []))])
    return hashlib.sha1(s.encode("utf-8")).hexdigest()[:10]


def manchetes_por_lado(p, nov):
    """Títulos que cada lado publicou sobre a notícia: links da pauta + manchetes que o robô casou (novidades.json)."""
    out = {"d": [], "e": []}; vistos = set()
    itens = [(l.get("fonte"), l.get("titulo")) for l in (p.get("links") or []) if isinstance(l, dict)]
    ep = ((nov or {}).get("em_pautas") or {}).get(p.get("id")) or {}
    itens += [(m.get("veiculo"), m.get("titulo")) for m in (ep.get("manchetes") or []) if isinstance(m, dict)]
    itens += [(e.get("fonte"), e.get("descricao")) for e in (p.get("enquadramentos") or []) if isinstance(e, dict)]
    for v, t in reversed(itens):   # os mais novos primeiro
        la = lado(v); t = re.sub(r"\s+", " ", str(t or "")).strip()
        if not la or not t or norm(t) in vistos: continue
        vistos.add(norm(t))
        if len(out[la]) < 3: out[la].append(f"“{t[:150]}” ({v})")
    return out


def classifica(p, nov):
    """'' (nada a fazer), 'escrever' ou 'ajustar'."""
    sec = p.get("secao")
    if sec not in SECOES_SEMPRE + SECOES_SE_POLITICA: return ""
    d, e = completa(p.get("direita")), completa(p.get("esquerda"))
    if d and e:
        if rotulos(p.get("direita"), p) or rotulos(p.get("esquerda"), p): return "reescrever"   # voz antiga ("Para a direita, …")
        ref = p.get("versoes_ref")
        if ref == assinatura(p): return ""
        if not ref:
            # versões de antes desta rotina: confere só se a notícia mudou nas últimas 24 h
            h = dt(p.get("hora")); agora = datetime.now(SP)
            if not h or (agora - h) > timedelta(hours=24): return ""
        return "ajustar"
    if sec in SECOES_SEMPRE: return "escrever"
    n = p.get("neutro") or {}
    txt = " ".join([str(n.get("titulo") or ""), str(p.get("subtitulo") or ""), str(p.get("tema") or ""), str(p.get("subtema") or "")])
    m = manchetes_por_lado(p, nov)
    if p.get("versoes_ref") == "sem:" + assinatura(p): return ""    # já avaliada: sem leitura política
    return "escrever" if (POLITICA_RE.search(txt) or (m["d"] and m["e"])) else ""


# 21/12 (pedido do Pedro: "toda a matéria como se fosse um jornal de direita ou de esquerda"): as notícias de Política e
# Economia do alto da Capa ganham, em cada lado, a MATÉRIA COMPLETA ("materia"): o texto inteiro escrito por aquele jornal,
# em parágrafos curtos. O app mostra a matéria no lugar do texto curto quando o leitor escolhe o lado.
# 22/12 (Pedro: matéria completa para mais notícias): valia para as de Política e Economia entre as 8 do alto da Capa,
# 3 por rodada; passa a valer para TODAS as de Política e Economia da edição (até 20), do alto da Capa para baixo, 4 por rodada.
TOPO_M, POR_RODADA_M, MIN_M, MAX_M = 20, 4, 600, 2600


def topo_materia(F):
    """As notícias de Política e Economia da edição, na ordem da Capa (manchete, destaques, prioridade), até TOPO_M."""
    ps = [p for p in F.get("pautas") or [] if isinstance(p, dict) and p.get("id") and p.get("status") != "encerrada"]
    P = {p["id"]: p for p in ps}
    capa = F.get("capa") if isinstance(F.get("capa"), dict) else {}
    ids = [i for i in [capa.get("manchete")] + list(capa.get("destaques") or []) if i in P]
    ids += [p["id"] for p in sorted(ps, key=lambda p: -(p.get("prioridade") or 0)) if p["id"] not in ids]
    return [P[i] for i in ids if P[i].get("secao") in SECOES_SEMPRE][:TOPO_M]


def falta_materia(p):
    """'' (em dia), 'escrever' (algum lado sem matéria) ou 'atualizar' (a notícia ganhou fato novo depois da matéria)."""
    d, e = p.get("direita"), p.get("esquerda")
    if not (completa(d) and completa(e)) or rotulos(d, p) or rotulos(e, p): return ""   # primeiro as versões curtas, na voz nova
    if not (d.get("materia") and e.get("materia")): return "escrever"
    if parecidas(d.get("materia"), e.get("materia")): return "atualizar"   # os dois lados saíram quase iguais: reescrever
    return "" if p.get("materia_ref") == assinatura(p) else "atualizar"


def parecidas(a, b):
    """'' ou o motivo: as matérias dos dois lados não podem abrir igual nem ser quase o mesmo texto (22/12, pedido do
    Pedro: cada lado é um jornal diferente; mesmos fatos, outra abertura, outra ordem, outras palavras)."""
    import difflib
    pa, pb = paragrafos(a), paragrafos(b)
    if not pa or not pb: return ""
    r1 = difflib.SequenceMatcher(None, norm(pa[0]), norm(pb[0])).ratio()
    if r1 > 0.72: return "o 1º parágrafo é quase igual nos dois lados: cada jornal abre pelo fato que ELE poria na frente, com as palavras dele"
    iguais = sum(1 for x in pa if any(difflib.SequenceMatcher(None, norm(x), norm(y)).ratio() > 0.85 for y in pb))
    if iguais * 2 > len(pa): return f"{iguais} de {len(pa)} parágrafos são quase iguais nos dois lados: mude a ordem dos fatos e reescreva com o foco de cada lado"
    return ""


def paragrafos(t):
    return [re.sub(r"\s+", " ", x).strip() for x in re.split(r"\n+", str(t or "")) if x.strip()]


def corta(s, n):
    s = re.sub(r"\s+", " ", str(s or "")).strip()
    return s if len(s) <= n else s[:n].rsplit(" ", 1)[0] + "…"


def cmd_lista(args):
    mx = 14
    if "--max" in args:
        i = args.index("--max"); mx = int(args[i + 1]); del args[i:i + 2]
    F = json.load(open(args[0], encoding="utf-8"))
    nov = None
    if len(args) > 1 and os.path.exists(args[1]):
        try: nov = json.load(open(args[1], encoding="utf-8"))
        except Exception: nov = None
    # Política e Economia primeiro; dentro de cada grupo, da maior prioridade para a menor
    ps = sorted((p for p in F.get("pautas") or [] if isinstance(p, dict)), key=lambda p: (p.get("secao") not in SECOES_SEMPRE, -(p.get("prioridade") or 0)))
    esc, aju, ree = [], [], []
    for p in ps:
        c = classifica(p, nov)
        if c == "escrever": esc.append(p)
        elif c == "reescrever": ree.append(p)
        elif c == "ajustar": aju.append(p)
    total = sum(1 for p in ps if p.get("secao") in SECOES_SEMPRE)
    com = sum(1 for p in ps if p.get("secao") in SECOES_SEMPRE and completa(p.get("direita")) and completa(p.get("esquerda")))
    REE = {p.get("id") for p in ree}
    esc = esc + ree   # as que faltam primeiro; depois as que estão na voz antiga
    tm = [(p, falta_materia(p)) for p in topo_materia(F)]
    mat = ([p for p, c in tm if c == "escrever"] + [p for p, c in tm if c == "atualizar"])[:POR_RODADA_M]
    if mat and not esc and not aju: print(f"VERSÕES · Política e Economia: {com} de {total} com Direita e Esquerda · nesta rodada: só matérias completas")
    def lista_materias():
        if not mat: return
        print("\n== MATÉRIA COMPLETA (mande {\"<id>\": {\"d\": {\"m\": texto}, \"e\": {\"m\": texto}}}; m = a matéria inteira desse jornal, 4 a 6 parágrafos curtos separados por \\n, 900 a 2.200 caracteres) ==")
        for p in mat:
            n = p.get("neutro") or {}; ats = [a for a in (p.get("atualizacoes") or []) if isinstance(a, dict) and a.get("texto")]
            print(f"\n[{p.get('id')}] {p.get('secao')}" + (" (reescreva as duas matérias: a notícia ganhou fato novo ou os dois lados ficaram quase iguais)" if falta_materia(p) == "atualizar" else ""))
            print("título: " + str(n.get("titulo") or ""))
            print("fatos: " + corta(n.get("texto"), 1800))
            pts = [x for x in (n.get("pontos") or []) if isinstance(x, str)]
            if pts: print("pontos: " + " | ".join(corta(x, 160) for x in pts[:5]))
            if p.get("contexto"): print("contexto: " + corta(p.get("contexto"), 500))
            if p.get("proximo"): print("o que vem agora: " + corta(p.get("proximo"), 300))
            for a in ats[-4:]: print("atualização: " + corta(a.get("texto"), 300))
            for la in ("direita", "esquerda"):
                v = p.get(la) or {}
                print(f"{la} (título e texto curto, para manter o foco): {v.get('titulo')} | {corta(v.get('texto'), 420)}")
    if not esc and not aju and mat: lista_materias(); return 0
    if not esc and not aju:
        print(f"NADA A FAZER · Política e Economia: {com} de {total} com Direita e Esquerda"); return 0
    resto = max(0, len(esc) + len(aju) - mx)
    aju = aju[:mx]; esc = esc[:max(0, mx - len(aju))]
    print(f"VERSÕES · Política e Economia: {com} de {total} com Direita e Esquerda · nesta rodada: {len(esc)} a escrever, {len(aju)} a ajustar"
          + (f" · ficam {resto} para a próxima" if resto else ""))
    if esc: print("\n== A ESCREVER (d, e, c completos) ==")
    for p in esc:
        n = p.get("neutro") or {}; m = manchetes_por_lado(p, nov)
        print(f"\n[{p.get('id')}] {p.get('secao')}" + ("" if p.get("secao") in SECOES_SEMPRE else " (só se houver leitura política; senão {\"sem\": true})"))
        print("título: " + str(n.get("titulo") or ""))
        print("fatos: " + corta(n.get("texto"), 650))
        if p.get("contexto"): print("contexto: " + corta(p.get("contexto"), 220))
        print("direita publicou: " + ("; ".join(m["d"]) or "nada"))
        print("esquerda publicou: " + ("; ".join(m["e"]) or "nada"))
        for la, nome in (("direita", "direita"), ("esquerda", "esquerda")):
            if p.get("id") in REE: print(f"{nome} está na voz antiga (REESCREVA d e e inteiros, como jornal desse lado, sem dizer o lado): {p[la].get('titulo')}")
            elif completa(p.get(la)): print(f"{nome} já escrita (mantenha; mande só o outro lado e o c): {p[la].get('titulo')}")
    if aju: print("\n== A AJUSTAR (fato novo; mande SÓ o que muda, ou {\"ok\": true}) ==")
    for p in aju:
        n = p.get("neutro") or {}; ats = [a for a in (p.get("atualizacoes") or []) if isinstance(a, dict)]
        print(f"\n[{p.get('id')}] {p.get('secao')}")
        print("título de agora: " + str(n.get("titulo") or ""))
        if ats: print("fato novo: " + corta(ats[-1].get("texto"), 320))
        for la in ("direita", "esquerda"):
            v = p.get(la) or {}
            print(f"{la} atual: t={v.get('titulo')} | x={corta(v.get('texto'), 420)}")
    if len(esc) + len(aju) <= 8: lista_materias()   # rodada já cheia de versões: as matérias ficam para a próxima
    return 0


LIM_T, LIM_X = 95, 520


def cmd_patch(args):
    saida = None; agora = datetime.now(SP).isoformat(timespec="seconds")
    if "-o" in args:
        i = args.index("-o"); saida = args[i + 1]; del args[i:i + 2]
    if "--agora" in args:
        i = args.index("--agora"); agora = args[i + 1]; del args[i:i + 2]
    F = json.load(open(args[0], encoding="utf-8")); R = json.load(open(args[1], encoding="utf-8"))
    if not isinstance(R, dict): print("ERRO: respostas.json deve ser um objeto {id: {...}}"); return 1
    P = {p.get("id"): p for p in F.get("pautas") or [] if isinstance(p, dict)}
    ops, erros, feitos = [], [], {"escritas": 0, "ajustadas": 0, "sem_mudanca": 0, "sem_leitura": 0}
    for pid, r in R.items():
        p = P.get(pid)
        if not p: erros.append(f"[{pid}] não existe no feed"); continue
        if not isinstance(r, dict): erros.append(f"[{pid}] resposta fora do formato"); continue
        ass = assinatura(p)
        if r.get("sem") is True:
            if p.get("secao") in SECOES_SEMPRE: erros.append(f"[{pid}] Política e Economia sempre têm as duas versões: escreva d e e"); continue
            ops.append({"op": "set", "pid": pid, "path": "versoes_ref", "value": "sem:" + ass}); feitos["sem_leitura"] += 1; continue
        if p.get("secao") == "esportes": erros.append(f"[{pid}] Esportes não tem versão de lado"); continue
        n = p.get("neutro") or {}
        base = " ".join([str(n.get("titulo") or ""), str(n.get("texto") or ""), " ".join(x for x in (n.get("pontos") or []) if isinstance(x, str)),
                         str(p.get("subtitulo") or ""), str(p.get("contexto") or ""), str(p.get("proximo") or ""),
                         json.dumps(p.get("visuais"), ensure_ascii=False), json.dumps(p.get("checagem"), ensure_ascii=False),
                         json.dumps(p.get("atualizacoes"), ensure_ascii=False)])
        bn = nums(base); mudou = False; ruim = False
        for k, la in (("d", "direita"), ("e", "esquerda")):
            v = r.get(k)
            if v is None: continue
            if not isinstance(v, dict): erros.append(f"[{pid}] {la}: fora do formato"); ruim = True; continue
            atual = p.get(la) if isinstance(p.get(la), dict) else {}
            novo = dict(atual)
            if "t" in v: novo["titulo"] = re.sub(r"\s+", " ", str(v["t"])).strip()
            if "x" in v: novo["texto"] = re.sub(r"\s+", " ", str(v["x"])).strip()
            if "p" in v: novo["pontos"] = [re.sub(r"\s+", " ", str(x)).strip() for x in (v["p"] if isinstance(v["p"], list) else [])]
            if "m" in v:
                pm = paragrafos(v["m"]); novo["materia"] = "\n".join(pm); tam = len(novo["materia"])
                if not (3 <= len(pm) <= 8): erros.append(f"[{pid}] {la}: a matéria (m) tem {len(pm)} parágrafo(s); mande de 4 a 6 parágrafos curtos separados por \\n"); ruim = True
                if not (MIN_M <= tam <= MAX_M): erros.append(f"[{pid}] {la}: a matéria (m) tem {tam} caracteres (de {MIN_M} a {MAX_M})"); ruim = True
                if any(len(x) > 700 for x in pm): erros.append(f"[{pid}] {la}: parágrafo da matéria com mais de 700 caracteres; quebre em dois"); ruim = True
            if not novo.get("titulo") or not novo.get("texto"): erros.append(f"[{pid}] {la}: faltam título (t) e texto (x)"); ruim = True; continue
            if not isinstance(novo.get("pontos"), list) or len(novo["pontos"]) != 3 or not all(novo["pontos"]):
                erros.append(f"[{pid}] {la}: pontos (p) são 3 frases curtas"); ruim = True; continue
            if len(novo["titulo"]) > LIM_T: erros.append(f"[{pid}] {la}: título com {len(novo['titulo'])} caracteres (máx. {LIM_T})"); ruim = True
            if len(novo["texto"]) > LIM_X: erros.append(f"[{pid}] {la}: texto com {len(novo['texto'])} caracteres (máx. {LIM_X})"); ruim = True
            vt = " ".join([novo["titulo"], novo["texto"], str(novo.get("materia") or "") if "m" in v else ""] + novo["pontos"])
            extra = nums(vt) - bn
            if extra: erros.append(f"[{pid}] {la}: números que não estão nos fatos da notícia: {sorted(extra)} (use só os fatos dados)"); ruim = True
            for asp in re.findall(r"[“\"«]([^”\"»]{12,})[”\"»]", vt):   # fala entre aspas só se já está nos fatos da notícia
                if norm(asp) not in norm(base): erros.append(f"[{pid}] {la}: frase entre aspas que não está nos fatos (não atribua fala a ninguém): “{asp[:50]}”"); ruim = True
            rt = rotulos(novo, p)
            if rt: erros.append(f"[{pid}] {la}: escreva como um jornal desse lado escreveria, sem dizer o lado: tire {', '.join(repr(x) for x in rt)} do título, do texto e dos pontos (nada de 'Para a {la}, …', 'a {la} vê…', 'esse campo')"); ruim = True
            if norm(novo["titulo"]) == norm(n.get("titulo")): erros.append(f"[{pid}] {la}: o título é igual ao neutro; dê o foco desse lado"); ruim = True
            if novo != atual:
                mudou = True
                if completa(atual):
                    for campo in ("titulo", "texto", "pontos", "materia"):
                        if novo.get(campo) != atual.get(campo): ops.append({"op": "set", "pid": pid, "path": f"{la}.{campo}", "value": novo[campo]})
                else: ops.append({"op": "set", "pid": pid, "path": la, "value": dict({"titulo": novo["titulo"], "texto": novo["texto"], "pontos": novo["pontos"]}, **({"materia": novo["materia"]} if novo.get("materia") else {}))})
                p[la] = novo
        if ruim: continue
        if not (completa(p.get("direita")) and completa(p.get("esquerda"))):
            erros.append(f"[{pid}] precisa das duas versões (d e e)"); continue
        velha = [la for la in ("direita", "esquerda") if rotulos(p.get(la), p)]
        if velha: erros.append(f"[{pid}] {' e '.join(velha)} ainda na voz antiga (diz o lado no texto): mande essa versão inteira reescrita"); continue
        c = r.get("c")
        if isinstance(c, str) and c.strip():
            cn = norm(c)
            if "direita" not in cn or "esquerda" not in cn: erros.append(f"[{pid}] c: 1 frase que compara as duas (\"A direita destaca…; a esquerda…\")"); continue
            if nums(c) - bn: erros.append(f"[{pid}] c: número que não está nos fatos"); continue
            ops.append({"op": "set", "pid": pid, "path": "o_que_muda", "value": re.sub(r"\s+", " ", c).strip()})
        elif not p.get("o_que_muda"): erros.append(f"[{pid}] falta c (1 frase que compara as duas versões)"); continue
        if p.get("sem_versoes"): ops.append({"op": "set", "pid": pid, "path": "sem_versoes", "value": None})
        ops.append({"op": "set", "pid": pid, "path": "versoes_ref", "value": ass})
        if any(isinstance(r.get(k), dict) and "m" in r[k] for k in ("d", "e")):
            if not (p["direita"].get("materia") and p["esquerda"].get("materia")): erros.append(f"[{pid}] matéria completa: mande o m dos DOIS lados"); continue
            mot = parecidas(p["direita"].get("materia"), p["esquerda"].get("materia"))
            if mot: erros.append(f"[{pid}] matéria completa: {mot}"); continue
            ops.append({"op": "set", "pid": pid, "path": "materia_ref", "value": ass}); feitos["materias"] = feitos.get("materias", 0) + 1
        if not mudou: feitos["sem_mudanca"] += 1
        elif r.get("ok") or any(k in r and set(r[k]) != {"t", "x", "p"} for k in ("d", "e") if isinstance(r.get(k), dict)): feitos["ajustadas"] += 1
        else: feitos["escritas"] += 1
    if erros:
        print("ERROS (corrija as respostas e rode de novo):"); [print(" - " + e) for e in erros]; return 1
    if saida: json.dump({"ops": ops}, open(saida, "w", encoding="utf-8"), ensure_ascii=False)
    print(f"patch: {len(ops)} operações · " + " · ".join(f"{v} {k}" for k, v in feitos.items() if v))
    return 0


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] not in ("lista", "patch") or len(a) < 2: print(__doc__); sys.exit(2)
    sys.exit(cmd_lista(a[1:]) if a[0] == "lista" else cmd_patch(a[1:]))
