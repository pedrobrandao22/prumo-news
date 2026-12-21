#!/usr/bin/env python3
"""Busca de fotos POR NOTÍCIA (21/12, pedido do Pedro: "continuar buscando sempre novas imagens na internet e ir compondo
nosso banco; se a foto não representar bem, o sistema busca novas até encontrar uma melhor e faz a substituição; todas
as fotos encontradas ficam guardadas para futuras reportagens"). Sem IA (roda no GitHub, junto do robô de fotos).

  python3 -I tools/fotos_busca.py feed.json fotos-busca.json [--raiz .] [--limite 40] [--minutos 8] [--termos "A;B"] [--sem-baixar]

Cada notícia pode dizer o que a foto dela deve mostrar: "foto_busca": ["Gabriel Medina", "surfe campeonato mundial"]
(1 a 3 termos, do mais certo para o mais geral; quem escreve é a rodada, que sabe do que a notícia trata). O robô procura
cada termo no Wikimedia Commons (só licença livre, conferida arquivo a arquivo, com autor), guarda a cópia leve em
acervo/b/ e anota em fotos-busca.json:
  {"versao":1, "gerado":ISO, "total":N, "termos": {chave: {"termo", "fotos":[{url, local, credito, pagina, licenca, autor,
     fonte, alt, w, h}], "buscado": ISO, "buscas": n, "visto": "AAAA-MM-DD"}}}
O banco não esvazia: termo que saiu do noticiário continua guardado e volta a valer quando o nome aparecer num título.

"Buscar até achar melhor": a notícia pode recusar a foto que está no ar ("foto_fora": [url, ...]). O robô das páginas passa
para a foto seguinte do termo e este robô volta a procurar (mais fundo no resultado) enquanto houver menos de 2 fotos
aceitas para aquela notícia, até MAX_FOTOS por termo.
Nunca agência paga, nunca foto de jornal, nunca imagem gerada por IA (as mesmas travas do tools/fotos_arquivo.py).
"""
import json, os, re, sys, time
from datetime import datetime, timedelta
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
import fotos_arquivo as F

POR_TERMO, MAX_FOTOS, MAX_BUSCAS = 4, 10, 8
PASTA = "acervo/b"
# o que não é foto do assunto: mapa, logotipo, desenho, documento, foto muito antiga, cena forte
RUIM = re.compile(r"(\bmap\b|mapa|locator|diagram|\blogo|logotipo|icon|coat of arms|brasao|flag of|bandeira d|stamp|selo|sketch|drawing|desenho|"
                  r"painting|pintura|engraving|gravura|cartoon|caricatur|chart|grafico|screenshot|poster|cartaz|signature|assinatura|autograph|"
                  r"\b1[5-9]\d\d\b|black and white|preto e branco|postcard|cartao postal|nude|naked|corpse|dead body|cadaver|blood|sangue|"
                  r"wounded|ferido|grave of|tumulo|tombstone|book cover|capa do livro|album cover|\.svg|\.pdf|\.djvu)")
GRUPO = re.compile(r"( e | and | com | with |, |meeting|reuniao|encontro|summit|cupula|ceremony|cerimonia|visita|visits?\b|welcomes|recebe)")
PAROU = [False]
VAZIA = {"de", "da", "do", "das", "dos", "e", "em", "the", "of", "and", "in", "a", "o", "no", "na", "para", "com", "by"}


def chave(t):
    return re.sub(r"\s+", " ", F.norm(str(t or ""))).strip()


def palavras(t):
    """Palavras do termo que têm de aparecer no nome, na descrição ou nas categorias do arquivo."""
    return [w for w in re.findall(r"[a-z0-9]+", chave(t)) if len(w) >= 3 and w not in VAZIA]


def termos_da_pauta(p):
    v = p.get("foto_busca") if isinstance(p, dict) else None
    if isinstance(v, str): v = [v]
    out = []
    for t in v if isinstance(v, list) else []:
        if isinstance(t, str) and 3 <= len(t.strip()) <= 60 and palavras(t) and chave(t) not in [chave(x) for x in out]: out.append(t.strip())
    return out[:3]


def fora_da_pauta(p):
    v = p.get("foto_fora") if isinstance(p, dict) else None
    return {u for u in v if isinstance(u, str)} if isinstance(v, list) else set()


def validas(e, raiz=None):
    fs = [f for f in (e or {}).get("fotos") or [] if isinstance(f, dict) and isinstance(f.get("url"), str) and isinstance(f.get("local"), str)]
    return [f for f in fs if raiz is None or os.path.exists(os.path.join(raiz, f["local"]))]


