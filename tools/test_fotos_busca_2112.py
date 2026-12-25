#!/usr/bin/env python3
"""Testes do banco de fotos por notícia (21/12): tools/fotos_busca.py, a escolha no tools/paginas.py e as operações do aplicar.py."""
import copy, json, os, sys, tempfile
from datetime import datetime, timedelta
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
import fotos_busca as B, fotos_arquivo as F, validar as V
N = [0]
def ok(c, m, extra=""):
    N[0] += 1
    if not c: print("FALHOU:", m, extra); sys.exit(1)

def pag(i, titulo, w=1200, h=800, lic="CC BY-SA 4.0", autor="Maria Souza", desc="", cats="", mime="image/jpeg"):
    return {"index": i, "title": "File:" + titulo, "imageinfo": [{"url": f"https://upload.wikimedia.org/wikipedia/commons/a/ab/{titulo.replace(' ', '_')}", "width": w, "height": h, "mime": mime,
            "descriptionurl": "https://commons.wikimedia.org/wiki/File:" + titulo.replace(" ", "_"),
            "extmetadata": {"LicenseShortName": {"value": lic}, "Artist": {"value": autor}, "ImageDescription": {"value": desc}, "Categories": {"value": cats}}}]}

# 1. filtro: só licença livre, o termo inteiro presente, nada de mapa/logotipo/foto antiga; o nome no arquivo vale mais
PAGS = [pag(1, "Surfing contest 2019.jpg", desc="Gabriel Medina during the final", autor="Ana Lima"),
        pag(2, "Gabriel Medina 2023 (cropped).jpg", autor="João Reis"),
        pag(3, "Gabriel Medina logo.jpg"), pag(4, "Gabriel Medina map.jpg"),
        pag(5, "Gabriel Medina WSL.jpg", lic="CC BY-NC 2.0"), pag(6, "Gabriel Medina fair use.jpg", lic="Fair use"),
        pag(7, "Gabriel Jesus 2022.jpg"), pag(8, "Gabriel Medina tiny.jpg", w=300, h=200),
        pag(9, "Gabriel Medina and Filipe Toledo.jpg", autor="Rui Sá"), pag(10, "Gabriel Medina drawing.png", mime="image/png"),
        pag(11, "Medina Gabriel 1955.jpg")]
api = lambda par: {"query": {"pages": PAGS}}
r = B.busca("Gabriel Medina", 6, set(), api=api)
nomes = [x["url"].split("/")[-1] for x in r]
ok(nomes == ["Gabriel_Medina_2023_(cropped).jpg", "Gabriel_Medina_and_Filipe_Toledo.jpg", "Surfing_contest_2019.jpg"], "filtro e ordem da busca", nomes)
ok(all(x["licenca"].startswith("CC BY") and "Wikimedia Commons" in x["credito"] and x["alt"] == "Foto de arquivo: Gabriel Medina" for x in r), "licença, crédito e alt")
ok(B.busca("Gabriel Medina", 6, {r[0]["url"]}, api=api)[0]["url"] != r[0]["url"], "foto já vista não volta")
def falha(par): raise OSError("rede")
ok(B.busca("Gabriel Medina", 4, set(), api=falha) is None, "rede fora: None (não conta como busca feita)")
ok(B.termos_da_pauta({"foto_busca": ["Gabriel Medina", "gabriel  medina", "ab", "x" * 61, "surfe campeonato", "de da", "quarto"]}) == ["Gabriel Medina", "surfe campeonato", "quarto"], "termos: sem repetido, curto, longo ou vazio; até 3")

