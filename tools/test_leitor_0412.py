#!/usr/bin/env python3
"""04/12: avisos do validador tirados do 1º relatório do robô Leitor (checar_leitor_0412).

  python3 tools/test_leitor_0412.py
"""
import os, sys, unittest
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
import validar as V  # noqa: E402


def roda(f):
    av = []
    velho = V.A; V.A = lambda m: av.append(m)
    try: V.checar_leitor_0412(f)
    finally: V.A = velho
    return av


def P(i, texto, prio=10, hora="2026-12-04T06:52:00-03:00", **k):
    return dict({"id": i, "secao": "economia", "prioridade": prio, "hora": hora, "neutro": {"titulo": "Título " + i, "texto": texto}}, **k)


class Leitor(unittest.TestCase):
    def test_data_do_mes_passado_pede_o_mes(s):
        f = {"atualizado_em": "2026-12-04T07:00:00-03:00", "pautas": [
            P("a", "O dólar à vista fechou em queda na quinta (26), depois da fala do ministro."),        # 26/11/2026 foi quinta: mês passado
            P("b", "O Ibovespa caiu na quinta (3) e o dólar subiu; na sexta (4) abre em alta."),            # deste mês: certo
            P("c", "A votação fica para terça (5), segundo o relator."),                                     # 5/1 é terça: mês que vem, certo
            P("d", "O texto saiu na segunda (3), disse o governo.")]}                                       # 3/12 é quinta e 3/11 é terça: não bate
        av = roda(f)
        s.assertTrue(any("[a]" in m and "26/11" in m for m in av), av)
        s.assertFalse(any("[b]" in m or "[c]" in m for m in av), av)
        s.assertTrue(any("[d]" in m and "não bate" in m for m in av), av)

    def test_parada_no_alto(s):
        f = {"atualizado_em": "2026-12-04T19:00:00-03:00", "pautas": [
            P("velha", "Texto.", prio=90, hora="2026-12-02T10:00:00-03:00"),
            P("viva", "Texto.", prio=80, hora="2026-12-02T10:00:00-03:00", atualizacoes=[{"hora": "2026-12-04T14:48:00-03:00", "texto": "Fato novo."}]),
            P("fim", "Texto.", prio=70, hora="2026-12-01T10:00:00-03:00", status="encerrada")]}
        av = [m for m in roda(f) if "parada no alto" in m]
        s.assertEqual(len(av), 1); s.assertIn("velha (57 h)", av[0]); s.assertNotIn("viva", av[0]); s.assertNotIn("fim", av[0])

    def test_curtas_repetidas(s):
        B = lambda t, sec="mundo", u="1": {"titulo": t, "texto": "x" * 100, "secao": sec, "url": "https://x/" + u}
        f = {"atualizado_em": "2026-12-04T19:00:00-03:00", "pautas": [], "breves": [
            B("Ataque russo a shopping em Kiev deixa quatro mortos", u="1"), B("Ataque russo em Kiev mata quatro em shopping", u="2"),
            B("Ataque russo a shopping em Kiev deixa quatro mortos", sec="brasil", u="3"), B("Noruega troca o presidente do Comitê do Nobel", u="4")]}
        av = [m for m in roda(f) if "duas curtas" in m]
        s.assertEqual(len(av), 1, av); s.assertIn("mundo", av[0])


if __name__ == "__main__":
    unittest.main()