def avalia(pag, termo, vistos):
    """Uma página do resultado do Commons → foto (com "_n", a nota) ou None."""
    ii = (pag.get("imageinfo") or [{}])[0]; md = ii.get("extmetadata") or {}
    tit = F.norm(pag.get("title", "")).replace("_", " ")
    desc = F.norm(F.limpa((md.get("ImageDescription") or {}).get("value")) or "")[:500]
    cats = F.norm((md.get("Categories") or {}).get("value") or "")
    ws = palavras(termo)
    tudo = f"{tit} {desc} {cats}"
    if not ws or not all(re.search(r"\b" + re.escape(w), tudo) for w in ws): return None
    if RUIM.search(tit) or RUIM.search(cats) or F.NEGADAS.search(tit): return None
    if any(b in tit for b in F.BLOQUEADAS): return None
    if ii.get("mime") not in ("image/jpeg", "image/webp"): return None
    w, h = ii.get("width") or 0, ii.get("height") or 0
    if w < 640 or h < 420 or w > h * 2.4 or h > w * 1.7: return None
    lic = F.limpa((md.get("LicenseShortName") or {}).get("value"))
    if not lic or not F.LIVRE.search(lic) or F.PROIBIDO.search(lic): return None
    autor = F.limpa((md.get("Artist") or {}).get("value")) or "autor desconhecido"
    if F.HISTORICO.search(autor) or len(autor) > 90: return None
    url = (ii.get("url") or "").split("?")[0]
    if not url.startswith("https://upload.wikimedia.org/") or url in vistos: return None
    f = {"url": url, "credito": F.limpa_credito(f"Foto de arquivo: {autor}/Wikimedia Commons ({lic})"),
         "pagina": (ii.get("descriptionurl") or "").split("?")[0], "licenca": lic, "autor": autor, "fonte": "Wikimedia Commons",
         "alt": "Foto de arquivo: " + termo, "_ret": h > w * 1.1}
    if F.bloqueada(f): return None
    no_nome = sum(1 for x in ws if re.search(r"\b" + re.escape(x), tit))
    n = 4 * no_nome / len(ws)                                   # o termo no NOME do arquivo vale mais que só na descrição
    n += 1 if w >= h * 1.2 else 0                                # deitada cabe melhor na Capa
    n += 1 if re.search(r"cropped|official|oficial", tit) else 0
    n -= 2 if GRUPO.search(tit) else 0                           # "Fulano e Beltrano", reunião, visita: pior que a foto só do assunto
    n += 1 if re.search(r"\b20(1[5-9]|2\d)\b", tit + " " + desc[:120]) else 0  # foto recente
    f["_n"] = n
    return f


def busca(termo, n, vistos, pular=0, api=None):
    """Até n fotos livres do Commons para o termo, da melhor para a pior. pular: quantos resultados já foram olhados."""
    api = api or F.api
    d = None
    for tentativa in range(3):
        try:
            par = {"action": "query", "generator": "search", "gsrsearch": f"{termo} filetype:bitmap", "gsrnamespace": "6", "gsrlimit": "50",
                   "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata",
                   "iiextmetadatafilter": "Artist|LicenseShortName|ImageDescription|Categories"}
            if pular: par["gsroffset"] = str(pular)
            d = api(par)
            if isinstance(d, dict) and (d.get("error") or {}).get("code") == "cirrussearch-too-busy-error" and tentativa < 2: time.sleep(6 * (tentativa + 1)); continue
            break
        except Exception as e:
            if getattr(e, "code", 0) == 429 and tentativa < 2: time.sleep(20 * (tentativa + 1)); continue
            if getattr(e, "code", 0) == 429: PAROU[0] = True      # o Commons pediu para parar: o resto fica para a próxima execução
            print("  busca falhou:", termo, repr(e)[:100]); return None
    if d is None: return None
    if isinstance(d, dict) and d.get("error"):                   # o Commons responde 200 com o erro dentro (busca ocupada, limite)
        print("  busca recusada:", termo, json.dumps(d["error"], ensure_ascii=False)[:160]); return None
    pags = sorted((d.get("query") or {}).get("pages") or [], key=lambda p: p.get("index", 99))
    out = []
    for i, pag in enumerate(pags):
        f = avalia(pag, termo, vistos)
        if f: f["_n"] -= i * 0.02; out.append(f)                 # empate: vale a ordem do próprio Commons
    print(f"  {termo}: {len(pags)} resultados no Commons, {len(out)} servem" + ("" if pags else " · resposta: " + json.dumps(d, ensure_ascii=False)[:200]))
    out.sort(key=lambda x: -x["_n"])
    res = []
    for f in out:
        if sum(1 for x in res if x.get("autor") == f.get("autor")) >= 2: continue  # variedade: até 2 do mesmo autor
        res.append({k: v for k, v in f.items() if k != "_n"})
        if len(res) >= n: break
    return res


