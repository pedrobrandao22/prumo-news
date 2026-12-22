import re
#!/usr/bin/env python3
"""Testes do catálogo de gráficos no validar.py e da operação grafico_set do aplicar.py (sem internet).

  python3 tools/test_graficos.py
"""
import copy, json, os, subprocess, sys, tempfile, unittest

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import validar as V  # noqa: E402

CAT = os.path.join(AQUI, "fixtures", "catalogo", "feed-catalogo.json")


def exemplos():
    with open(CAT, encoding="utf-8") as fh: F = json.load(fh)
    return {v["forma"] + ("_" + v["casa"] if v.get("casa") else ""): v for p in F["pautas"] for v in p.get("visuais") or [] if v.get("tipo") == "grafico"}


def checa(v, series=("selic", "ipca12m", "dolar")):
    V.erros.clear(); V.avisos.clear(); V.SERIES_IDX = set(series) if series is not None else None
    if v.get("forma") == "contagem" and re.fullmatch(r"20\d\d-\d\d-\d\d", str(v.get("data", ""))):   # 22/12: o exemplo do catálogo tinha data fixa (09/12) e o teste passou a falhar quando o dia passou
        from datetime import datetime, timedelta
        v = dict(v, data=(datetime.now(V.SP).date() + timedelta(days=7)).isoformat())
    V.checar_grafico("p", v)
    return list(V.erros), list(V.avisos)


