"""Placar das metas (16/12): contas feitas sobre dois retratos do feed, sem git."""
import collections, datetime, sys, os
sys.path.insert(0, os.path.dirname(__file__))
import placar as P

def feed(pautas, breves, manchete):
    return {"pautas": pautas, "breves": breves, "capa": {"manchete": manchete, "destaques": []}}

def pa(i, h, t="T", pri=50, at=0):
    return {"id": i, "hora": h, "prioridade": pri, "neutro": {"titulo": t}, "atualizacoes": [{}] * at}

a = P.retrato(feed([pa("x", "2026-12-16T06:00:00-03:00"), pa("y", "2026-12-14T06:00:00-03:00", pri=90)],
                   [{"titulo": "c1", "url": "u1", "texto": "t"}, {"titulo": "só título", "url": "u9"}], "x"))
b = P.retrato(feed([pa("x", "2026-12-16T09:00:00-03:00", "T2"), pa("y", "2026-12-14T06:00:00-03:00", pri=90), pa("z", "2026-12-16T09:00:00-03:00")],
                   [{"titulo": "c1", "url": "u1", "texto": "t"}, {"titulo": "c2", "url": "u2", "texto": "t"}, {"titulo": "c3", "url": "u3"}], "x"))
c = collections.Counter(); P.compara(a, b, c)
assert c["noticias_novas"] == 1, c
assert c["notas_novas"] == 1, c            # breve sem texto não conta como nota
assert c["com_fato_novo"] == 1, c          # x ganhou hora nova; y ficou igual
assert c["manchete_assunto"] == 0 and c["manchete_titulo"] == 1, c
d = P.retrato(feed(list(b["P"].values()), [], "z"))
c = collections.Counter(); P.compara(b, d, c)
assert c["manchete_assunto"] == 1 and c["manchete_titulo"] == 0, c
q = datetime.datetime.fromisoformat("2026-12-16T07:00:00-03:00")
assert a["ordem"] == ["x", "y"], a["ordem"]   # manchete primeiro, depois prioridade
assert P.capa_fresca(a, q) == (1, 2)          # y está parada há 2 dias
print("ok test_placar_1612")