# 2. plano: termo novo busca; termo cheio não; notícia que recusou as fotos manda buscar mais fundo
AG = datetime(2026, 12, 21, 12, 0, tzinfo=F.SP)
foto = lambda n: {"url": f"https://upload.wikimedia.org/x/{n}.jpg", "local": f"acervo/b/{n}.webp", "credito": "Foto de arquivo: A/Wikimedia Commons (CC BY 4.0)"}
feed = {"pautas": [{"id": "a", "prioridade": 90, "neutro": {"titulo": "Gabriel Medina é tetracampeão mundial de surfe"}, "foto_busca": ["Gabriel Medina", "surfe campeonato"]},
                   {"id": "b", "prioridade": 50, "neutro": {"titulo": "Baleia cachalote encalha em Itanhaém"}, "foto_busca": ["cachalote"]},
                   {"id": "c", "prioridade": 40, "neutro": {"titulo": "Raízen contrata bancos para renegociar dívida"}}]}
banco = {"termos": {}}
ok([x[1] for x in B.plano(feed, banco, AG)] == ["Gabriel Medina", "surfe campeonato", "cachalote"], "plano: tudo novo, por prioridade")
banco["termos"]["gabriel medina"] = {"termo": "Gabriel Medina", "fotos": [foto("m1"), foto("m2"), foto("m3"), foto("m4")], "buscado": (AG - timedelta(hours=2)).isoformat(), "buscas": 1}
banco["termos"]["surfe campeonato"] = {"termo": "surfe campeonato", "fotos": [foto("s1")], "buscado": (AG - timedelta(hours=2)).isoformat(), "buscas": 1}
banco["termos"]["cachalote"] = {"termo": "cachalote", "fotos": [], "buscado": (AG - timedelta(hours=30)).isoformat(), "buscas": 1}
pl = B.plano(feed, banco, AG)
ok([x[1] for x in pl] == ["cachalote"] and pl[0][3] == 0, "plano: cheio não busca; pobre há menos de 20 h espera; vazio de ontem tenta de novo", pl)
ok([x[1:3] for x in B.plano(feed, banco, AG, extras=["surfe campeonato"])][0] == ("surfe campeonato", B.POR_TERMO - 1), "plano: pedido à mão procura já, mesmo buscado há pouco")
feed["pautas"][0]["foto_fora"] = [foto(f"m{i}")["url"] for i in (1, 2, 3)]
pl = B.plano(feed, banco, AG)
ok(pl[0][1] == "Gabriel Medina" and pl[0][2] == B.POR_TERMO and pl[0][3] == 50, "plano: fotos recusadas → procura mais", pl)
banco["termos"]["gabriel medina"]["buscas"] = B.MAX_BUSCAS
ok("Gabriel Medina" not in [x[1] for x in B.plano(feed, banco, AG)], "plano: busca esgotada para de insistir")

ok([x[1] for x in B.plano(feed, banco, AG, extras=["Carlos Tevez"])][:1] == ["Carlos Tevez"], "plano: termo pedido à mão vem primeiro")
# 3. escolha: o termo da notícia primeiro; recusada não entra; não repete na edição; nome guardado vale para título futuro
banco["termos"]["raizen"] = {"termo": "Raízen", "fotos": [foto("r1")], "buscado": AG.isoformat(), "buscas": 1}
banco["termos"]["lula"] = {"termo": "Lula", "fotos": [foto("l1")], "buscado": AG.isoformat(), "buscas": 1}
banco["termos"]["frankie valli"] = {"termo": "Frankie Valli", "fotos": [foto("f1")], "buscado": AG.isoformat(), "buscas": 1}
feed["pautas"] += [{"id": "d", "prioridade": 30, "neutro": {"titulo": "Lula viaja; a raízen do problema"}},
                   {"id": "e", "prioridade": 20, "neutro": {"titulo": "Morre Frankie Valli, voz do Four Seasons"}},
                   {"id": "g", "prioridade": 10, "neutro": {"titulo": "Medina volta ao Brasil"}, "foto_busca": ["Gabriel Medina"]}]
