#!/usr/bin/env python3
"""03/12: tools/curtas.py — lista dos assuntos novos e conferência das curtas escritas pela tarefa.

  python3 tools/test_curtas_0312.py
"""
import contextlib, io, json, os, subprocess, sys, tempfile, unittest

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import curtas as C  # noqa: E402


def G(ass, n, sec, *ms):
    return {"assunto": ass, "n_fontes": n, "secao": sec, "manchetes": [{"veiculo": v, "titulo": t, "url": f"https://x/{abs(hash((v, t)))}"} for v, t in ms]}


FEED = {"pautas": [{"id": "pib", "tema": "PIB do 3º trimestre", "neutro": {"titulo": "PIB cai 0,4% com juros altos e projeções são revistas"}}],
        "breves": [{"titulo": "Mutirão gratuito identifica câncer de pele no sábado", "fonte": "g1", "url": "https://x/b", "secao": "brasil", "hora": "x"}]}
NOV = {"novos": [
    G("Mendonça prorroga por 60 dias inquéritos sobre Lulinha", 4, "politica", ("g1", "Mendonça prorroga inquéritos sobre Lulinha por 60 dias"), ("Folha", "Mendonça mantém caso Lulinha no STF e dá mais 60 dias à PF")),
    G("Meta limitará alcance de conteúdo feito por IA", 2, None, ("Poder360", "Meta limitará alcance de conteúdo feito por IA sem identificação"), ("g1", "Meta restringe recomendações de conteúdo gerado por IA")),
    G("PIB cai 0,4% e projeções de crescimento são revistas", 5, "economia", ("g1", "PIB cai 0,4% no trimestre"), ("Valor", "Projeções para o PIB são revistas")),   # já é notícia
    G("Mutirão gratuito vai identificar câncer de pele neste sábado", 3, None, ("g1", "Mutirão de câncer de pele"), ("CartaCapital", "Mutirão gratuito câncer de pele sábado")),  # já é breve
    G("Resultado da Mega-Sena de hoje", 6, None, ("g1", "Mega-Sena: veja o resultado"), ("UOL", "Mega-Sena acumula")),                         # lixo
    G("Só um veículo deu", 1, "mundo", ("g1", "Só um veículo deu")),
]}


def roda(fn, args):
    out = io.StringIO()
    with contextlib.redirect_stdout(out): rc = fn(args)
    return rc, out.getvalue()