class TesteCatalogo(unittest.TestCase):
    def test_todos_os_modelos_do_catalogo_passam(s):
        ex = exemplos()
        formas = {k.split("_camara")[0].split("_senado")[0].split("_stf")[0] for k in ex}
        s.assertEqual(formas, set(V.FORMAS))
        for k, v in ex.items():
            e, a = checa(v); s.assertEqual(e, [], k); s.assertEqual(a, [], k)

    def test_fonte_obrigatoria_menos_com_serie(s):
        ex = exemplos()
        for k in ("rosca", "ranking", "placar_votacao_camara", "mapa_uf", "pesquisa"):
            v = dict(ex[k]); v.pop("fonte")
            s.assertTrue(any("sem fonte" in m for m in checa(v)[0]), k)
        v = dict(ex["linha"]); v.pop("fonte", None); s.assertEqual(checa(v)[0], [])

    def test_numeros_puros(s):
        v = copy.deepcopy(exemplos()["ranking"]); v["itens"][0]["valor"] = "92 deputados"
        s.assertTrue(any("número puro" in m for m in checa(v)[0]))
        v = copy.deepcopy(exemplos()["barras_empilhadas"]); v["itens"][0]["valores"] = [80, 8]
        s.assertTrue(any("um para cada série" in m for m in checa(v)[0]))
        v = copy.deepcopy(exemplos()["area"]); v["unidade"] = "bilhões de reais"
        s.assertTrue(any("unidade" in m for m in checa(v)[0]))

    def test_regras_de_cada_modelo(s):
        ex = exemplos()
        v = copy.deepcopy(ex["placar_votacao_camara"]); v["itens"][0]["valor"] = 500
        s.assertTrue(any("mais que as 513" in m for m in checa(v)[0]))
        v = copy.deepcopy(ex["placar_votacao_senado"]); v["casa"] = "assembleia"
        s.assertTrue(any("placar_votacao.casa" in m for m in checa(v)[0]))
        v = copy.deepcopy(ex["placar_votacao_stf"]); v["minimo"] = 12
        s.assertTrue(any("minimo" in m for m in checa(v)[0]))
        v = copy.deepcopy(ex["mapa_uf"]); v["itens"][0]["rotulo"] = "XX"; v["itens"][2]["rotulo"] = v["itens"][1]["rotulo"]
        e = checa(v)[0]; s.assertTrue(any("não é sigla" in m for m in e)); s.assertTrue(any("repetida" in m for m in e))
        v = copy.deepcopy(ex["pesquisa"]); v.pop("margem"); v["itens"][0]["valor"] = 140
        e = checa(v)[0]; s.assertTrue(any("margem" in m for m in e)); s.assertTrue(any("acima de 100" in m for m in e))
        v = copy.deepcopy(ex["faixa_meta"]); v["meta"] = {"centro": 3, "min": 4.5, "max": 1.5}
        s.assertTrue(any("min ≤ centro ≤ max" in m for m in checa(v)[0]))
        v = copy.deepcopy(ex["antes_depois"]); v["itens"].append({"rotulo": "Depois", "valor": 1})
        s.assertTrue(any("(2 a 2)" in m for m in checa(v)[0]))
        v = copy.deepcopy(ex["contagem"]); v["data"] = "09/12/2026"
        s.assertTrue(any("contagem.data" in m for m in checa(v)[0]))
        v = copy.deepcopy(ex["contagem"]); v["data"] = "2020-01-01"
        s.assertTrue(any("data passada" in m for m in checa(v)[1]))
        v = copy.deepcopy(ex["rosca"]); v["itens"] = [{"rotulo": "a", "valor": -1}, {"rotulo": "b", "valor": 0}]
        s.assertTrue(checa(v)[0])

    def test_series(s):
        v = dict(exemplos()["linha"], serie="petroleo")
        s.assertTrue(any("não existe em series/index.json" in m for m in checa(v)[0]))
        s.assertEqual(checa(v, series=None)[0], [])  # sem series/index.json ao lado: não acusa
        # série do robô que ainda não foi gravada (selic faltou na manhã de 03/11): aviso, não bloqueia a rodada
        v = dict(exemplos()["linha"], serie="selic")
        e, a = checa(v, series=["dolar", "ibovespa"])
        s.assertEqual(e, []); s.assertTrue(any("ainda não está em series/index.json" in m for m in a))
        v = dict(exemplos()["linha"], periodo="dois anos")
        s.assertTrue(any("periodo" in m for m in checa(v)[0]))
        v = dict(exemplos()["ranking"], serie="selic")
        s.assertTrue(any("só vale nas formas" in m for m in checa(v)[0]))

    def test_forma_desconhecida_e_modelo_antigo(s):
        s.assertTrue(any("grafico.forma deve ser" in m for m in checa({"tipo": "grafico", "forma": "pizza3d", "titulo": "x", "fonte": "y"})[0]))
        v = {"tipo": "grafico", "forma": "linha", "titulo": "x", "fonte": "y", "itens": [{"rotulo": "a", "valor": 1}, {"rotulo": "b", "valor": 2}]}
        s.assertTrue(any("linha com 2 itens (3 a 24)" in m for m in checa(v)[0]))  # mensagem antiga mantida

    def test_feed_publicado_continua_valido(s):
        r = subprocess.run([sys.executable, os.path.join(AQUI, "validar.py"), os.path.join(AQUI, "..", "feed.json"), "--json"], capture_output=True, text=True)
        res = json.loads(r.stdout.strip().splitlines()[-1])
        s.assertFalse([l for l in r.stdout.splitlines() if l.startswith("ERRO") and "grafico" in l])
        s.assertIn("erros", res)