FA = {"a": {"url": "https://x/velha.jpg"}, "c": {"url": "https://x/banco.jpg"}, "d": {"url": "https://upload.wikimedia.org/x/m4.jpg"}}
n = B.aplica(feed["pautas"], banco, FA)
ok(FA["a"]["url"].endswith("/m4.jpg") and FA["a"]["busca"] == "Gabriel Medina" and FA["a"]["alt"] == "Foto de arquivo: Gabriel Medina", "a: 4ª foto do termo (3 recusadas)", FA["a"])
ok(FA["c"]["url"].endswith("/r1.jpg") and FA["c"]["busca"] == "Raízen", "c: nome guardado no banco vale para o título (1 palavra com maiúscula)", FA["c"])
ok(FA["d"] is None, "d: 'Lula' (curto) e 'raízen' minúsculo não casam; a foto que outra notícia pegou do banco sai daqui", FA["d"])
ok(FA["e"]["url"].endswith("/f1.jpg"), "e: nome de 2 palavras no título")
ok(FA["g"]["url"].endswith("/s1.jpg") is False and "g" in FA and FA["g"]["url"] != FA["a"]["url"] or "g" not in FA, "g: não repete a foto de a")
ok(n >= 3, "quantas trocou", n)
ok(B.aplica(feed["pautas"], {}, {}) == 0, "sem banco, nada muda")

# 4. aplicar.py: set foto_busca, foto_troca
import importlib.util
sp = importlib.util.spec_from_file_location("aplicar", os.path.join(AQUI, "aplicar.py")); A = importlib.util.module_from_spec(sp); sp.loader.exec_module(A)
ok(A.foto_busca_ok("Gabriel Medina") == ["Gabriel Medina"] and A.foto_busca_ok([" a b c ", "surfe"]) == ["a b c", "surfe"], "foto_busca_ok aceita")
for ruim in ([], ["a"], ["x"] * 4, ["https://x.com/a.jpg"], [3], ["a" * 61]):
    try: A.foto_busca_ok(ruim); ok(False, "foto_busca_ok devia recusar", ruim)
    except A.Recusa: ok(True, "")

# 5. validar.py: pendências
f2 = {"pautas": copy.deepcopy(feed["pautas"]), "capa": {}}
ps = V.pendencias_fotos(f2, banco)
ok([p["tipo"] for p in ps] == ["sem_foto_busca", "foto_busca_vazia"] and "c, d, e" in ps[0]["texto"] and ps[1]["pid"] == "b", "pendências: sem termo e termo vazio", ps)
for p in f2["pautas"]: p["foto_busca"] = ["Gabriel Medina"]
ok(V.pendencias_fotos(f2, banco) == [], "tudo com termo e foto: sem pendência")

# 6. Agência Brasil: lista, crédito, índice, candidatas e arquivo de download
item = lambda pg, leg, aut, tit: f'''<div class="galeria-item">\n <a href="https://agenciabrasil.ebc.com.br/foto/2026-12/{pg}" class="">\n <img src="/x.gif" alt="a" title="{aut}">\n <noscript><img src="https://imagens.ebc.com.br/abc=/0x270/https://agenciabrasil.ebc.com.br/x.jpg" alt="a" title="{tit}"></noscript>\n <div class="titulo-foto">\n {leg} </div>\n <div class="autor-foto">{aut}</div>\n </a>\n</div><!-- END scald=1 -->'''
H0 = item("banco-central-1797699569", "Brasília/DF 19/12/2026 - Fachada do Banco Central. Foto: Rafa N/Agência Brasil", "Rafa N/Agência Brasil", "Banco Central") + \
     item("banco-central-1797699569-0", "Brasília/DF - Fachada do Banco Central, outro ângulo", "Rafa N/Agência Brasil", "Banco Central") + \
     item("haddad-cafe-1797513460-1", "Brasília - O ministro Fernando Haddad fala do Banco Central em café com jornalistas", "José Cruz/Agência Brasil", "Ministro da Fazenda toma café") + \
     item("jogo-3", "Lance do jogo", "Fulano/Reuters/Direitos Reservados", "Jogo") + item("posse-4", "Posse do ministro. Foto: Ricardo S/PR", "Ricardo S/PR", "Posse") + \
     item("show-5", "Show em Brasília - Divulgação", "Maria/Agência Brasil", "Show")
