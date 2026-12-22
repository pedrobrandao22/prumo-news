#!/usr/bin/env python3
"""02/12: tools/versoes.py — lista do que falta e conferência das respostas da tarefa "Versões".

  python3 tools/test_versoes_0212.py
"""
import contextlib, io, json, os, sys, tempfile, unittest

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import versoes as VS  # noqa: E402

V = {"titulo": "Título de lado", "texto": "O fato pesa no bolso de quem paga a conta.", "pontos": ["Um.", "Dois.", "Três."]}


def P(i, sec, t="Governo corta 10 bilhões do Orçamento", **k):
    return dict({"id": i, "secao": sec, "hora": "2026-12-02T10:00:00-03:00", "neutro": {"titulo": t, "texto": "O governo cortou 10 bilhões do Orçamento na terça (1).", "pontos": ["a", "b", "c"]}, "atualizacoes": []}, **k)


def roda(fn, args):
    out = io.StringIO()
    with contextlib.redirect_stdout(out): rc = fn(args)
    return rc, out.getvalue()


class Versoes(unittest.TestCase):
    def test_classifica(s):
        s.assertEqual(VS.classifica(P("a", "politica"), None), "escrever")
        s.assertEqual(VS.classifica(P("b", "economia", direita=V), None), "escrever")          # só um lado: falta o outro
        s.assertEqual(VS.classifica(P("c", "esportes"), None), "")
        s.assertEqual(VS.classifica(P("d", "brasil", t="Chuva alaga ruas em Recife"), None), "")
        s.assertEqual(VS.classifica(P("e", "brasil", t="Governo anuncia decreto de armas"), None), "escrever")
        p = P("f", "politica", direita=V, esquerda=V); p["versoes_ref"] = VS.assinatura(p)
        s.assertEqual(VS.classifica(p, None), "")
        p["atualizacoes"].append({"hora": "x", "texto": "fato novo"})                          # ganhou fato novo
        s.assertEqual(VS.classifica(p, None), "ajustar")
        q = P("g", "mundo", t="Trump anuncia tarifa"); q["versoes_ref"] = "sem:" + VS.assinatura(q)
        s.assertEqual(VS.classifica(q, None), "")                                              # já avaliada: sem leitura política

    def test_lado_dos_veiculos(s):
        s.assertEqual([VS.lado(x) for x in ("Gazeta do Povo República", "gp", "Revista Oeste", "ICL Notícias", "cc", "Brasil 247", "g1", "Folha")], ["d", "d", "d", "e", "e", "e", "", ""])

    def _patch(s, feed, resp):
        with tempfile.TemporaryDirectory() as d:
            a, b, c = (os.path.join(d, x) for x in ("f.json", "r.json", "p.json"))
            json.dump(feed, open(a, "w")); json.dump(resp, open(b, "w"))
            rc, out = roda(VS.cmd_patch, [a, b, "-o", c])
            return rc, out, (json.load(open(c))["ops"] if os.path.exists(c) else None)

    def test_patch_escreve(s):
        F = {"pautas": [P("a", "politica")]}
        r = {"a": {"d": {"t": "Corte é pouco diante do gasto", "x": "Cortar 10 bilhões é pouco diante do tamanho do gasto.", "p": ["Um.", "Dois.", "Três."]},
                   "e": {"t": "Corte atinge serviços públicos", "x": "O corte pesa nos serviços de quem mais precisa.", "p": ["Um.", "Dois.", "Três."]},
                   "c": "A direita destaca que é pouco; a esquerda, o peso nos serviços."}}
        rc, out, ops = s._patch(F, r)
        s.assertEqual(rc, 0, out)
        s.assertEqual([o["path"] for o in ops], ["direita", "esquerda", "o_que_muda", "versoes_ref"])

    def test_patch_recusa(s):
        F = {"pautas": [P("a", "politica"), P("z", "esportes")]}
        base = {"t": "Corte é pouco", "x": "O corte é pouco.", "p": ["Um.", "Dois.", "Três."]}
        casos = [({"a": {"d": dict(base, x="Faltam 50 bilhões."), "e": base, "c": "A direita x; a esquerda y."}}, "números"),
                 ({"a": {"d": dict(base, x="O ministro disse: “vamos cortar muito mais do que isso”."), "e": base, "c": "A direita x; a esquerda y."}}, "aspas"),
                 ({"a": {"d": base, "c": "A direita x; a esquerda y."}}, "duas versões"),
                 ({"a": {"d": dict(base, p=["Um."]), "e": base, "c": "A direita x; a esquerda y."}}, "3 frases"),
                 ({"a": {"sem": True}}, "sempre têm"),
                 ({"z": {"d": base, "e": base, "c": "A direita x; a esquerda y."}}, "Esportes"),
                 ({"a": {"d": base, "e": base, "c": "Os dois lados discordam."}}, "compara")]
        for r, trecho in casos:
            rc, out, ops = s._patch(F, r)
            s.assertEqual(rc, 1, out); s.assertIn(trecho, out); s.assertIsNone(ops)

    def test_patch_ajusta_so_o_que_muda(s):
        p = P("a", "politica", direita=dict(V), esquerda=dict(V), o_que_muda="A direita x; a esquerda y.")
        rc, out, ops = s._patch({"pautas": [p]}, {"a": {"d": {"x": "O corte de 10 bilhões veio tarde."}}})
        s.assertEqual(rc, 0, out)
        s.assertEqual([o["path"] for o in ops], ["direita.texto", "versoes_ref"])                # título, pontos e a esquerda ficam como estavam
        rc, out, ops = s._patch({"pautas": [p]}, {"a": {"ok": True}})
        s.assertEqual([o["path"] for o in ops], ["versoes_ref"])

    def test_lista_curta(s):
        F = {"pautas": [P("a", "politica", prioridade=50), P("b", "brasil", t="Chuva alaga ruas", prioridade=90), P("c", "economia", prioridade=80, direita=V, esquerda=V)]}
        with tempfile.TemporaryDirectory() as d:
            a = os.path.join(d, "f.json"); json.dump(F, open(a, "w"))
            rc, out = roda(VS.cmd_lista, [a])
        s.assertIn("[a] politica", out); s.assertNotIn("[b]", out); s.assertIn("1 de 2 com Direita e Esquerda", out)
        F["pautas"][0].update(direita=V, esquerda=V)
        for p in F["pautas"]:
            p["hora"] = "2026-11-20T10:00:00-03:00"
            if p["secao"] != "brasil": p.update(direita=dict(V, materia="O corte veio tarde e a conta ficou para o contribuinte."), esquerda=dict(V, materia="Quem depende do serviço público sente primeiro a tesoura.")); p["materia_ref"] = VS.assinatura(p)
        with tempfile.TemporaryDirectory() as d:
            a = os.path.join(d, "f.json"); json.dump(F, open(a, "w"))
            rc, out = roda(VS.cmd_lista, [a])
        s.assertTrue(out.startswith("NADA A FAZER"), out)


    def test_materia_completa(s):
        # 21/12: notícias de Política e Economia do alto da Capa ganham a matéria inteira de cada lado
        d = {"titulo": "Corte é pouco diante do gasto", "texto": "O corte de 10 bilhões é pouco.", "pontos": ["Um.", "Dois.", "Três."]}
        e = {"titulo": "Corte atinge serviços", "texto": "O corte de 10 bilhões pesa nos serviços.", "pontos": ["Um.", "Dois.", "Três."]}
        p = P("a", "politica", direita=dict(d), esquerda=dict(e), o_que_muda="A direita x; a esquerda y.", prioridade=90)
        p["versoes_ref"] = VS.assinatura(p)
        q = P("b", "esportes", prioridade=80)
        F = {"pautas": [p, q]}
        s.assertEqual([x["id"] for x in VS.topo_materia(F)], ["a"])
        s.assertEqual(VS.falta_materia(p), "escrever")
        with tempfile.TemporaryDirectory() as dd:
            f = os.path.join(dd, "f.json"); json.dump(F, open(f, "w"))
            rc, out = roda(VS.cmd_lista, [f])
            s.assertIn("MATÉRIA COMPLETA", out); s.assertIn("[a] politica", out); s.assertNotIn("NADA A FAZER", out)
        par = "O governo cortou 10 bilhões do Orçamento na terça (1), e a conta ainda não fecha para quem paga imposto. "
        par2 = "Os serviços públicos perdem 10 bilhões com a tesoura anunciada na terça (1), e quem depende deles sente primeiro. "
        m = "\n".join([par * 2] * 4); m2 = "\n".join([par2 * 2] * 4)
        rc, out, ops = s._patch(json.loads(json.dumps(F)), {"a": {"d": {"m": m}, "e": {"m": m}}})
        s.assertEqual(rc, 1, out); s.assertIn("quase igual", out)
        rc, out, ops = s._patch(F, {"a": {"d": {"m": m}, "e": {"m": m2}}})
        s.assertEqual(rc, 0, out)
        cam = {o["path"] for o in ops}
        s.assertTrue({"direita.materia", "esquerda.materia", "materia_ref"} <= cam, cam)
        for ruim, trecho in (({"a": {"d": {"m": m}}}, "DOIS lados"), ({"a": {"d": {"m": "Curta."}, "e": {"m": m2}}}, "caracteres"),
                             ({"a": {"d": {"m": m.replace("\n", " ")}, "e": {"m": m2}}}, "parágrafo"),
                             ({"a": {"d": {"m": m + "\nPara a direita, é pouco."}, "e": {"m": m2}}}, "sem dizer o lado"),
                             ({"a": {"d": {"m": m.replace("10 bilhões", "50 bilhões")}, "e": {"m": m2}}}, "números")):
            rc, out, ops = s._patch({"pautas": [json.loads(json.dumps(p)), q]}, ruim)
            s.assertEqual(rc, 1, out); s.assertIn(trecho, out)
        p["direita"]["materia"] = m; p["esquerda"]["materia"] = m; p["materia_ref"] = VS.assinatura(p)
        s.assertEqual(VS.falta_materia(p), "atualizar")   # os dois lados iguais: reescrever
        p["esquerda"]["materia"] = m2
        s.assertEqual(VS.falta_materia(p), "")
        p["atualizacoes"] = [{"hora": "2026-12-02T12:00:00-03:00", "texto": "Fato novo."}]
        s.assertEqual(VS.falta_materia(p), "atualizar")

if __name__ == "__main__":
    unittest.main()