class TesteAplicar(unittest.TestCase):
    def test_grafico_set(s):
        d = tempfile.mkdtemp(prefix="ap-")
        with open(CAT, encoding="utf-8") as fh: F = json.load(fh)
        pid = next(p["id"] for p in F["pautas"] if any(v.get("tipo") == "numeros" for v in p.get("visuais") or []))
        fe, pa, sa = os.path.join(d, "f.json"), os.path.join(d, "p.json"), os.path.join(d, "n.json")
        json.dump(F, open(fe, "w", encoding="utf-8"), ensure_ascii=False)
        g = exemplos()["ranking"]
        json.dump([{"op": "grafico_set", "pid": pid, "grafico": {k: v for k, v in g.items() if k != "tipo"}}], open(pa, "w"))
        r = subprocess.run([sys.executable, os.path.join(AQUI, "aplicar.py"), fe, pa, "-o", sa], capture_output=True, text=True)
        s.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        p = next(x for x in json.load(open(sa, encoding="utf-8"))["pautas"] if x["id"] == pid)
        s.assertEqual([v["tipo"] for v in p["visuais"]].count("grafico"), 1)
        s.assertEqual(p["visuais"][0]["forma"], "ranking"); s.assertTrue(any(v["tipo"] == "numeros" for v in p["visuais"]))
        json.dump([{"op": "grafico_set", "pid": pid, "grafico": {"forma": "pizza3d"}}], open(pa, "w"))
        r = subprocess.run([sys.executable, os.path.join(AQUI, "aplicar.py"), sa, pa, "-o", os.path.join(d, "n2.json")], capture_output=True, text=True)
        s.assertNotEqual(r.returncode, 0)
        json.dump([{"op": "grafico_set", "pid": pid, "grafico": None}], open(pa, "w"))
        r = subprocess.run([sys.executable, os.path.join(AQUI, "aplicar.py"), sa, pa, "-o", os.path.join(d, "n3.json")], capture_output=True, text=True)
        p = next(x for x in json.load(open(os.path.join(d, "n3.json"), encoding="utf-8"))["pautas"] if x["id"] == pid)
        s.assertFalse(any(v["tipo"] == "grafico" for v in p["visuais"]))


class TesteMercado(unittest.TestCase):
    """Números de mercado contra indicadores.json (validar.checar_mercado). Caso real de 03/11: a semana encerrada na
    sexta (30) teve Ibovespa -18%; na terça (3) a semana móvel de 5 pregões dava -6% e o título virava ERRO falso."""
    IND = {"ibovespa": {"id": "ibovespa", "nome": "Ibovespa", "data": "2026-11-03", "variacao": "-1,53%",
                        "serie": [204120, 205083, 176608, 175710, 171006, 169186, 167922, 165359]}}

    def checa(s, titulo):
        from datetime import datetime
        V.erros.clear(); V.avisos.clear()
        f = {"pautas": [{"id": "b", "secao": "economia", "neutro": {"titulo": titulo, "texto": ""}}]}
        V.checar_mercado(f, s.IND, datetime.fromisoformat("2026-11-03T18:00-03:00"))
        return list(V.erros)

    def test_semana(s):
        s.assertEqual(s.checa("Ibovespa caiu 18% na semana depois da eleição"), [])   # semana até sexta (30)
        s.assertEqual(s.checa("Ibovespa cai 6% na semana"), [])                       # semana móvel até hoje
        s.assertTrue(s.checa("Ibovespa cai 30% na semana"))                           # nenhuma semana recente
        s.assertTrue(s.checa("Ibovespa sobe 5% no dia"))                              # dia: só os últimos pregões

    def test_pregao_de_hoje_ainda_sem_fechamento(s):
        """Desde 17/11/2026 o robô grava só o fechamento (18h30): às 15h o arquivo ainda é do pregão anterior e a variação
        "no dia" de hoje não tem com o que comparar (não é ERRO); o nível continua conferido."""
        from datetime import datetime
        ind = {"ibovespa": dict(s.IND["ibovespa"], data="2026-11-02")}
        def checa(t, quando):
            V.erros.clear(); V.avisos.clear()
            V.checar_mercado({"pautas": [{"id": "b", "secao": "economia", "neutro": {"titulo": t, "texto": ""}}]}, ind, datetime.fromisoformat(quando))
            return list(V.erros)
        s.assertEqual(checa("Ibovespa sobe 5% no dia", "2026-11-03T15:00-03:00"), [])
        s.assertTrue(checa("Ibovespa sobe 5% no dia", "2026-11-02T20:00-03:00"))       # o fechamento do dia já está no arquivo
        s.assertTrue(checa("Ibovespa vai a 250.000 pontos", "2026-11-03T15:00-03:00"))   # nível fora da faixa continua ERRO


if __name__ == "__main__":
    unittest.main(verbosity=1)