class Curtas(unittest.TestCase):
    def setUp(s):
        s.d = tempfile.mkdtemp(); s.f = os.path.join(s.d, "f.json"); s.n = os.path.join(s.d, "n.json"); s.r = os.path.join(s.d, "r.json"); s.p = os.path.join(s.d, "p.json")
        json.dump(FEED, open(s.f, "w")); json.dump(NOV, open(s.n, "w"))

    def test_candidatos(s):
        c = C.candidatos(FEED, NOV)
        s.assertEqual([x["assunto"][:8] for x in c], ["Mendonça", "Meta lim"])           # fora: já é notícia, já é breve, lixo, 1 veículo
        s.assertEqual([x["secao"] for x in c], ["politica", "demais"])                    # sem seção vira "demais"

    def test_lista(s):
        rc, out = roda(C.cmd_lista, [s.f, s.n])
        s.assertIn("[c1] seção sugerida: politica · 4 veículos", out); s.assertIn("[c2] seção sugerida: demais", out); s.assertIn("Folha:", out)
        json.dump({"novos": []}, open(s.n, "w")); rc, out = roda(C.cmd_lista, [s.f, s.n]); s.assertTrue(out.startswith("NADA A FAZER"))

    def _patch(s, resp):
        json.dump(resp, open(s.r, "w"))
        if os.path.exists(s.p): os.remove(s.p)
        rc, out = roda(C.cmd_patch, [s.f, s.n, s.r, "-o", s.p])
        return rc, out, (json.load(open(s.p))["ops"] if os.path.exists(s.p) else None)

    def test_patch_bom(s):
        X = "O ministro André Mendonça deu mais 60 dias para a PF concluir dois inquéritos sobre Lulinha. Os casos continuam no STF."
        rc, out, ops = s._patch({"c1": {"t": "Mendonça dá mais 60 dias à PF nos inquéritos sobre Lulinha", "x": X}, "c2": {"fora": True}})
        s.assertEqual(rc, 0, out); s.assertEqual(len(ops), 1); b = ops[0]["breve"]
        s.assertEqual((ops[0]["op"], b["secao"], b["fonte"], b["veiculos"], b["texto"]), ("breve_add", "politica", "g1", 4, X))

    def test_patch_recusa(s):
        X = "O ministro André Mendonça deu mais 60 dias para a PF concluir dois inquéritos sobre Lulinha. Os casos continuam no STF."
        for resp, trecho in [({"c1": {"t": "Mendonça dá 90 dias à PF", "x": X}}, "números"),
                             ({"c1": {"t": "Mendonça prorroga inquéritos sobre Lulinha por 60 dias", "x": X}}, "cópia"),
                             ({"c1": {"t": "Mendonça prorroga hoje inquéritos de Lulinha", "x": X}}, "dia relativo"),
                             ({"c1": {"t": "Mendonça dá mais 60 dias à PF", "x": "Curto."}}, "2 ou 3 frases"),
                             ({"c1": {"t": "Mendonça dá mais 60 dias à PF", "x": X, "s": "saude"}}, "não existe"),
                             ({"c9": {"t": "x", "x": X}}, "não está na lista")]:
            rc, out, ops = s._patch(resp); s.assertEqual(rc, 1, out); s.assertIn(trecho, out); s.assertIsNone(ops)

    def test_curta_que_virou_noticia_sai(s):
        F = dict(FEED, breves=FEED["breves"] + [{"titulo": "PIB cai 0,4% e projeções são revistas para baixo", "texto": "x" * 100, "fonte": "g1", "url": "https://x/pib", "secao": "economia"}])
        s.assertEqual([b["url"] for b in C.viraram(F)], ["https://x/pib"])
        json.dump(F, open(s.f, "w")); rc, out, ops = s._patch({})
        s.assertEqual(rc, 0, out); s.assertEqual(ops, [{"op": "breve_remove", "url": "https://x/pib"}])
        s.assertEqual(C.viraram(FEED), [])   # breve sem texto (a antiga) não entra nisso

    def test_meta_limita(s):
        F = dict(FEED, breves=[{"titulo": f"Curta {i} sobre assunto diferente número {i}", "texto": "x" * 100, "fonte": "g1", "url": f"https://x/{i}", "secao": "brasil"} for i in range(C.META)])
        sel, tot, vaga = C.escolhe(F, NOV); s.assertEqual((len(sel), vaga), (0, 0)); s.assertEqual(tot, 3)   # sem a breve do mutirão no ar, ele volta a ser candidato

    def test_validador_aceita_curta_e_demais(s):
        base = os.path.join(AQUI, "..", "fonte", "app", "feed.json")
        if not os.path.exists(base): s.skipTest("sem feed de teste")
        F = json.load(open(base, encoding="utf-8"))
        F["breves"] = (F.get("breves") or []) + [{"titulo": "Meta vai limitar alcance de conteúdo de IA sem identificação", "texto": "A Meta anunciou que conteúdo realista gerado por IA sem identificação terá menos alcance nas recomendações das suas redes.", "fonte": "g1", "url": "https://g1.globo.com/tecnologia/noticia/meta-ia.ghtml", "secao": "demais", "hora": F["atualizado_em"], "veiculos": 2}]
        json.dump(F, open(s.f, "w"), ensure_ascii=False)
        out = subprocess.run([sys.executable, "-I", os.path.join(AQUI, "validar.py"), s.f], capture_output=True, text=True).stdout
        s.assertFalse([l for l in out.splitlines() if l.startswith("ERRO") and ("secao inválida" in l or "curta" in l or "demais" in l)], out[:600])
        F["breves"][-1].pop("texto"); json.dump(F, open(s.f, "w"), ensure_ascii=False)
        out = subprocess.run([sys.executable, "-I", os.path.join(AQUI, "validar.py"), s.f], capture_output=True, text=True).stdout
        s.assertTrue(any("demais" in l and l.startswith("ERRO") for l in out.splitlines()))


if __name__ == "__main__":
    unittest.main()