its = B.ebc_lista(H0)
ok([x["pagina"].split("/")[-1] for x in its] == ["banco-central-1797699569", "banco-central-1797699569-0", "haddad-cafe-1797513460-1"], "Agência Brasil: só crédito 'Fotógrafo/Agência Brasil', sem direitos reservados nem divulgação", its)
pedidos_get = []
def get(u):
    pedidos_get.append(u)
    if "page=2" in u: raise OSError("erro 500")
    return H0 if u.endswith("/fotos") else ""
ind, ne = B.ebc_atualiza({}, AG, get)
ok(ne == 3 and len(ind["fotos"]) == 3 and ind["fundo"] == 2 and ind["atualizado"], "índice novo: guarda as 3; a página que falhou fica para a próxima execução", ind.get("fundo"))
n0 = len(pedidos_get); ind2, ne2 = B.ebc_atualiza(dict(ind, fundo=40), AG + timedelta(minutes=30), get)
ok(ne2 == 0 and len(pedidos_get) == n0, "índice atualizado há menos de 2 h e acervo completo: não vai ao site")
n0 = len(pedidos_get); ind3, ne3 = B.ebc_atualiza(dict(ind, fundo=40), AG + timedelta(hours=3), get)
ok(ne3 == 0 and len(pedidos_get) == n0 + 1, "sem foto nova: para na 1ª página")
def get_ruim(u): raise OSError("fora")
ind4, _ = B.ebc_atualiza(dict(ind, fundo=40), AG + timedelta(hours=3), get_ruim)
ok(ind4["atualizado"] == ind["atualizado"] and len(ind4["fotos"]) == 3, "site fora: não perde o índice e tenta de novo na próxima execução")
cs = B.ebc_candidatas("Banco Central", ind, set())
ok([c["pagina"].split("/")[-1] for c in cs] == ["banco-central-1797699569", "haddad-cafe-1797513460-1"], "candidatas: termo no título primeiro; uma por ensaio", cs)
ok(B.ebc_candidatas("Fernando Haddad", ind, set())[0]["titulo"].startswith("Ministro") and B.ebc_candidatas("Gabriel Medina", ind, set()) == [], "candidatas pela legenda; sem termo, nada")
PAGF = '<meta name="description" content="Fachada" /><a href="https://imagens.ebc.com.br/Liv=/1024x768/https://agenciabrasil.ebc.com.br/sites/x/img_1.jpg?itok=J_D?download" class="download-btn">   <span>Download Web (1024x768)</span></a>'
f = B.ebc_foto(cs[0], "Banco Central", lambda u: PAGF)
ok(f["url"].endswith("img_1.jpg?itok=J_D") and f["credito"] == "Foto de arquivo: Rafa N/Agência Brasil" and f["fonte"] == "Agência Brasil" and f["pagina"] == cs[0]["pagina"], "foto: arquivo 'Download Web' e crédito", f)
ok(B.ebc_foto(cs[0], "x", lambda u: "<html>sem botão</html>") is None, "sem botão de download (foto de parceira): não usa")

# 7. pedidos do Leitor: recusa a foto no ar, põe os termos na frente, vale uma vez por dia
import leitor_fotos as LF
fd = {"pautas": [{"id": "a", "prioridade": 90, "neutro": {"titulo": "Fux suspende decisão de Fachin sobre câmara"}, "foto_busca": ["Supremo Tribunal Federal"]},
                 {"id": "b", "prioridade": 50, "neutro": {"titulo": "Turistas estrangeiros gastaram um recorde no Brasil"}}]}
res, av = LF.confere(fd, [{"noticia": "a", "mostrar": ["Luiz Fux"], "motivo": "a foto é do Fachin"},
                          {"noticia": "Turistas estrangeiros gastaram um recorde no Brasil", "mostrar": "turistas Cristo Redentor"},
                          {"noticia": "não existe essa notícia aqui", "mostrar": ["x y z"]}, {"noticia": "b", "mostrar": ["outra"]},
                          {"noticia": "a", "mostrar": ["https://x.com/a.jpg"]}], "2026-12-22")