def plano(feed, banco, agora, raiz=None, extras=()):
    """[(chave, termo, quantas faltam, pular)] na ordem de busca: os termos pedidos à mão (extras) e depois os das
    notícias, a mais importante primeiro."""
    T = banco.get("termos") or {}
    pr = lambda p: p.get("prioridade") if isinstance(p.get("prioridade"), (int, float)) and not isinstance(p.get("prioridade"), bool) else 0
    ps = sorted([p for p in feed.get("pautas") or [] if isinstance(p, dict)], key=lambda p: -pr(p))
    out, ja = [], set()
    if extras: ps = [{"foto_busca": [t], "_forca": True} for t in extras] + ps
    for p in ps:
        fora = fora_da_pauta(p)
        for t in termos_da_pauta(p):
            k = chave(t)
            if k in ja: continue
            e = T.get(k) or {}; fs = validas(e, raiz); nb = int(e.get("buscas") or 0)
            try: ult = datetime.fromisoformat(e["buscado"])
            except Exception: ult = None
            horas = (agora - ult).total_seconds() / 3600 if ult else 1e9
            aceitas = [f for f in fs if f["url"] not in fora]
            falta = 0
            if not ult or (p.get("_forca") and len(fs) < POR_TERMO): falta = POR_TERMO - len(fs) if ult else POR_TERMO  # pedido à mão: procura já
            elif nb < MAX_BUSCAS and len(fs) < MAX_FOTOS:
                if fora and len(aceitas) < 2 and horas >= 1: falta = POR_TERMO       # a notícia recusou as fotos: procura mais fundo
                elif len(fs) < POR_TERMO and horas >= 20: falta = POR_TERMO - len(fs)  # termo pobre: tenta de novo no dia seguinte
            if falta:
                ja.add(k); out.append((k, t, min(falta, MAX_FOTOS - len(fs)), 50 * nb if fs else 0))  # termo ainda sem foto recomeça do início
    return out


def _titulo(p):
    return str((p.get("neutro") or {}).get("titulo") or "")


def candidatas(p, banco, raiz=None):
    """[(termo, foto)] para a notícia: primeiro os termos que ela pediu (na ordem); depois os termos guardados no banco
    cujo nome inteiro está no título (nome com 2+ palavras, ou 1 palavra de 6+ letras escrita com maiúscula no título)."""
    T = (banco or {}).get("termos") or {}
    out, ja = [], set()
    for t in termos_da_pauta(p):
        k = chave(t); ja.add(k)
        out += [(T[k].get("termo") or t, f) for f in validas(T.get(k), raiz)]
    tit = _titulo(p); lim = " " + re.sub(r"[^a-z0-9]+", " ", F.norm(tit)) + " "
    achados = []
    for k, e in T.items():
        if k in ja or not validas(e, raiz): continue
        ws = palavras(k)
        if not ws or not all(f" {w} " in lim for w in ws): continue
        if len(ws) < 2:
            m = re.search(r"(?<![A-Za-zÀ-ÿ])" + "".join(f"[{c.upper()}{c}À-ÿ]" if c.isalpha() else re.escape(c) for c in ws[0]) + r"(?![A-Za-zÀ-ÿ])", tit)
            if len(ws[0]) < 6 or not m or not re.match(r"[A-ZÀ-Þ]", m.group(0)): continue
        achados.append((-len(ws), k, e))
    for _, k, e in sorted(achados, key=lambda x: x[:2]):
        out += [(e.get("termo") or k, f) for f in validas(e, raiz)]
    return out


