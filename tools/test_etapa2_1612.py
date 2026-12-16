"""Etapa 2 (16/12): tipo interno calculado, alerta, prévia, onde_estamos, nota de 24 h e as cobranças novas."""
import copy, json, os, subprocess, sys, tempfile
from datetime import datetime, timedelta
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import aplicar as A, validar as V, curtas as C

AG = datetime.fromisoformat("2026-12-16T15:00:00-03:00")
def h(horas): return (AG - timedelta(hours=horas)).strftime("%Y-%m-%dT%H:%M:00-03:00")
def pauta(i, **k):
    p = {"id": i, "secao": "politica", "subtema": "Congresso", "tipo": "cobertura", "status": "ativa", "hora": h(1), "prioridade": 50,
         "neutro": {"titulo": "Título " + i}, "tema": i, "inicio": h(48), "atualizacoes": []}
    p.update(k); return p

# --- tipo calculado
assert A.classe_pauta(pauta("a")) == "cobertura"
assert A.classe_pauta(pauta("a", tipo="pontual")) == "noticia"
assert A.classe_pauta(pauta("a", status="ao_vivo")) == "em_andamento"
assert A.classe_pauta(pauta("a", ampla=True)) == "cobertura_ampla"
assert A.classe_pauta(pauta("a", tipo="pontual", ampla=True)) == "noticia"       # notícia de um dia nunca é ampla
assert A.classe_breve({"titulo": "x", "alerta": True}) == "alerta"
assert A.classe_breve({"titulo": "x", "alerta": True, "texto": "t"}) == "nota"
assert A.classe_breve({"titulo": "x"}) == "breve"
F = {"pautas": [pauta("a"), pauta("b", ampla=True)], "breves": [{"titulo": "n", "texto": "t"}]}
A.classes(F)
assert [p["classe"] for p in F["pautas"]] == ["cobertura", "cobertura_ampla"] and F["breves"][0]["classe"] == "nota"

# --- operações novas
fd = A.Feed({"pautas": [pauta("a")], "breves": [], "agenda": []}, AG)
fd.aplicar({"op": "breve_add", "titulo": "Avião cai em SP", "fonte": "g1", "url": "u1", "secao": "brasil", "alerta": True})
assert fd.f["breves"][0].get("alerta") is True and "texto" not in fd.f["breves"][0]
fd.aplicar({"op": "breve_add", "breve": {"titulo": "Avião cai em SP", "texto": "t" * 100, "fonte": "g1", "url": "u1", "secao": "brasil", "alerta": True}})
assert len(fd.f["breves"]) == 1 and "alerta" not in fd.f["breves"][0], fd.f["breves"]   # com texto vira nota
fd.aplicar({"op": "agenda_add", "data": "2026-12-17", "hora": "12h", "texto": "Congresso vota o Orçamento", "previa": "O que está em jogo."})
assert fd.f["agenda"][0]["previa"] == "O que está em jogo."
fd.aplicar({"op": "set", "pid": "a", "path": "onde_estamos", "value": "Em que pé está."})
assert fd.f["pautas"][0]["onde_estamos"] == {"texto": "Em que pé está.", "em": A.iso(AG)}
for ruim in ({"path": "ampla", "value": "sim"}, {"path": "onde_estamos", "value": ""}, {"path": "o_que_se_sabe", "value": "x"}, {"path": "origem", "value": "radar"}):
    try: fd.aplicar(dict(ruim, op="set", pid="a")); raise AssertionError("deveria recusar " + str(ruim))
    except A.Recusa: pass
fd.aplicar({"op": "set", "pid": "a", "path": "o_que_se_sabe", "value": ["Fato 1.", "Fato 2.", "Fato 3."]})
fd.aplicar({"op": "set", "pid": "a", "path": "origem", "value": "alerta"})

# --- cobranças novas (pendências, nunca erro)
def tipos(f, nov=None): return [p["tipo"] for p in V.pendencias_etapa2(f, AG, nov)]
base = {"pautas": [pauta(f"p{i}", prioridade=90 - i) for i in range(8)], "breves": [], "capa": {"manchete": "p0", "destaques": ["p1"]}}
assert tipos(base) == [], tipos(base)
f = copy.deepcopy(base); f["breves"] = [{"titulo": "velha", "texto": "t", "hora": h(31), "url": "u"}, {"titulo": "nova", "texto": "t", "hora": h(5), "url": "v"}]
assert tipos(f) == ["nota_vencida"]
f = copy.deepcopy(base); f["breves"] = [{"titulo": "Avião cai", "alerta": True, "hora": h(4), "url": "u"}, {"titulo": "Outro", "alerta": True, "hora": h(1), "url": "v"}]
assert tipos(f) == ["alerta_parado"]
f = copy.deepcopy(base)
for p in f["pautas"][:3]: p["hora"] = h(30)
assert tipos(f) == ["topo_parado"]
f["pautas"][0]["hora"] = h(2)
assert tipos(f) == []                                                              # 2 paradas ainda passam
f = copy.deepcopy(base); f["pautas"][5]["ampla"] = True
assert tipos(f) == ["ampla_sem_onde_estamos"]
f["pautas"][5]["onde_estamos"] = {"texto": "x", "em": h(24 * 9)}
assert tipos(f) == ["ampla_sem_onde_estamos"]
f["pautas"][5]["onde_estamos"]["em"] = h(24)
assert tipos(f) == []
cedo = datetime.fromisoformat("2026-12-16T07:00:00-03:00")
f = copy.deepcopy(base); f["pautas"][4]["inicio"] = "2026-11-20T10:00:00-03:00"
assert [p["tipo"] for p in V.pendencias_etapa2(f, cedo)] == ["ampla_decidir"] and tipos(f) == []   # só a rodada da manhã decide
f["pautas"][4]["ampla"] = False
assert [p["tipo"] for p in V.pendencias_etapa2(f, cedo)] == []
nov = {"novos": [{"assunto": "Diplomação de Deltan Dallagnol abre guerra de decisões no STF", "n_fontes": 14,
                  "manchetes": [{"hora": "16/12 10h30"}, {"hora": "16/12 11h00"}]},
                 {"assunto": "Assunto recente demais para cobrar ainda", "n_fontes": 9, "manchetes": [{"hora": "16/12 14h00"}]},
                 {"assunto": "Assunto pequeno de três veículos somente", "n_fontes": 3, "manchetes": [{"hora": "16/12 09h00"}]}]}