ok([x["id"] for x in res["pedidos"]] == ["a", "b"] and res["pedidos"][1]["mostrar"] == ["turistas Cristo Redentor"] and len(av) == 1, "leitor_fotos: acha por id e por título, tira repetido e inválido", (res, av))
d = tempfile.mkdtemp(); cam = os.path.join(d, "leitor-fotos.json"); json.dump(res, open(cam, "w"))
bk = {"termos": {}, "pedidos": {"velha": {"fora": ["https://x/1.jpg"], "termos": [], "dia": "2026-12-01"}}}
mapa = {"a": {"url": "https://upload.wikimedia.org/x/fachin.jpg"}, "b": {"url": "https://upload.wikimedia.org/x/soja.jpg"}}
ok(B.le_pedidos(cam, bk, fd, mapa) == 2 and "velha" not in bk["pedidos"], "pedidos novos entram; o de notícia que saiu da edição some")
ok(bk["pedidos"]["a"]["fora"] == ["https://upload.wikimedia.org/x/fachin.jpg"] and bk["pedidos"]["a"]["termos"] == ["Luiz Fux"], "pedido: recusa a foto no ar e guarda os termos", bk["pedidos"]["a"])
mapa["a"] = {"url": "https://upload.wikimedia.org/x/fux.jpg"}
ok(B.le_pedidos(cam, bk, fd, mapa) == 0 and bk["pedidos"]["a"]["fora"] == ["https://upload.wikimedia.org/x/fachin.jpg"], "o mesmo pedido não recusa a foto NOVA na execução seguinte")
ps = B.junta_pedidos(copy.deepcopy(fd["pautas"]), bk)
ok(ps[0]["foto_busca"] == ["Luiz Fux", "Supremo Tribunal Federal"] and ps[0]["foto_fora"] == ["https://upload.wikimedia.org/x/fachin.jpg"] and ps[1]["foto_busca"] == ["turistas Cristo Redentor"], "junta: termos do Leitor na frente dos da notícia", ps[0])
ok("foto_busca" not in fd["pautas"][1], "o feed de verdade não é tocado")
ok([x[1] for x in B.plano({"pautas": ps}, bk, AG)] == ["Luiz Fux", "Supremo Tribunal Federal", "turistas Cristo Redentor"], "os termos pedidos entram na fila de busca")
o = B._ordem("flavio bolsonaro", [{"url": "https://u/Ato_pr%C3%B3-Fl%C3%A1vio_Bolsonaro_em_Campinas.jpg"}, {"url": "https://u/Fl%C3%A1vio_Bolsonaro_-_555_%28cropped%29.jpg"}, {"url": "https://u/Outra.jpg"}])
ok([x["url"][-12:] for x in o] == ["cropped%29.jpg", "Campinas.jpg", "/u/Outra.jpg"][:0] or o[0]["url"].endswith("%28cropped%29.jpg") and o[1]["url"].endswith("Campinas.jpg"), "a foto cujo arquivo começa pelo termo vem primeiro", o)
# 8. a mesma imagem não aparece duas vezes: nem em outro arquivo (assinatura visual), nem a que o acervo antigo escolheu
ok(B.perto("ffff0000ffff0000", "ffff0000ffff0003") and not B.perto("ffff0000ffff0000", "0000ffff0000ffff") and not B.perto(None, "ffff0000ffff0000"), "assinatura: perto e longe")
fz = lambda n, dh: dict(foto(n), dh=dh)
bk2 = {"termos": {"lula": {"termo": "Lula", "fotos": [fz("l1", "ffff0000ffff0000"), fz("l2", "ffff0000ffff0001"), fz("l3", "0f0f0f0f0f0f0f0f")], "buscas": 1},
                  "planalto": {"termo": "Planalto", "fotos": [fz("p1", "ffff0000ffff0002"), fz("p2", "00ff00ff00ff00ff")], "buscas": 1}}}