def aplica(pautas, banco, FA, tem_propria=None, raiz=None):
    """Põe em FA (mapa id → foto, o m/fotos.json) a foto do banco por notícia. A notícia de maior prioridade escolhe
    primeiro; não repete foto na edição; foto recusada pela notícia ("foto_fora") não entra. Devolve quantas trocou."""
    if not isinstance(banco, dict) or not banco.get("termos"): return 0
    pr = lambda p: p.get("prioridade") if isinstance(p.get("prioridade"), (int, float)) and not isinstance(p.get("prioridade"), bool) else 0
    ordem = [p for _, p in sorted(enumerate(pautas), key=lambda x: (-pr(x[1]), x[0]))]
    usadas, n = set(), 0
    for p in ordem:
        pid = p.get("id")
        if not isinstance(pid, str) or (tem_propria and tem_propria(p)): continue
        fora = fora_da_pauta(p)
        for termo, f in candidatas(p, banco, raiz):
            if f["url"] in fora or f["url"] in usadas: continue
            usadas.add(f["url"]); n += 1
            FA[pid] = dict({k: v for k, v in f.items() if not str(k).startswith("_")}, busca=termo,
                           credito=f.get("credito") or "Foto de arquivo: Wikimedia Commons", alt="Foto de arquivo: " + termo)
            break
    for p in ordem:  # outra notícia que ficou com a mesma foto pelo acervo antigo: a do banco por notícia tem a preferência
        pid = p.get("id"); f = FA.get(pid)
        if isinstance(f, dict) and not f.get("busca") and f.get("url") in usadas: FA[pid] = None
    return n


def main(argv):
    if len(argv) < 3: print(__doc__); return 2
    opts = {"--raiz": os.path.dirname(os.path.abspath(argv[1])), "--limite": "40", "--termos": "", "--minutos": "8"}
    i = 3
    while i < len(argv):
        if argv[i] in opts and i + 1 < len(argv): opts[argv[i]] = argv[i + 1]; i += 2
        else: i += 1
    raiz = os.path.abspath(opts["--raiz"])
    feed = json.load(open(argv[1], encoding="utf-8"))
    try: banco = json.load(open(argv[2], encoding="utf-8"))
    except (OSError, ValueError): banco = {}
    if not isinstance(banco, dict) or not isinstance(banco.get("termos"), dict): banco = {"versao": 1, "termos": {}}
    T = banco["termos"]; agora = datetime.now(F.SP); hoje = agora.strftime("%Y-%m-%d")
    antes = json.dumps(T, sort_keys=True, ensure_ascii=False)
    for e in T.values(): e["fotos"] = validas(e, raiz)          # arquivo que sumiu do site sai da lista
    for p in feed.get("pautas") or []:
        for t in termos_da_pauta(p):
            T.setdefault(chave(t), {"termo": t, "fotos": []})["visto"] = hoje
    E = {"raiz": raiz, "restam": int(opts["--limite"]), "total": 0, "max": 10 ** 12, "baixar": "--sem-baixar" not in argv, "novas": 0}
    vistos = {f["url"] for e in T.values() for f in e["fotos"]}
    fora_tudo = {u for p in feed.get("pautas") or [] if isinstance(p, dict) for u in fora_da_pauta(p)}
    # --termos "Nome Um;Nome Dois": semear o banco à mão (o nome passa a valer para qualquer título que o traga)
    extras = [t.strip() for t in re.split(r"[;\n]", opts["--termos"]) if 3 <= len(t.strip()) <= 60 and palavras(t)][:40]
    for t in extras: T.setdefault(chave(t), {"termo": t, "fotos": []})["visto"] = hoje
    t0 = time.time(); falhas = 0
    for k, termo, falta, pular in plano(feed, banco, agora, raiz, extras):
        if not E["baixar"] or E["restam"] <= 0 or PAROU[0] or time.time() - t0 > float(opts["--minutos"]) * 60: break
        e = T[k]
        achadas = busca(termo, falta * 2, vistos | fora_tudo, pular)
        if achadas is None:                                      # a rede falhou: não conta como busca feita
            falhas += 1
            if falhas >= 3: print("  3 buscas falharam: o resto fica para a próxima execução"); break
            time.sleep(8); continue
        novas = 0
        for f in achadas:
            if novas >= falta or E["restam"] <= 0: break
            ret = bool(f.pop("_ret", False))
            if F.guardar(f, k, PASTA, ret, E) and not F.fina_demais(f): e["fotos"].append(f); vistos.add(f["url"]); novas += 1
        e["buscado"] = agora.isoformat(timespec="minutes"); e["buscas"] = int(e.get("buscas") or 0) + 1
        print(f"{termo}: +{novas} ({len(e['fotos'])} no banco)")
        time.sleep(1.5)
    if json.dumps(T, sort_keys=True, ensure_ascii=False) == antes: print("fotos por notícia: nada novo"); return 0
    banco.update({"versao": 1, "gerado": agora.isoformat(timespec="minutes"), "total": sum(len(e["fotos"]) for e in T.values())})
    with open(argv[2], "w", encoding="utf-8") as fh: json.dump(banco, fh, ensure_ascii=False, separators=(",", ":"))
    print(f"gravado: {len(T)} termos, {banco['total']} fotos ({E['novas']} novas)")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
