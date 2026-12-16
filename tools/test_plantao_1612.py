"""Plantão (16/12): só assunto novo, grande e recente vira alerta; radar parado não serve."""
import json, os, subprocess, sys, tempfile
from datetime import datetime, timedelta
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import plantao as P, curtas as C
AG = datetime.fromisoformat("2026-12-16T15:00:00-03:00"); os.environ["PRUMO_AGORA"] = AG.isoformat()
def hm(m): t = AG - timedelta(minutes=m); return t.strftime("%d/%m %Hh%M")
def g(ass, alt, n, mins, **k):
    d = {"assunto": ass, "n_fontes": n, "secao": "brasil", "manchetes": [{"veiculo": "g1", "titulo": ass, "url": "https://g1/" + ass[:6], "hora": hm(mins), "lide": "Lide do g1."},
                                                                          {"veiculo": "Folha", "titulo": alt, "url": "https://f/" + ass[:6], "hora": hm(mins + 5)}]}
    d.update(k); return d
N = {"gerado": (AG - timedelta(minutes=8)).isoformat(), "novos": [
    g("Avião de pequeno porte cai na zona norte de São Paulo", "Queda de avião atinge casas na zona norte paulistana", 12, 15),
    g("Senado aprova reforma administrativa em primeiro turno", "Reforma administrativa passa no plenário do Senado", 9, 200),      # velho demais
    g("Petrobras anuncia descoberta de reserva na Margem Equatorial", "Estatal confirma reserva petrolífera na Margem Equatorial", 4, 10),  # pequeno
    g("Governo publica decreto do salário mínimo de 2027", "Decreto fixa o salário mínimo do ano que vem", 10, 20)]}
F = {"pautas": [{"id": "sm", "neutro": {"titulo": "Governo publica o decreto do salário mínimo de 2027"}, "tema": "Salário mínimo"}], "breves": []}
sel, mot = P.escolhe(F, N, AG)
assert [c["assunto"][:5] for c in sel] == ["Avião"], [c["assunto"] for c in sel]          # o do salário mínimo já é notícia
velho = dict(N, gerado=(AG - timedelta(minutes=60)).isoformat())
assert P.escolhe(F, velho, AG) == ([], "radar parado")
F2 = dict(F, breves=[{"titulo": "Avião de pequeno porte cai na zona norte de SP", "alerta": True, "url": "https://x/a", "hora": AG.isoformat()}])
assert P.escolhe(F2, N, AG)[0] == []                                                       # já tem alerta
d = tempfile.mkdtemp(); jf, jn, jr, jp = (os.path.join(d, x) for x in ("f.json", "n.json", "r.json", "p.json"))
json.dump(F, open(jf, "w")); json.dump(N, open(jn, "w")); aqui = os.path.dirname(os.path.abspath(__file__))
def roda(*a): r = subprocess.run([sys.executable, os.path.join(aqui, "plantao.py"), *a], capture_output=True, text=True); return r.returncode, r.stdout
rc, out = roda("lista", jf, jn); assert "[a1]" in out and "12 veículos" in out and "Lide do g1." in out, out
for ruim in ({"t": "Avião de pequeno porte cai na zona norte de São Paulo"}, {"t": "Avião cai em São Paulo e deixa 7 mortos"}, {"t": "Avião cai hoje na zona norte de São Paulo"}):
    json.dump({"a1": ruim}, open(jr, "w")); rc, out = roda("patch", jf, jn, jr, "-o", jp); assert rc == 1, (ruim, out)
json.dump({"a1": {"t": "Avião pequeno cai sobre casas na zona norte de São Paulo"}}, open(jr, "w")); rc, out = roda("patch", jf, jn, jr, "-o", jp)
ops = json.load(open(jp))["ops"]; b = ops[0]["breve"]
assert rc == 0 and b["alerta"] is True and "texto" not in b and b["fonte"] == "g1" and b["secao"] == "brasil", (out, ops)
json.dump({"gerado": N["gerado"], "novos": []}, open(jn, "w")); rc, out = roda("lista", jf, jn); assert out.startswith("NADA A FAZER"), out
print("ok test_plantao_1612")
