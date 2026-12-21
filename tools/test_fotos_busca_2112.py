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
ok([x[1:3] for x in B.plano(feed, banco, AG, extras=["surfe campeonato"])][0] == ("surfe campeonato", 3), "plano: pedido à mão procura já, mesmo buscado há pouco")
feed["pautas"][0]["foto_fora"] = [foto(f"m{i}")["url"] for i in (1, 2, 3)]
pl = B.plano(feed, banco, AG)
ok(pl[0][1] == "Gabriel Medina" and pl[0][2] == 4 and pl[0][3] == 50, "plano: fotos recusadas → procura mais", pl)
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
print(f"test_fotos_busca_2112: {N[0]} ok")
