#!/usr/bin/env python3
"""02/12: avisos das principais do dia (formato curto, sem versão, versão velha depois de fato novo, números sem visual). Nunca erro."""
import copy, json, os, subprocess, sys, tempfile, unittest
AQUI = os.path.dirname(os.path.abspath(__file__))
FEED = os.path.join(AQUI, "..", "fonte", "edicao-teste", "feed.json")
LADO = {"titulo": "Título de um lado", "texto": "Texto de um lado.", "pontos": ["Um.", "Dois.", "Três."]}

class T(unittest.TestCase):
    def setUp(s):
        s.base = json.load(open(FEED, encoding="utf-8")); s.d = tempfile.mkdtemp()
        s.pol = sorted((p for p in s.base["pautas"] if p["secao"] in ("politica", "economia")), key=lambda p: -(p.get("prioridade") or 0))[:8]
    def roda(s, novo, ant=None):
        json.dump(novo, open(os.path.join(s.d, "novo.json"), "w", encoding="utf-8"), ensure_ascii=False)
        args = [sys.executable, "-I", os.path.join(AQUI, "validar.py"), "novo.json"]
        if ant is not None:
            json.dump(ant, open(os.path.join(s.d, "anterior.json"), "w", encoding="utf-8"), ensure_ascii=False); args += ["--prev", "anterior.json"]
        out = subprocess.run(args, cwd=s.d, capture_output=True, text=True).stdout.splitlines()
        L = [l for l in out if "PRINCIPAIS DO DIA" in l]
        return [l for l in L if l.startswith("ERRO")], [l for l in L if l.startswith("AVISO")]
    def pauta(s, f, pid): return next(p for p in f["pautas"] if p["id"] == pid)
    def test_curta_e_sem_versao_so_avisam(s):
        n = copy.deepcopy(s.base); a, b = s.pol[0]["id"], s.pol[1]["id"]
        s.pauta(n, a)["tipo"] = "pontual"; x = s.pauta(n, b); x["tipo"] = "cobertura"; x["direita"] = x["esquerda"] = None; x.pop("sem_versoes", None)
        e, av = s.roda(n, s.base); s.assertEqual(e, [])
        s.assertTrue(any("formato curto" in l and a in l for l in av)); s.assertTrue(any("sem versão" in l and b in l for l in av))
    def test_carrossel_novo_na_cobertura_com_fato_novo(s):
        # 02/12 (Pedro): cobertura que ganha fato novo sem reescrever os pontos sai com o carrossel velho no Feed
        ant = copy.deepcopy(s.base); pid = s.pol[0]["id"]; q = s.pauta(ant, pid); q["tipo"] = "cobertura"
        n = copy.deepcopy(ant); p = s.pauta(n, pid); p["atualizacoes"] = list(p.get("atualizacoes") or []) + [{"hora": "2026-11-26T12:00:00-03:00", "texto": "Fato novo de teste."}]
        json.dump(n, open(os.path.join(s.d, "novo.json"), "w", encoding="utf-8"), ensure_ascii=False); json.dump(ant, open(os.path.join(s.d, "anterior.json"), "w", encoding="utf-8"), ensure_ascii=False)
        roda = lambda: [l for l in subprocess.run([sys.executable, "-I", os.path.join(AQUI, "validar.py"), "novo.json", "--prev", "anterior.json"], cwd=s.d, capture_output=True, text=True).stdout.splitlines() if "CARROSSEL NOVO" in l]
        L = roda(); s.assertTrue(any(l.startswith("AVISO") and pid in l for l in L), L); s.assertFalse(any(l.startswith("ERRO") for l in L))
        p["neutro"]["pontos"] = ["Ponto novo com o fato.", "Dois.", "Três."]; json.dump(n, open(os.path.join(s.d, "novo.json"), "w", encoding="utf-8"), ensure_ascii=False)
        s.assertEqual(roda(), [])
        p["neutro"]["pontos"] = q["neutro"].get("pontos"); p["tipo"] = "pontual"; q["tipo"] = "pontual"   # pontual não precisa
        json.dump(n, open(os.path.join(s.d, "novo.json"), "w", encoding="utf-8"), ensure_ascii=False); json.dump(ant, open(os.path.join(s.d, "anterior.json"), "w", encoding="utf-8"), ensure_ascii=False)
        s.assertEqual(roda(), [])
    def test_versao_velha_depois_de_fato_novo(s):
        ant = copy.deepcopy(s.base); pid = s.pol[0]["id"]; q = s.pauta(ant, pid); q["tipo"] = "cobertura"; q["direita"] = dict(LADO); q["esquerda"] = dict(LADO)
        n = copy.deepcopy(ant); p = s.pauta(n, pid); p["atualizacoes"] = list(p.get("atualizacoes") or []) + [{"hora": "2026-11-26T12:00:00-03:00", "texto": "Fato novo de teste."}]; p["neutro"]["texto"] = p["neutro"]["texto"] + " Fato novo de teste."
        e, av = s.roda(n, ant); s.assertEqual(e, []); s.assertTrue(any("ficaram as de antes" in l and pid in l for l in av))
        p["direita"] = dict(LADO, texto="Texto revisto com o fato novo.")
        e, av = s.roda(n, ant); s.assertFalse(any("ficaram as de antes" in l for l in av))
    def test_numeros_sem_visual(s):
        n = copy.deepcopy(s.base); p = s.pauta(n, s.pol[0]["id"]); p["tipo"] = "cobertura"; p["prioridade"] = 80; p["visuais"] = []
        p["neutro"]["texto"] = "A arrecadação foi de R$ 294 bilhões, alta de 3,2% no ano; o déficit ficou em R$ 12 bilhões e a meta é 0,25% do PIB."
        e, av = s.roda(n); s.assertEqual(e, []); s.assertTrue(any("nenhum visual" in l for l in av))

if __name__ == "__main__":
    unittest.main()