ps2 = [{"id": "x1", "prioridade": 90, "neutro": {"titulo": "A"}, "foto_busca": ["Lula"]}, {"id": "x2", "prioridade": 80, "neutro": {"titulo": "B"}, "foto_busca": ["Lula"]},
       {"id": "x3", "prioridade": 70, "neutro": {"titulo": "C"}, "foto_busca": ["Planalto"]}, {"id": "x4", "prioridade": 60, "neutro": {"titulo": "D"}}]
FA2 = {"x4": dict(foto("velha"), dh="0f0f0f0f0f0f0f0e")}
B.aplica(ps2, bk2, FA2)
sin = [FA2[k]["dh"] for k in ("x1", "x2", "x3")]
ok(len({FA2[k]["url"] for k in ("x1", "x2", "x3")}) == 3 and not any(B.perto(a, b) for i, a in enumerate(sin) for b in sin[i + 1:]), "três notícias, três imagens diferentes (nem a mesma em outro arquivo)", sin)
ok(FA2["x3"]["url"].endswith("/p2.jpg"), "x3 pula a foto do Planalto que é igual ao retrato já usado")
ok(FA2["x4"] is None, "a foto do acervo antigo igual a uma já usada sai (a notícia recebe outra do acervo)")
# 9. categoria do Commons com o nome do termo: não depende do buscador
apic = lambda par: {"query": {"pages": [pag(1, "Plenario 2026 (123).jpg", autor="Zeca Ribeiro"), pag(2, "Motta logo.jpg"), pag(3, "Sessao solene.jpg", lic="CC BY-NC 2.0")]}} if par.get("gcmtitle") == "Category:Hugo Motta" else {"batchcomplete": True}
rc = B.busca_categoria("Hugo Motta", 4, set(), api=apic)
ok([x["url"].split("/")[-1] for x in rc] == ["Plenario_2026_(123).jpg"] and rc[0]["alt"] == "Foto de arquivo: Hugo Motta", "categoria: aceita arquivo sem o nome escrito, mantém licença e filtros", rc)
ok(B.busca_categoria("Nome Sem Categoria", 4, set(), api=apic) == [] and B.busca_categoria("X Y", 4, set(), api=falha) is None, "categoria que não existe: vazio; rede fora: None")
# 10. fotos oficiais (Senado, STF, TSE): lista pública, licença conferida foto a foto
LF = json.dumps({"title": "Uploads from Senado Federal", "items": [
    {"title": "Plenário do Senado", "link": "https://www.flickr.com/photos/agenciasenado/55722781063/", "media": {"m": "https://live.staticflickr.com/65535/55722781063_22639d1d20_m.jpg"}, "description": "<p><a href='x'>Senado Federal</a> posted a photo:</p><p>Em pronunciamento, à bancada, senador Fulano de Tal (PT-CE). Foto: Zé Lima/Agência Senado</p>"},
    {"title": "Sem mídia", "link": "https://www.flickr.com/photos/agenciasenado/1/", "media": {"m": "https://outro.site/x.jpg"}}]})
