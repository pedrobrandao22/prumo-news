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
import html
import json, os, re, sys, time
from datetime import datetime, timedelta
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
import fotos_arquivo as F

POR_TERMO, MAX_FOTOS, MAX_BUSCAS = 6, 18, 12   # 21/12 (Pedro: "banco mais robusto, sempre imagens novas")
PASTA = "acervo/b"
# o que não é foto do assunto: mapa, logotipo, desenho, documento, foto muito antiga, cena forte
RUIM = re.compile(r"(\brender(?:ing|ed)?\b|concept art|\bproposed\b|mock-?up|maquete|ilustra[cç][aã]o|illustration|\bmap\b|mapa|locator|diagram|\blogo|logotipo|icon|coat of arms|brasao|flag of|bandeira d|stamp|selo|sketch|drawing|desenho|"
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


def avalia(pag, termo, vistos, confia=False):
    """Uma página do resultado do Commons → foto (com "_n", a nota) ou None. confia=True: o arquivo veio da categoria
    que tem o nome do termo, então o termo não precisa estar escrito no arquivo."""
    ii = (pag.get("imageinfo") or [{}])[0]; md = ii.get("extmetadata") or {}
    tit = F.norm(pag.get("title", "")).replace("_", " ")
    desc = F.norm(F.limpa((md.get("ImageDescription") or {}).get("value")) or "")[:500]
    cats = F.norm((md.get("Categories") or {}).get("value") or "")
    ws = palavras(termo)
    tudo = f"{tit} {desc} {cats}"
    if not ws or (not confia and not all(re.search(r"\b" + re.escape(w), tudo) for w in ws)): return None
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
    if len(ws) == 1 and not no_nome and not confia: return None                 # termo de uma palavra só ("Nvidia", "Pix"): tem de estar no NOME do arquivo
    n = 4 * no_nome / len(ws)                                   # o termo no NOME do arquivo vale mais que só na descrição
    n += 1 if w >= h * 1.2 else 0                                # deitada cabe melhor na Capa
    n += 1 if re.search(r"cropped|official|oficial", tit) else 0
    n -= 2 if GRUPO.search(tit) else 0                           # "Fulano e Beltrano", reunião, visita: pior que a foto só do assunto
    n += 1 if re.search(r"\b20(1[5-9]|2\d)\b", tit + " " + desc[:120]) else 0  # foto recente
    f["_n"] = n
    return f


def busca_categoria(termo, n, vistos, api=None):
    """Fotos da categoria do Commons que tem o nome do termo ("Category:Hugo Motta"). Não usa o buscador do Commons (que
    recusa pedidos quando está ocupado) e costuma trazer a foto certa de pessoa, lugar ou objeto com nome próprio.
    [] se a categoria não existe; None se a rede falhou."""
    api = api or F.api
    try:
        d = api({"action": "query", "generator": "categorymembers", "gcmtitle": "Category:" + termo.strip(), "gcmtype": "file", "gcmlimit": "60",
                 "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata", "iiextmetadatafilter": "Artist|LicenseShortName|ImageDescription|Categories"})
    except Exception as e:
        print("  categoria falhou:", termo, repr(e)[:80]); return None
    if not isinstance(d, dict) or d.get("error"): return None
    out = []
    for i, pag in enumerate((d.get("query") or {}).get("pages") or []):
        f = avalia(pag, termo, vistos, confia=True)
        if f: f["_n"] -= i * 0.01; out.append(f)
    out.sort(key=lambda x: -x["_n"])
    res = []
    for f in out:
        if sum(1 for x in res if x.get("autor") == f.get("autor")) >= 2: continue
        res.append({k: v for k, v in f.items() if k != "_n"})
        if len(res) >= n: break
    if out: print(f"  {termo}: {len(out)} fotos na categoria do Commons")
    return res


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
            if isinstance(d, dict) and (d.get("error") or {}).get("code") == "cirrussearch-too-busy-error" and tentativa < 2: time.sleep(15 * (tentativa + 1)); continue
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


# ---------- 2ª fonte (21/12): Agência Brasil (EBC), fotos do dia ----------
# A agência pública permite o uso gratuito das fotos dos seus profissionais, com crédito obrigatório "Fotógrafo/Agência
# Brasil" (Carta de Serviços, gov.br). Foto de agência parceira vem com "direitos reservados" e sem botão de download:
# fica de fora. O robô lê só a lista pública agenciabrasil.ebc.com.br/fotos (não usa a busca do site, que o robots.txt
# pede para não varrer), espera 10 s entre páginas (Crawl-delay do site) e guarda um índice com legenda e crédito em
# fotos-ebc.json; a foto só é baixada quando casa com o termo de alguma notícia.
EBC = "https://agenciabrasil.ebc.com.br"
EBC_ESPERA, EBC_MAX, EBC_POR_TERMO, EBC_POR_RODADA = 10.5, 3000, 5, 12
EBC_UA = "Mozilla/5.0 (compatible; PrumoNews/1.0; +https://prumonews.com.br)"   # a borda do site devolve erro 500 para "python-urllib"
EBC_CRED = re.compile(r"^[^/<>]{3,60}/Ag[êe]ncia Brasil$")
EBC_NAO = re.compile(r"(direitos reservados|reuters|\bafp\b|\bap photo|\befe\b|lusa|xinhua|divulga[cç][aã]o|reprodu[cç][aã]o|arquivo pessoal|redes sociais|frame|v[ií]deo)", re.I)
_ebc_t = [0.0]


def ebc_get(url, binario=False):
    falta = EBC_ESPERA - (time.time() - _ebc_t[0])
    if falta > 0: time.sleep(falta)
    try:
        import urllib.request
        req = urllib.request.Request(url, headers={"User-Agent": EBC_UA, "Accept": "text/html,*/*", "Accept-Language": "pt-BR,pt;q=0.9"})
        with urllib.request.urlopen(req, timeout=30) as r: b = r.read(3_000_001)
    finally:
        _ebc_t[0] = time.time()
    return b if binario else b.decode("utf-8", "replace")


def _txt(h):
    # texto inteiro (22/12): o F.limpa corta em 70 letras, e a legenda cortada escondia os nomes que vêm depois
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", str(h or "")))).strip()


def ebc_lista(htm):
    """Fotos de uma página da lista /fotos: [{pagina, legenda, autor, titulo}]."""
    out = []
    for bloco in re.findall(r'<div class="galeria-item">(.*?)<!-- END scald', htm or "", re.S):
        m = re.search(r'<a href="(https://agenciabrasil\.ebc\.com\.br/foto/[^"#?]+)"', bloco)
        leg = re.search(r'<div class="titulo-foto">(.*?)</div>', bloco, re.S)
        aut = re.search(r'<div class="autor-foto">(.*?)</div>', bloco, re.S)
        tit = re.search(r'<noscript>.*?title="([^"]*)"', bloco, re.S)
        if not (m and leg and aut): continue
        autor = _txt(aut.group(1)); legenda = _txt(leg.group(1))
        if not EBC_CRED.match(autor) or EBC_NAO.search(autor) or EBC_NAO.search(legenda): continue
        out.append({"pagina": m.group(1), "legenda": legenda[:400], "autor": autor, "titulo": _txt(tit.group(1))[:120] if tit else ""})
    return out


def ebc_atualiza(ind, agora, get=None, fundo_max=40, por_vez=8):
    """Põe as fotos da Agência Brasil no índice. A cada 2 h olha as páginas mais recentes até achar o que já tem; e, até
    chegar a fundo_max páginas (umas 600 fotos), desce mais por_vez páginas por execução ("fundo" = a próxima a ler).
    Página que falha (o site devolve erro 500 de vez em quando) é pulada e fica para a próxima execução."""
    get = get or ebc_get
    fotos = [f for f in ind.get("fotos") or [] if isinstance(f, dict) and f.get("pagina")]
    tem = {f["pagina"] for f in fotos}
    try: ult = datetime.fromisoformat(ind["atualizado"])
    except Exception: ult = None
    fundo = int(ind.get("fundo") or 0)
    if int(ind.get("versao") or 1) < 2: fundo = 0                # índice antigo guardou as legendas cortadas: relê para completar
    por_pag = {f["pagina"]: f for f in fotos}
    def completa(its):
        for f in its:
            v = por_pag.get(f["pagina"])
            if v and len(f.get("legenda") or "") > len(v.get("legenda") or ""): v["legenda"] = f["legenda"]
    recente = not ult or (agora - ult).total_seconds() >= 2 * 3600
    if not recente and fundo >= fundo_max: return ind, 0
    def le(pg):
        for _ in range(2):
            try: return ebc_lista(get(f"{EBC}/fotos" + (f"?page={pg}" if pg else "")))
            except Exception as e: print(f"  Agência Brasil: página {pg} da lista falhou:", repr(e)[:80])
        return None
    hoje = agora.strftime("%Y-%m-%d"); novas, velhas, ok0 = [], [], False
    if recente:
        for pg in range(4):
            its = le(pg)
            if its is None: continue
            if pg == 0: ok0 = True
            completa(its); frescas = [f for f in its if f["pagina"] not in tem]
            for f in frescas: f["visto"] = hoje; tem.add(f["pagina"])
            novas += frescas
            if len(frescas) < len(its): break                    # chegou no que já estava guardado
    lidas = 0
    while fundo < fundo_max and lidas < por_vez:                # completa o acervo aos poucos, das mais novas para as antigas
        its = le(fundo); lidas += 1
        if its is None: break                                    # tenta esta mesma página na próxima execução
        completa(its); frescas = [f for f in its if f["pagina"] not in tem]
        for f in frescas: f["visto"] = hoje; tem.add(f["pagina"])
        velhas += frescas; fundo += 1
    out = {"versao": 2, "atualizado": agora.isoformat(timespec="minutes") if (recente and ok0) else ind.get("atualizado"),
           "fundo": fundo, "fotos": (novas + fotos + velhas)[:EBC_MAX]}
    return out, len(novas) + len(velhas)


def ebc_candidatas(termo, ind, vistos):
    """Fotos do índice cuja legenda (ou título) traz o termo inteiro; primeiro as que o trazem no título, depois as mais novas."""
    ws = palavras(termo)
    if not ws: return []
    out = []
    for i, f in enumerate(ind.get("fotos") or []):
        if f["pagina"] in vistos: continue
        tit = " " + re.sub(r"[^a-z0-9]+", " ", F.norm(f.get("titulo") or "")) + " "
        leg = " " + re.sub(r"[^a-z0-9]+", " ", F.norm(f.get("legenda") or "")) + " "
        if not all(f" {w}" in tit + leg for w in ws): continue
        out.append((0 if all(f" {w}" in tit for w in ws) else 1, i, f))
    res, albuns = [], set()
    for _, _, f in sorted(out, key=lambda x: x[:2]):   # uma foto por ensaio (as do mesmo ensaio são quase iguais)
        alb = re.sub(r"-\d{1,2}$", "", f["pagina"]); tit = "t:" + F.norm(f.get("titulo") or f["pagina"])
        if alb in albuns or tit in albuns: continue
        albuns.update((alb, tit)); res.append(f)
    return res


def ebc_foto(c, termo, get=None):
    """Abre a página da foto e pega o arquivo "Download Web" (só existe em foto de uso livre). None se não houver."""
    get = get or ebc_get
    try: htm = get(c["pagina"])
    except Exception as e:
        print("  Agência Brasil: página falhou:", repr(e)[:100]); return None
    m = re.search(r'<a href="(https://imagens\.ebc\.com\.br/[^"]+?)(?:\?download)?" class="download-btn">\s*<span>Download Web', htm)
    if not m or re.search(r"direitos reservados", _txt(" ".join(re.findall(r'<meta name="description" content="([^"]*)"', htm))), re.I): return None
    return {"url": m.group(1).replace("&amp;", "&"), "credito": f"Foto de arquivo: {c['autor']}", "pagina": c["pagina"],
            "licenca": "uso livre com crédito (Agência Brasil)", "autor": c["autor"], "fonte": "Agência Brasil", "alt": "Foto de arquivo: " + termo,
            "legenda": c.get("legenda", "")[:200]}


# ---------- 3ª fonte (22/12, pedido do Pedro): fotos OFICIAIS do Senado, do STF e do TSE ----------
# As três casas publicam as fotos do dia no Flickr com licença livre (Agência Senado: CC BY-SA; STF e TSE: domínio
# público). O robô lê a lista pública de cada conta (as 20 mais recentes, sem chave nem cadastro), guarda título e
# legenda em fotos-oficiais.json e, quando uma foto casa com o termo de uma notícia, abre a página dela e CONFERE A
# LICENÇA DAQUELA FOTO antes de baixar. O Palácio do Planalto fica de fora: publica com "sem derivações" (CC BY-ND),
# que não permite recortar a foto. A Câmara não tem conta no Flickr.
FLK_CONTAS = [("49143546@N06", "Agência Senado"), ("192203401@N04", "STF"), ("144801833@N06", "TSE")]
FLK_ESPERA, FLK_MAX, FLK_POR_TERMO, FLK_POR_RODADA = 2.5, 3000, 3, 10
FLK_LIVRE = re.compile(r"^(CC BY(-SA)? \d\.\d|CC0( \d\.\d)?|Public Domain (Work|Mark|Dedication)( \d\.\d)?|United States Government Work)$", re.I)
_flk_t = [0.0]


def flk_get(url):
    falta = FLK_ESPERA - (time.time() - _flk_t[0])
    if falta > 0: time.sleep(falta)
    try:
        import urllib.request
        req = urllib.request.Request(url, headers={"User-Agent": EBC_UA, "Accept": "text/html,application/json,*/*", "Accept-Language": "pt-BR,pt;q=0.9"})
        with urllib.request.urlopen(req, timeout=30) as r: return r.read(2_000_001).decode("utf-8", "replace")
    finally:
        _flk_t[0] = time.time()


def flk_lista(txt, conta):
    """Itens da lista pública de uma conta do Flickr (JSON) → [{pagina, img, titulo, legenda, autor}]."""
    try: d = json.loads(txt)
    except ValueError: return []
    out = []
    for x in d.get("items") or [] if isinstance(d, dict) else []:
        link = str(x.get("link") or ""); m = str((x.get("media") or {}).get("m") or "")
        if not re.match(r"https://www\.flickr\.com/photos/[^/]+/\d+/?$", link) or not re.match(r"https://live\.staticflickr\.com/\d+/\d+_[0-9a-f]+_m\.jpg$", m): continue
        desc = re.sub(r"posted a photo:", " ", _txt(x.get("description") or ""))
        desc = re.sub(r"^\s*" + re.escape(str(d.get("title") or "").replace("Uploads from ", "")) + r"\s*", "", desc).strip()
        casa = {"STF": "Supremo Tribunal Federal STF", "TSE": "Tribunal Superior Eleitoral TSE", "Agência Senado": "Senado Federal"}.get(conta, "")
        out.append({"pagina": link.rstrip("/"), "img": m.replace("_m.jpg", "_b.jpg"), "titulo": _txt(x.get("title") or "")[:140], "legenda": (desc[:460] + " · " + casa).strip(" ·"), "autor": conta})
    return out


def flk_atualiza(ind, agora, get=None):
    get = get or flk_get
    fotos = [f for f in ind.get("fotos") or [] if isinstance(f, dict) and f.get("pagina")]
    try: ult = datetime.fromisoformat(ind["atualizado"])
    except Exception: ult = None
    if ult and (agora - ult).total_seconds() < 3600: return ind, 0
    tem = {f["pagina"] for f in fotos}; novas = []; ok = False
    for nsid, conta in FLK_CONTAS:
        try: its = flk_lista(get(f"https://www.flickr.com/services/feeds/photos_public.gne?id={nsid}&format=json&nojsoncallback=1"), conta)
        except Exception as e:
            print(f"  fotos oficiais: lista de {conta} falhou:", repr(e)[:80]); continue
        ok = True
        for f in its:
            if f["pagina"] not in tem: f["visto"] = agora.strftime("%Y-%m-%d"); tem.add(f["pagina"]); novas.append(f)
    return {"versao": 1, "atualizado": agora.isoformat(timespec="minutes") if ok else ind.get("atualizado"), "fotos": (novas + fotos)[:FLK_MAX]}, len(novas)


# 25/12: a página do Flickr vem em português ("Obra de domínio público") e o nome da licença não batia com a lista: nenhuma
# foto do STF nem do TSE entrava. A licença agora é lida pelo ENDEREÇO dela (igual em qualquer idioma); o nome é reserva.
FLK_URL_LIC = [(r"creativecommons\.org/publicdomain/mark/(\d\.\d)", "Public Domain Mark {}"), (r"creativecommons\.org/publicdomain/zero/(\d\.\d)", "CC0 {}"),
               (r"creativecommons\.org/licenses/by-sa/(\d\.\d)", "CC BY-SA {}"), (r"creativecommons\.org/licenses/by/(\d\.\d)", "CC BY {}")]


def flk_licenca(htm):
    """Nome da licença da foto ("" se não achou). Primeiro pelo endereço da licença; depois pelo nome escrito na página."""
    urls = re.findall(r'"license"\s*:\s*"([^"]+)"', htm) + re.findall(r'<a[^>]*rel="license[^"]*"[^>]*href="([^"]+)"', htm) + re.findall(r'<a[^>]*href="([^"]+)"[^>]*rel="license[^"]*"', htm)
    achadas = set()
    for u in urls:
        u = u.replace("\\/", "/")
        for padrao, nome in FLK_URL_LIC:
            m = re.search(padrao + r"/?(?:$|[?#\"]|deed)", u)
            if m: achadas.add(nome.format(m.group(1))); break
        else:
            if "creativecommons.org" in u: achadas.add("?")       # licença do Creative Commons que não é das livres (ND, NC...)
    if len(achadas) == 1 and "?" not in achadas: return achadas.pop()
    if achadas: return ""                                         # endereços que não concordam, ou licença do CC que não é livre: fica de fora
    m = re.search(r'rel="license[^"]*"[^>]*title="([^"]+)"', htm)
    return _txt(m.group(1)) if m else ""


def flk_foto(c, termo, get=None):
    """Abre a página da foto, confere a licença e monta a foto. None se a licença daquela foto não for livre."""
    get = get or flk_get
    try: htm = get(c["pagina"] + "/")
    except Exception as e:
        print("  fotos oficiais: página falhou:", repr(e)[:100]); return None
    lic = flk_licenca(htm)
    if not FLK_LIVRE.match(lic) or F.PROIBIDO.search(lic): return None
    fot = re.search(r"Foto[s]?:\s*([A-ZÀ-Ý][^/|<\n\"]{2,40})\s*/\s*(Ag[êe]ncia Senado|STF|SCO/STF|TSE|Ascom/TSE|Secom/TSE)", _txt(htm[:400000]))
    autor = f"{fot.group(1).strip()}/{fot.group(2)}" if fot else c["autor"]
    if not fot:   # 25/12: o TSE assina na legenda ("Foto: Fulano de Tal"), sem a casa
        fl = re.search(r"Foto[s]?:\s*([A-ZÀ-Ý][A-Za-zÀ-ÿ'.\- ]{2,40}?)\s*(?:·|\||$)", str(c.get("legenda") or ""))
        if fl and len(fl.group(1).split()) >= 2: autor = f"{fl.group(1).strip()}/{c['autor']}"
    rot = "domínio público" if re.match(r"(Public Domain|CC0)", lic, re.I) else lic   # 25/12: o crédito aparece para o leitor; a licença exata fica no campo "licenca"
    return {"url": c["img"], "credito": F.limpa_credito(f"Foto de arquivo: {autor} ({rot})"), "pagina": c["pagina"], "licenca": lic, "autor": autor,
            "fonte": c["autor"], "alt": "Foto de arquivo: " + termo, "legenda": (c.get("titulo") or "")[:200]}


# ---------- pedidos do Leitor (21/12): foto que não combina é trocada sem esperar rodada ----------
def le_pedidos(caminho, banco, feed, mapa):
    """leitor-fotos.json = {"dia": "AAAA-MM-DD", "pedidos": [{"id", "mostrar": [termos], "motivo"}]} (gravado pelo Leitor com
    tools/leitor_fotos.py). Cada pedido novo recusa a foto que está no ar para aquela notícia (mapa = m/fotos.json) e
    passa os termos na frente dos da notícia. Fica em banco["pedidos"] enquanto a notícia estiver na edição."""
    P = banco.setdefault("pedidos", {})
    ids = {p.get("id") for p in feed.get("pautas") or [] if isinstance(p, dict)}
    for k in [k for k in P if k not in ids]: del P[k]
    try: L = json.load(open(caminho, encoding="utf-8"))
    except (OSError, ValueError): return 0
    dia = str(L.get("dia") or "") if isinstance(L, dict) else ""
    n = 0
    for x in (L.get("pedidos") or [])[:12] if dia else []:
        pid = x.get("id") if isinstance(x, dict) else None
        if pid not in ids or (P.get(pid) or {}).get("dia") == dia: continue
        e = P.setdefault(pid, {"fora": [], "termos": []})
        url = (mapa.get(pid) or {}).get("url") if isinstance(mapa, dict) else None
        if isinstance(url, str) and url.startswith("https://") and url not in e["fora"]: e["fora"] = (e["fora"] + [url])[-12:]
        ts = termos_da_pauta({"foto_busca": x.get("mostrar")})
        if ts: e["termos"] = ts
        e["dia"] = dia; e["motivo"] = str(x.get("motivo") or "")[:160]; n += 1
    return n


def junta_pedidos(pautas, banco):
    """Aplica os pedidos do Leitor nas notícias (só na memória; o feed.json não é tocado)."""
    P = (banco or {}).get("pedidos") if isinstance(banco, dict) else None
    for p in pautas if isinstance(P, dict) else []:
        e = P.get(p.get("id")) if isinstance(p, dict) else None
        if not isinstance(e, dict): continue
        if e.get("termos"): p["foto_busca"] = (list(e["termos"]) + [t for t in termos_da_pauta(p) if chave(t) not in {chave(x) for x in e["termos"]}])[:3]
        if e.get("fora"): p["foto_fora"] = sorted(fora_da_pauta(p) | set(e["fora"]))
    return pautas


def plano(feed, banco, agora, raiz=None, extras=()):
    """[(chave, termo, quantas faltam, pular)] na ordem de busca: os termos pedidos à mão (extras) e depois os das
    notícias, a mais importante primeiro."""
    T = banco.get("termos") or {}
    pr = lambda p: p.get("prioridade") if isinstance(p.get("prioridade"), (int, float)) and not isinstance(p.get("prioridade"), bool) else 0
    ps = sorted([p for p in feed.get("pautas") or [] if isinstance(p, dict)], key=lambda p: -pr(p))
    out, ja = [], set()
    uso = {}
    for p in ps:
        for t in termos_da_pauta(p)[:1]: uso[chave(t)] = uso.get(chave(t), 0) + 1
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
                elif uso.get(k, 1) > 1 and len(fs) < POR_TERMO + 2 * (uso[k] - 1) and horas >= 2: falta = 3     # várias notícias com o mesmo termo: cada uma precisa da sua foto
                elif horas >= 72: falta = 2                                                # termo em uso: imagens novas a cada 3 dias
            if falta:
                ja.add(k); out.append((k, t, min(falta, MAX_FOTOS - len(fs)), 50 * nb if fs else 0))  # termo ainda sem foto recomeça do início
    return out


# ---------- a mesma imagem não aparece duas vezes no mesmo momento (21/12, pedido do Pedro) ----------
# Duas fotos com endereços diferentes podem ser a MESMA imagem (o retrato oficial e o recorte dele). Cada foto do banco
# guarda uma assinatura visual ("dh": a imagem reduzida a 9x8 tons de cinza, 64 bits); duas fotos com até DH_PERTO bits
# de diferença são tratadas como a mesma imagem e não entram juntas na edição.
DH_PERTO = 10
_dh_cache = {}


def dhash(caminho):
    """Assinatura visual do arquivo (hex de 16 dígitos) ou None (sem Pillow, arquivo ausente ou ilegível)."""
    if caminho in _dh_cache: return _dh_cache[caminho]
    r = None
    try:
        from PIL import Image
        with Image.open(caminho) as im:
            w, h = im.size
            if h > w * 1.15: im = im.crop((0, 0, w, int(w * 1.0)))   # retrato: compara a parte de cima (o rosto), que é o que o cartão mostra
            g = list(im.convert("L").resize((9, 8)).getdata())
        v = 0
        for y in range(8):
            for x in range(8): v = (v << 1) | (1 if g[y * 9 + x] > g[y * 9 + x + 1] else 0)
        r = f"{v:016x}"
    except Exception: r = None
    _dh_cache[caminho] = r
    return r


def dh_de(f, raiz=None):
    if not isinstance(f, dict): return None
    if isinstance(f.get("dh"), str) and len(f["dh"]) == 16: return f["dh"]
    loc = f.get("local")
    return dhash(os.path.join(raiz, loc)) if raiz and isinstance(loc, str) else None


def perto(a, b):
    try: return a is not None and b is not None and bin(int(a, 16) ^ int(b, 16)).count("1") <= DH_PERTO
    except ValueError: return False


def _titulo(p):
    return str((p.get("neutro") or {}).get("titulo") or "")


def _nome_arq(f):
    import urllib.parse
    return re.sub(r"[^a-z0-9]+", " ", F.norm(urllib.parse.unquote(str((f or {}).get("url") or "").split("/")[-1]))).strip()


def _ordem(k, fotos):
    """Primeiro a foto cujo arquivo COMEÇA pelo termo ("Flávio Bolsonaro - … (cropped)" antes de "Ato pró-Flávio Bolsonaro
    em Campinas"): é a foto do próprio assunto, não de um evento sobre ele. O resto fica na ordem em que foi guardado."""
    import urllib.parse
    def nome(f): return re.sub(r"[^a-z0-9]+", " ", F.norm(urllib.parse.unquote(str(f.get("url") or "").split("/")[-1]))).strip()
    alvo = re.sub(r"[^a-z0-9]+", " ", k).strip()
    return sorted(fotos, key=lambda f: 0 if alvo and nome(f).startswith(alvo) else 1)


def candidatas(p, banco, raiz=None):
    """[(termo, foto)] para a notícia: primeiro os termos que ela pediu (na ordem); depois os termos guardados no banco
    cujo nome inteiro está no título (nome com 2+ palavras, ou 1 palavra de 6+ letras escrita com maiúscula no título)."""
    T = (banco or {}).get("termos") or {}
    out, ja = [], set()
    for t in termos_da_pauta(p):
        k = chave(t); ja.add(k)
        out += [(T[k].get("termo") or t, f) for f in _ordem(k, validas(T.get(k), raiz))]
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
        out += [(e.get("termo") or k, f) for f in _ordem(k, validas(e, raiz))]
    return out


def aplica(pautas, banco, FA, tem_propria=None, raiz=None):
    """Põe em FA (mapa id → foto, o m/fotos.json) a foto do banco por notícia. A notícia de maior prioridade escolhe
    primeiro. A MESMA imagem não aparece duas vezes na edição: nem o mesmo endereço, nem a mesma imagem em outro arquivo
    (assinatura visual). Foto recusada pela notícia ("foto_fora") não entra. Para a edição ter imagens variadas, cada
    notícia começa a escolher num ponto diferente da lista das melhores do termo (fixo por notícia: a foto dela não fica
    trocando). Devolve quantas notícias ficaram com foto do banco."""
    if not isinstance(banco, dict) or not banco.get("termos"): return 0
    pr = lambda p: p.get("prioridade") if isinstance(p.get("prioridade"), (int, float)) and not isinstance(p.get("prioridade"), bool) else 0
    ordem = [p for _, p in sorted(enumerate(pautas), key=lambda x: (-pr(x[1]), x[0]))]
    usadas, sinais, n = set(), [], 0
    for p in ordem:  # a foto própria da notícia (do fato) também conta como imagem já usada
        if tem_propria and tem_propria(p) and isinstance(p.get("foto"), dict) and p["foto"].get("url"): usadas.add(p["foto"]["url"])
    def livre(f):
        if f["url"] in usadas: return False
        d = dh_de(f, raiz)
        return not any(perto(d, x) for x in sinais)
    def marca(f):
        usadas.add(f["url"]); d = dh_de(f, raiz)
        if d: sinais.append(d)
    for p in ordem:
        pid = p.get("id")
        if not isinstance(pid, str) or (tem_propria and tem_propria(p)): continue
        fora = fora_da_pauta(p); cs = [(t, f) for t, f in candidatas(p, banco, raiz) if f["url"] not in fora]
        if not cs: continue
        t0 = cs[0][0]; k0 = re.sub(r"[^a-z0-9]+", " ", chave(t0)).strip()
        # rodízio fixo por notícia, só entre as fotos do PRÓPRIO assunto (arquivo que começa pelo termo); foto de evento sobre
        # o assunto ("Ato pró-Fulano") fica para depois (22/12: o rodízio entre as 4 primeiras punha a praça no lugar do senador)
        prim = [c for c in cs if c[0] == t0 and _nome_arq(c[1]).startswith(k0)][:4] or cs[:1]
        k = sum(ord(c) for c in pid) % len(prim)
        cs = prim[k:] + prim[:k] + [c for c in cs if c not in prim]
        for termo, f in cs:
            if not livre(f): continue
            marca(f); n += 1
            FA[pid] = dict({k2: v for k2, v in f.items() if not str(k2).startswith("_")}, busca=termo,
                           credito=f.get("credito") or "Foto de arquivo: Wikimedia Commons", alt="Foto de arquivo: " + termo)
            break
    for p in ordem:  # o acervo antigo não repete o que o banco por notícia já pôs na edição (nem a mesma imagem em outro arquivo)
        pid = p.get("id"); f = FA.get(pid)
        if not isinstance(f, dict) or f.get("busca"): continue
        if f.get("url") in usadas or any(perto(dh_de(f, raiz), x) for x in sinais): FA[pid] = None
        else: marca(f)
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
    antes = json.dumps([T, banco.get("pedidos")], sort_keys=True, ensure_ascii=False)
    try: mapa = json.load(open(os.path.join(raiz, "m", "fotos.json"), encoding="utf-8")).get("mapa") or {}
    except (OSError, ValueError): mapa = {}
    np_ = le_pedidos(os.path.join(raiz, "leitor-fotos.json"), banco, feed, mapa)
    if np_: print(f"pedidos do Leitor: {np_} novo(s)")
    junta_pedidos([p for p in feed.get("pautas") or [] if isinstance(p, dict)], banco)
    cam_ebc = os.path.join(raiz, "fotos-ebc.json")
    try: IND = json.load(open(cam_ebc, encoding="utf-8"))
    except (OSError, ValueError): IND = {}
    if not isinstance(IND, dict): IND = {}
    if "--sem-baixar" not in argv:
        IND, ne = ebc_atualiza(IND, agora)
        if ne or IND.get("fundo") is not None:
            with open(cam_ebc, "w", encoding="utf-8") as fh: json.dump(IND, fh, ensure_ascii=False, separators=(",", ":"))
            print(f"Agência Brasil: {ne} fotos novas no índice ({len(IND.get('fotos') or [])} no total)")
    cam_flk = os.path.join(raiz, "fotos-oficiais.json")
    try: INDF = json.load(open(cam_flk, encoding="utf-8"))
    except (OSError, ValueError): INDF = {}
    if not isinstance(INDF, dict): INDF = {}
    if "--sem-baixar" not in argv:
        INDF, nf = flk_atualiza(INDF, agora)
        if nf or not os.path.exists(cam_flk):
            with open(cam_flk, "w", encoding="utf-8") as fh: json.dump(INDF, fh, ensure_ascii=False, separators=(",", ":"))
            print(f"fotos oficiais (Senado, STF, TSE): {nf} novas no índice ({len(INDF.get('fotos') or [])} no total)")
    ebc_baixadas = 0; flk_baixadas = 0
    for e in T.values(): e["fotos"] = validas(e, raiz)          # arquivo que sumiu do site sai da lista
    for e in T.values():                                         # assinatura visual de cada foto (para não repetir a mesma imagem na edição)
        for f in e["fotos"]:
            if not f.get("dh"):
                d = dhash(os.path.join(raiz, f["local"]))
                if d: f["dh"] = d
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
        da_cat = (busca_categoria(termo, falta * 2, vistos | fora_tudo) or []) if not pular else []   # 1º a categoria com o nome do termo
        achadas = None if (falhas >= 3 or len(da_cat) >= falta) else busca(termo, falta * 2, vistos | fora_tudo | {f["url"] for f in da_cat}, pular)
        commons_ok = achadas is not None or len(da_cat) >= falta
        if da_cat: achadas = da_cat + (achadas or [])
        if not commons_ok:                                       # o buscador do Commons falhou: não conta como busca feita; categoria e 2ª fonte seguem
            if falhas < 3:
                falhas += 1
                if falhas >= 3: print("  3 buscas do Commons falharam: nesta execução seguem só as categorias e a Agência Brasil")
            achadas = achadas or []
        novas = 0
        for f in achadas:
            if novas >= falta or E["restam"] <= 0: break
            ret = bool(f.pop("_ret", False))
            if F.guardar(f, k, PASTA, ret, E) and not F.fina_demais(f):
                d = dhash(os.path.join(raiz, f["local"])) if f.get("local") else None
                if d and any(perto(d, x.get("dh")) for x in e["fotos"]): continue   # a mesma imagem em outro arquivo: não guarda duas vezes
                if d: f["dh"] = d
                e["fotos"].append(f); vistos.add(f["url"]); novas += 1
        # 2ª fonte: até 2 fotos recentes da Agência Brasil por termo (entram depois das do Commons)
        ja_ebc = sum(1 for f in e["fotos"] if f.get("fonte") == "Agência Brasil"); n2 = 0
        usados_ebc = {f.get("pagina") for x in T.values() for f in x["fotos"] if f.get("fonte") == "Agência Brasil"}
        albuns_ebc = {re.sub(r"-\d{1,2}$", "", u) for u in usados_ebc if u}
        for c in ebc_candidatas(termo, IND, usados_ebc):
            if re.sub(r"-\d{1,2}$", "", c["pagina"]) in albuns_ebc: continue
            if ja_ebc + n2 >= EBC_POR_TERMO or ebc_baixadas >= EBC_POR_RODADA or E["restam"] <= 0 or time.time() - t0 > float(opts["--minutos"]) * 60: break
            f = ebc_foto(c, termo); ebc_baixadas += 1
            if not f or f["url"] in vistos or f["url"] in fora_tudo: continue
            if F.guardar(f, k, PASTA, False, E) and not F.fina_demais(f):
                d = dhash(os.path.join(raiz, f["local"])) if f.get("local") else None
                if d: f["dh"] = d
                e["fotos"].append(f); vistos.add(f["url"]); n2 += 1
        # 3ª fonte: até 3 fotos oficiais (Senado, STF, TSE) por termo, com a licença conferida foto a foto
        OFI = {c for _, c in FLK_CONTAS}
        ja_of = sum(1 for f in e["fotos"] if f.get("fonte") in OFI); n3 = 0
        usados_of = {f.get("pagina") for x in T.values() for f in x["fotos"] if f.get("fonte") in OFI}
        for c in ebc_candidatas(termo, INDF, usados_of):
            if ja_of + n3 >= FLK_POR_TERMO or flk_baixadas >= FLK_POR_RODADA or E["restam"] <= 0 or time.time() - t0 > float(opts["--minutos"]) * 60: break
            f = flk_foto(c, termo); flk_baixadas += 1
            if not f or f["url"] in vistos or f["url"] in fora_tudo: continue
            if F.guardar(f, k, PASTA, False, E) and not F.fina_demais(f):
                d = dhash(os.path.join(raiz, f["local"])) if f.get("local") else None
                if d and any(perto(d, x.get("dh")) for x in e["fotos"]): continue
                if d: f["dh"] = d
                e["fotos"].append(f); vistos.add(f["url"]); n3 += 1
        if commons_ok: e["buscado"] = agora.isoformat(timespec="minutes"); e["buscas"] = int(e.get("buscas") or 0) + 1
        print(f"{termo}: " + (f"+{novas} do Commons" if commons_ok else "Commons fora") + f", +{n2} da Agência Brasil, +{n3} oficiais ({len(e['fotos'])} no banco)")
        time.sleep(1.5)
    if json.dumps([T, banco.get("pedidos")], sort_keys=True, ensure_ascii=False) == antes: print("fotos por notícia: nada novo"); return 0
    banco.update({"versao": 1, "gerado": agora.isoformat(timespec="minutes"), "total": sum(len(e["fotos"]) for e in T.values())})
    with open(argv[2], "w", encoding="utf-8") as fh: json.dump(banco, fh, ensure_ascii=False, separators=(",", ":"))
    print(f"gravado: {len(T)} termos, {banco['total']} fotos ({E['novas']} novas)")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