assert tipos(base, nov) == ["radar_ignorado"]
f = copy.deepcopy(base); f["breves"] = [{"titulo": "Fux libera diplomação de Deltan Dallagnol e abre guerra de decisões no STF", "texto": "t", "hora": h(1), "url": "u"}]
assert tipos(f, nov) == [], tipos(f, nov)                                         # entrou como nota: cumprido

# --- curtas: 24 h de vida, mínimo por rodada e alerta que vira nota
os.environ["PRUMO_AGORA"] = AG.isoformat()
TEMAS = [("Senado aprova reforma administrativa", "Reforma administrativa passa no plenário do Senado"),
         ("Petrobras anuncia descoberta de reserva", "Estatal confirma descoberta de reserva petrolífera na Margem Equatorial"),
         ("Enchente deixa cidades isoladas em Santa Catarina", "Chuva forte isola municípios catarinenses e fecha rodovias")]
N = {"novos": [{"assunto": a, "n_fontes": 3, "secao": "brasil",
                "manchetes": [{"veiculo": "g1", "titulo": a, "url": f"https://g1/{i}"}, {"veiculo": "Folha", "titulo": b, "url": f"https://f/{i}"}]}
               for i, (a, b) in enumerate(TEMAS)]}
F = {"pautas": [], "breves": [{"titulo": "Nota antiga de ontem cedo", "texto": "t" * 100, "hora": h(25), "url": "https://x/1", "secao": "brasil"},
                             {"titulo": "Nota de hoje ainda vale", "texto": "t" * 100, "hora": h(3), "url": "https://x/2", "secao": "brasil"}]}
assert [b["url"] for b in C.vencidas(F)] == ["https://x/1"]
d = tempfile.mkdtemp(); jf, jn, jr, jp = (os.path.join(d, x) for x in ("f.json", "n.json", "r.json", "p.json"))
json.dump(F, open(jf, "w")); json.dump(N, open(jn, "w")); json.dump({}, open(jr, "w"))
aqui = os.path.dirname(os.path.abspath(__file__))
out = subprocess.run([sys.executable, os.path.join(aqui, "curtas.py"), "lista", jf, jn], capture_output=True, text=True).stdout
assert "SAEM 1 curtas com mais de 24 h" in out and "MÍNIMO DESTA RODADA: 3 notas novas" in out, out
out = subprocess.run([sys.executable, os.path.join(aqui, "curtas.py"), "patch", jf, jn, jr, "-o", jp], capture_output=True, text=True).stdout
ops = json.load(open(jp))["ops"]
assert ops == [{"op": "breve_remove", "url": "https://x/1"}], ops
assert "o mínimo desta rodada era 3" in out, out
# alerta não tira o assunto da fila, e sai quando a nota entra
F2 = {"pautas": [], "breves": [{"titulo": "Senado aprova a reforma administrativa", "alerta": True, "hora": h(1), "url": "https://al/1", "secao": "brasil"}]}
N2 = copy.deepcopy(N); N2["novos"][0]["ja_e_breve"] = True
assert len(C.candidatos(F2, N2)) == 3
json.dump(F2, open(jf, "w")); json.dump(N2, open(jn, "w"))
json.dump({"c3": {"t": "Reforma administrativa é aprovada pelos senadores", "x": "O plenário do Senado aprovou a reforma administrativa, segundo os veículos. O texto segue agora para a próxima etapa de tramitação.", "s": "politica"}}, open(jr, "w"))
r = subprocess.run([sys.executable, os.path.join(aqui, "curtas.py"), "patch", jf, jn, jr, "-o", jp], capture_output=True, text=True)
ops = json.load(open(jp))["ops"]
assert {"op": "breve_remove", "url": "https://al/1"} in ops and any(o["op"] == "breve_add" for o in ops), (ops, r.stdout)
print("ok test_etapa2_1612")
