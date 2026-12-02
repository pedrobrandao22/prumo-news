#!/usr/bin/env python3
"""02/12 (Pedro: a morte de Warren Buffett saiu sem retrato): no obituário o retrato de quem morreu vale, mesmo com
"foto_arquivo": "tema". Prisão, acidente e crime continuam sem o retrato quando a rodada marca "tema".

  python3 tools/test_obito_0212.py
"""
import os, sys, unittest, urllib.parse

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import paginas as PG  # noqa: E402

W = "https://upload.wikimedia.org/wikipedia/commons/a/ab/"


def foto(n):
    return {"url": W + urllib.parse.quote(n), "credito": "Foto de arquivo: X/Wikimedia Commons (CC BY 2.0)", "alt": "Foto de arquivo"}


def P(i, sec, t, **k):
    return dict({"id": i, "secao": sec, "neutro": {"titulo": t}}, **k)


ACERVO = {"gerado": "x",
          "pessoas": {"Warren Buffett": {"chaves": ["Warren Buffett", "Buffett"], "grupo": "curado", "fotos": [foto("Warren_Buffett_KU_Visit.jpg")]},
                      "Hugo Motta": {"chaves": ["Hugo Motta", "Motta"], "fotos": [foto("Hugo_Motta_(cropped).jpg")]}},
          "assuntos": {}, "temas": {}}


def nome(M, i):
    f = M.get(i)
    return urllib.parse.unquote(str(f["url"]).split("/")[-1]) if f else None


class Obito(unittest.TestCase):
    def test_obituario_tem_retrato(s):
        pautas = [P("a", "mundo", "Morre aos 96 anos o megainvestidor Warren Buffett", foto_arquivo="tema"),
                  P("b", "politica", "Morre Hugo Motta", foto_arquivo="tema")]
        M = PG.mapa_fotos(pautas, ACERVO)
        s.assertEqual(nome(M, "a"), "Warren_Buffett_KU_Visit.jpg")
        s.assertEqual(nome(M, "b"), "Hugo_Motta_(cropped).jpg")

    def test_tragica_que_nao_e_obituario_continua_sem_retrato(s):
        pautas = [P("c", "politica", "Motta é internado após acidente em Brasília", foto_arquivo="tema"),
                  P("d", "politica", "Assessor de Motta é preso pela PF", foto_arquivo="tema")]
        M = PG.mapa_fotos(pautas, ACERVO)
        for i in ("c", "d"):
            s.assertNotIn("Motta", nome(M, i) or "")

    def test_regex(s):
        for t in ("Morre aos 96 anos o megainvestidor Warren Buffett", "Morre Warren Buffett, aos 96", "Morte de Buffett comove Wall Street", "Morreu o cantor Fulano"):
            s.assertTrue(PG.OBITO.search(PG.frase_principal(t)), t)
        for t in ("Ataque mata 12 em Kiev", "Motta é preso", "Homem morre em acidente na BR-101", "Número de mortes sobe"):
            s.assertFalse(PG.OBITO.search(PG.frase_principal(t)), t)

    def test_app_igual(s):
        js = open(os.path.join(AQUI, "..", "fonte", "app", "src", "js", "187-fotos-f2.js"), encoding="utf-8").read()
        s.assertIn(r"var FT187_OBITO=/^\s*(?:Morre[um]?|Faleceu?)\b|\bmorre aos \d|\bMorte de [A-ZÀ-Ý]/;", js)
        s.assertEqual(PG.OBITO.pattern, r"^\s*(?:Morre[um]?|Faleceu?)\b|\bmorre aos \d|\bMorte de [A-ZÀ-Ý]")


if __name__ == "__main__":
    unittest.main()