its = B.flk_lista(LF, "Agência Senado")
ok(len(its) == 1 and its[0]["img"].endswith("_b.jpg") and "Fulano de Tal" in its[0]["legenda"] and "Senado Federal" in its[0]["legenda"] and "posted a photo" not in its[0]["legenda"], "oficiais: lê a lista, troca para o tamanho grande, limpa a legenda", its)
indf, nf = B.flk_atualiza({}, AG, lambda u: LF if "49143546" in u else json.dumps({"items": []}))
ok(nf == 1 and [c["titulo"] for c in B.ebc_candidatas("Fulano de Tal", indf, set())] == ["Plenário do Senado"] and B.ebc_candidatas("Senado Federal", indf, set()), "oficiais: índice e busca pelo nome da legenda ou da casa")
ok(B.flk_atualiza(indf, AG + timedelta(minutes=20), lambda u: 1 / 0)[1] == 0, "oficiais: índice atualizado há menos de 1 h não vai ao site")
pagf = lambda lic: '<a href="https://www.flickr.com/licenca/x" rel="license noopener noreferrer" title="' + lic + '" target="_newtab">x</a> Foto: Zé Lima/Agência Senado'
f = B.flk_foto(its[0], "Fulano de Tal", lambda u: pagf("CC BY-SA 4.0"))
ok(f and f["licenca"] == "CC BY-SA 4.0" and f["fonte"] == "Agência Senado" and "Zé Lima/Agência Senado" in f["credito"] and f["url"].endswith("_b.jpg"), "oficiais: foto com licença livre e crédito do fotógrafo", f)
ok(B.flk_foto(its[0], "x", lambda u: pagf("Public Domain Work")) is not None, "oficiais: domínio público entra")
for ruim in ("CC BY-ND 4.0", "CC BY-NC 2.0", "All rights reserved", ""):
    ok(B.flk_foto(its[0], "x", lambda u: pagf(ruim) if ruim else "<html>sem licença</html>") is None, "oficiais: licença que não é livre fica de fora", ruim)
# 25/12: a página vem em português; a licença é lida pelo endereço (nenhuma foto do STF nem do TSE entrava)
pagpt = lambda url, nome: '<script type="application/ld+json">{"license": "' + url + '",\n"acquireLicensePage": "x"}</script><a rel="license noopener" title="' + nome + '" href="' + url + '">x</a> Foto: Zé Lima/STF'
f = B.flk_foto(dict(its[0], autor="STF"), "x", lambda u: pagpt("https://creativecommons.org/publicdomain/mark/1.0/", "Obra de domínio público"))
ok(f and f["licenca"] == "Public Domain Mark 1.0" and "Zé Lima/STF" in f["credito"] and "(domínio público)" in f["credito"] and "Public Domain" not in f["credito"], "oficiais: página em português, domínio público pelo endereço da licença", f)
f = B.flk_foto(its[0], "x", lambda u: pagpt("https://creativecommons.org/licenses/by-sa/4.0/", "Atribuição-CompartilhaIgual"))
ok(f and f["licenca"] == "CC BY-SA 4.0", "oficiais: página em português, CC BY-SA pelo endereço", f)
for url, nome in (("https://creativecommons.org/licenses/by-nd/4.0/", "Atribuição-SemDerivações"), ("https://creativecommons.org/licenses/by-nc/2.0/", "Atribuição-NãoComercial"), ("https://www.flickr.com/help/general/#147", "Todos os direitos reservados"), ("https://creativecommons.org/licenses/by-nc-sa/2.0/", "CC BY-SA 4.0")):
    ok(B.flk_foto(its[0], "x", lambda u: pagpt(url, nome)) is None, "oficiais: em português, licença que não é livre fica de fora", url)
ok(B.flk_foto(its[0], "x", lambda u: pagpt("https://creativecommons.org/licenses/by/4.0/", "x") + '<a rel="license" href="https://creativecommons.org/licenses/by-nd/4.0/">y</a>') is None, "oficiais: dois endereços de licença que não concordam ficam de fora")
f = B.flk_foto({"pagina": "https://www.flickr.com/photos/tsejusbr/1", "img": "https://live.staticflickr.com/1/1_a_b.jpg", "titulo": "Fachada", "legenda": "Foto: Luiz Moreira Silva · Tribunal Superior Eleitoral TSE", "autor": "TSE"}, "x", lambda u: '{"license": "https://creativecommons.org/publicdomain/mark/1.0/"}')
ok(f and "Luiz Moreira Silva/TSE" in f["credito"], "oficiais: fotógrafo do TSE vem da legenda", f)
print(f"test_fotos_busca_2112: {N[0]} ok")
