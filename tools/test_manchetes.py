#!/usr/bin/env python3
"""Testes offline da regra do "acionar" e dos "novos relatos" do tools/manchetes.py:
  python3 -I tools/test_manchetes.py
Manchetes fictícias (só título/veículo/hora), sem rede. Feed: tools/fixtures/feed_mini.json (recorte do feed de 03/11).
"""
import copy, importlib.util, json, os, sys
from datetime import datetime, timedelta

AQUI = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("manchetes", os.path.join(AQUI, "manchetes.py"))
M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
FEED = json.load(open(os.path.join(AQUI, "fixtures", "feed_mini.json"), encoding="utf-8"))  # atualizado_em 03/11 10h50
AGORA = datetime.fromisoformat("2026-11-03T12:40-03:00")


def mk(titulo, fonte, hhmm, secao=None):
    h = datetime.fromisoformat(f"2026-11-03T{hhmm}:00-03:00")
    return {"titulo": titulo, "url": f"https://x.example/{fonte}/{abs(hash(titulo))}", "hora": h, "fonte": fonte,
            "veiculo": fonte, "secao": secao, "tk": M.tokens(titulo), "img": "", "cred": ""}


def rodar(itens, feed=FEED, agora=AGORA, **kw):
    return M.analisar([dict(x) for x in itens], feed, agora, **kw)


POL = [mk("Haddad deixa o Ministério da Fazenda e Lula anuncia Durigan interino", "p360", "11:30"),
       mk("Lula anuncia Durigan como ministro interino da Fazenda após saída de Haddad", "cnn", "11:45"),
       mk("Saída de Haddad: Durigan assume Fazenda interinamente, anuncia Lula", "met", "12:05", "politica")]


def t_fila_curtas_pega_as_horas_anteriores_a_ultima_publicacao():
    # 03/12: manchetes de ANTES do atualizado_em do feed (10h50) não entram em "novos", mas entram na fila das curtas
    velhas = [mk("Endrick pede para deixar o Real Madrid e quer jogar no Milan", "ge", "09:10", "esportes"),
              mk("Endrick pede para sair do Real Madrid e prioriza o Milan", "glo", "09:30"),
              mk("Assunto que só um veículo deu de manhã cedo", "cnn", "09:00")]
    out = rodar(velhas + POL)
    assert not any("Endrick" in n["assunto"] for n in out["novos"]), "novos continua só com o que saiu depois da publicação"
    f = out["_fila_curtas"]
    e = [g for g in f if "Endrick" in g["assunto"]]
    assert len(e) == 1 and e[0]["n_fontes"] == 2 and len(e[0]["manchetes"]) == 2, f
    assert any("Haddad" in g["assunto"] or "Durigan" in g["assunto"] for g in f) and not any("só um veículo" in g["assunto"] for g in f)
    assert f[0]["n_fontes"] >= f[-1]["n_fontes"]


def t_compat():
    out = rodar(POL)
    for k in ("gerado", "desde", "feed_atualizado_em", "resumo", "acionar", "novos", "em_pautas", "fotos_livres"):
        assert k in out, k
    for k in ("manchetes", "assuntos_novos_relevantes", "assuntos_novos", "pautas_com_novidade", "pautas_com_novidade_3_fontes"):
        assert k in out["resumo"], k
    n = out["novos"][0]
    for k in ("assunto", "secao", "n_fontes", "fontes", "ja_e_breve", "relevante", "manchetes"):
        assert k in n, k


def t_politica_3_em_90min_aciona():
    out = rodar(POL)
    assert out["acionar"] is True and out["acionar_itens"][0]["tipo"] == "novo"
    assert "3 veículos em 90 min" in out["acionar_motivo"]


def t_espalhado_nao_aciona():
    def em(*hs): return [dict(x, hora=datetime.fromisoformat(f"2026-11-03T{h}:00-03:00")) for x, h in zip(POL, hs)]
    out = rodar(em("10:45", "11:30", "12:30"))  # 3 veículos, mas nunca 3 dentro de 90 min
    assert out["acionar"] is False, out["acionar_motivo"]
    assert out["novos"][0]["relevante"] is True and out["novos"][0]["n_fontes_90min"] == 2  # campo antigo igual
    assert rodar(em("11:00", "11:30", "12:20"))["acionar"] is True  # 80 min


def t_esporte_precisa_de_6():
    base = "Jesús de Miguel, atacante do Tenerife, morre após choque com goleiro"
    its = [mk(base + s, f, "12:%02d" % (5 + i), "esportes") for i, (f, s) in enumerate(
        [("ge", ""), ("folha", " na Espanha"), ("cnn", " em jogo"), ("bbc", " na Espanha"), ("p360", "")])]
    assert rodar(its)["acionar"] is False
    its.append(mk(base + " aos 24 anos", "im", "12:20", "esportes"))
    assert rodar(its)["acionar"] is True


def t_lixo_nunca():
    its = [mk("Horóscopo do dia: veja a previsão para o seu signo nesta terça", f, "12:%02d" % (10 + i)) for i, f in
           enumerate(["p360", "cnn", "met", "g1", "folha"])]
    out = rodar(its)
    assert out["acionar"] is False and out["novos"][0].get("lixo") and out["novos"][0]["relevante"] is False
    its = [mk("VÍDEOS: Bom Dia DF de terça-feira, 3 de novembro de 2026", "g1", "11:00"),
           mk("Durigan prevê alíquota menor para imposto do pecado", "folha", "11:10", "economia")]
    out = rodar(its)
    assert "pec-seguranca-ccj" not in out["novos_relatos"]  # data no título não liga mais manchete a pauta


def t_novos_relatos_e_pauta_principal_parada():
    its = [mk("Senado começa a votar a PEC da Segurança Pública no plenário", "agsenado", "11:20", "politica"),
           mk("PEC da Segurança: Senado abre sessão e governo busca acordo", "p360", "12:10")]
    out = rodar(its)
    r = out["novos_relatos"]["pec-seguranca-ccj"]
    assert r["n"] == 2 and r["n_fontes"] == 2 and r["principal"] is True and r["ultima"] == "03/11 12h10"
    assert r["horas_sem_atualizar"] == 5.8 and r["pauta_atualizada_em"].startswith("2026-11-03T06:52")
    it = out["acionar_itens"][0]
    assert out["acionar"] and it["tipo"] == "pauta" and it["pid"] == "pec-seguranca-ccj"
    assert "sem atualização há 5.8 h" in it["motivo"]
    # pauta atualizada há pouco: 2 veículos não bastam
    feed = copy.deepcopy(FEED)
    next(p for p in feed["pautas"] if p["id"] == "pec-seguranca-ccj")["atualizacoes"].append(
        {"hora": "2026-11-03T11:30:00-03:00", "texto": "x"})
    out = rodar(its, feed)
    assert out["novos_relatos"]["pec-seguranca-ccj"]["n"] == 1 and out["acionar"] is False


def t_ja_visto_por_rodada_nao_repete():
    out1 = rodar(POL, agora=datetime.fromisoformat("2026-11-03T12:41-03:00"))
    assert out1["acionar"]
    rodadas = {"dia": "2026-11-03", "itens": {"12h48": {"tipo": "rapida", "status": "sem_mudancas"}}}
    agora2 = datetime.fromisoformat("2026-11-03T13:40-03:00")
    out2 = rodar(POL, agora=agora2, anterior=out1, rodadas=rodadas)
    assert out2["acionar"] is False and out2["resumo"]["ja_avaliados"] == 1, out2["acionar_motivo"]
    assert out2["avaliados"] and "já vistos" in out2["acionar_motivo"]
    # sem rodada no meio (a das 12h48 não rodou): continua acionando
    out2b = rodar(POL, agora=agora2, anterior=out1, rodadas={"dia": "2026-11-03", "itens": {}})
    assert out2b["acionar"] is True
    # o assunto cresceu 2 veículos: aciona de novo
    mais = POL + [mk("Durigan assume a Fazenda no lugar de Haddad", "ab", "13:10"),
                  mk("Haddad sai da Fazenda; Durigan fica interino, diz Lula", "folha", "13:20", "politica")]
    out3 = rodar(mais, agora=agora2, anterior=out1, rodadas=rodadas)
    assert out3["acionar"] is True
    # a memória passa adiante para a hora seguinte
    out4 = rodar(POL, agora=datetime.fromisoformat("2026-11-03T14:40-03:00"), anterior=out2, rodadas=rodadas)
    assert out4["acionar"] is False


def t_pauta_atualizada_depois_de_vista_aciona_de_novo():
    """Caso real de 03/11: a PEC foi vista com 5 veículos (13h26), a rodada das 14h48 atualizou a pauta e às 16h28
    vieram 3 veículos novos; a memória (5 + 2) não pode barrar relatos posteriores à atualização."""
    vista = {"gerado": "2026-11-03T13:26-03:00", "avaliados": [
        {"tipo": "pauta", "pid": "pec-seguranca-ccj", "n_fontes": 5, "em": "2026-11-03T13:26-03:00"}]}
    rodadas = {"dia": "2026-11-03", "itens": {"14h48": {"tipo": "rapida", "status": "ok"}}}
    novos = [mk("Marinho apoia PEC da Segurança, mas insiste em reduzir a maioridade", "p360", "15:40"),
             mk("PEC da Segurança: Marinho insiste na maioridade penal no Senado", "cnn", "15:55"),
             mk("Senado: Marinho apoia a PEC da Segurança com emenda da maioridade", "agsenado", "16:10", "politica")]
    agora = datetime.fromisoformat("2026-11-03T16:28-03:00")
    out = rodar(novos, agora=agora, anterior=vista, rodadas=rodadas)  # pauta ainda parada desde 06:52: memória vale
    assert out["acionar"] is False, out["acionar_motivo"]
    feed = copy.deepcopy(FEED)
    next(p for p in feed["pautas"] if p["id"] == "pec-seguranca-ccj")["atualizacoes"].append(
        {"hora": "2026-11-03T14:48:00-03:00", "texto": "x"})
    out = rodar(novos, feed, agora=agora, anterior=vista, rodadas=rodadas)
    assert out["acionar"] is True and out["acionar_itens"][0]["pid"] == "pec-seguranca-ccj", out["acionar_motivo"]


def t_dado_oficial_aciona():
    of = {"eventos": [{"id": "copom-2026-11-03", "fonte": "Banco Central", "tipo": "selic", "acionar": True,
                       "ja_no_feed": False, "pid": "copom-novembro-selic", "primeiro_visto": "2026-11-03T12:25-03:00",
                       "fato": "O Copom manteve a Selic em 13,75% ao ano."},
                      {"id": "velho", "acionar": True, "primeiro_visto": "2026-11-02T12:25-03:00", "fato": "x"},
                      {"id": "ja", "acionar": True, "ja_no_feed": True, "primeiro_visto": "2026-11-03T12:25-03:00", "fato": "y"}]}
    out = rodar([], oficiais=of)
    assert out["acionar"] and [i["id"] for i in out["acionar_itens"]] == ["copom-2026-11-03"]
    assert out["acionar_motivo"].startswith("dado oficial (Banco Central): O Copom manteve")


def t_nada():
    out = rodar([])
    assert out["acionar"] is False and out["acionar_motivo"].startswith("nada novo")


def t_fontes_20_11():
    # feed com prefixo sem declarar (Revista Oeste usa "media:" sem xmlns:media) passa a ser lido
    x = (b'<?xml version="1.0"?><rss version="2.0"><channel><item><title>Fato</title><link>https://x.example/1</link>'
         b'<pubDate>Fri, 20 Nov 2026 19:02:31 -0000</pubDate><media:content url="https://x.example/a.jpg" medium="image"/></item></channel></rss>')
    import xml.etree.ElementTree as ET
    raiz = ET.fromstring(M.declarar_prefixos(x))
    assert raiz.find(".//item/title").text == "Fato"
    # hora: "-0000" é UTC; ISO sem fuso (Exame) é hora de Brasília
    assert M.quando("Fri, 20 Nov 2026 19:02:31 -0000").strftime("%H:%M") == "16:02"
    assert M.quando("2026-11-20T16:11:48").strftime("%H:%M") == "16:11"
    # cada veículo conta uma vez, mesmo com vários feeds (Estadão, Gazeta do Povo)
    chaves = [c for c, *_ in M.FONTES]
    assert chaves.count("estadao") == 4 and len(set(chaves)) >= 23
    # palpite de seção: assunto de outra área não vira Economia só porque veio do InfoMoney
    its = [mk("Fuvest antecipa divulgação de convocados para 2ª fase do vestibular", "im", "12:00", "economia"),
           mk("Fuvest divulga convocados para segunda fase e locais de prova", "cnn", "12:10")]
    assert M.secao_de(its) == "educacao"


def t_breves_sugeridas():
    its = [mk("Fuvest antecipa divulgação de convocados para 2ª fase do vestibular", "im", "12:00"),
           mk("Fuvest divulga convocados para segunda fase e locais de prova do vestibular", "cnn", "12:10"),
           mk("Horóscopo do dia: veja a previsão para o seu signo", "met", "12:00"),
           mk("Horóscopo: previsão do seu signo para hoje", "cnn", "12:05"),
           mk("Fato isolado que só um veículo deu sobre ponte no interior", "p360", "12:00")]
    out = rodar(its)
    ass = [b["assunto"] for b in out["breves_sugeridas"]]
    assert len(ass) == 1 and "Fuvest" in ass[0], ass
    assert out["breves_no_feed"] == len(FEED.get("breves") or []) and "breves_faltam" in out


def t_acionar_leva_manchetes():
    out = {"novos": [{"assunto": "Fato X", "manchetes": [
               {"veiculo": "A", "titulo": "Fato X 1", "url": "https://a.example/1", "hora": "x"},
               {"veiculo": "A", "titulo": "Fato X 1b", "url": "https://a.example/1b", "hora": "x"},
               {"veiculo": "B", "titulo": "Fato X 2", "url": "https://b.example/2", "hora": "x"}]}],
           "acionar_itens": [{"tipo": "novo", "titulo": "Fato X"}]}
    ant = {"acionar_itens": [{"manchetes": [{"url": "https://b.example/2", "lide": "Resumo do B"}]}]}
    M.anexar_manchetes(out, ant, buscar=False)
    ms = out["acionar_itens"][0]["manchetes"]
    assert [m["veiculo"] for m in ms] == ["A", "B"], ms        # um por veículo
    assert ms[1]["lide"] == "Resumo do B" and "lide" not in ms[0]  # resumo reaproveitado do arquivo anterior


def t_acabou_editoria_pelo_assunto():
    # causa acabou-de-sair-editoria (20/11 noite): casos em tools/test_acabou_editoria_2011.py (roda também no push)
    import subprocess
    r = subprocess.run([sys.executable, "-I", os.path.join(AQUI, "test_acabou_editoria_2011.py")], capture_output=True, text=True)
    assert r.returncode == 0, r.stdout + r.stderr


def t_lixo_pagina_de_jogo_2211():
    # corretor 22/11 noite: a faixa AGORA abria com títulos de página de jogo, serviço e loteria
    for t in ["Palmeiras x Flamengo - Campeonato Brasileiro 2026", "Chapecoense x Cruzeiro - Campeonato Brasileiro 2026",
              "Bragantino x Vasco: onde assistir", "Central x Íbis: onde assistir, horário e prováveis escalações",
              "Mega-Sena 3089 pode pagar R$ 45 milhões neste domingo; g1 transmite", "Horóscopo do dia: previsão para os 12 signos"]:
        assert M.lixo(t), t
    for t in ["Flamengo vence o Palmeiras e é campeão brasileiro", "Lula x Tarcísio: pesquisa mostra empate técnico em SP"]:
        assert not M.lixo(t), t


def t_janela_nao_zera_com_virada_versoes_ou_plantao():
    """18/12: a Virada (6h15), a Versões e curtas e o Plantão publicam o feed sem escrever notícia; a rodada da manhã
    tem de ver o que saiu de madrugada, e a rápida, o que saiu desde a rodada anterior."""
    agora = datetime.fromisoformat("2026-11-04T06:50-03:00")
    def it(v, t, h): return dict(mk(t, v, "00:00", "mundo"), hora=datetime.fromisoformat(h))
    madrugada = [it(v, "Presidente dos Estados Unidos veta lei de transparência dos arquivos do caso", "2026-11-04T03:%02d-03:00" % (10 + i)) for i, v in enumerate(["g1", "folha", "cnn", "p360"])]
    feed = copy.deepcopy(FEED); feed["atualizado_em"] = "2026-11-04T06:15:00-03:00"          # a Virada acabou de publicar
    vir = {"dia": "2026-11-04", "itens": {"00h10": {"tipo": "virada", "status": "ok", "publicou": True}, "06h15": {"tipo": "virada", "status": "ok", "publicou": True}}}
    out = M.analisar([dict(x) for x in madrugada], feed, agora, rodadas=vir)
    assert sum(1 for g in out["novos"] if g["relevante"]) == 1, [g["assunto"] for g in out["novos"]]
    assert M.ref_rodada(vir, agora) is False and M.ref_rodada({}, agora) is None
    # sem rodadas.json (como era): a janela começa na publicação do feed e a madrugada some
    assert M.analisar([dict(x) for x in madrugada], feed, agora)["novos"] == []
    # depois que a rodada da manhã publica, a janela começa nela; rápida "sem mudanças" não conta
    dep = {"dia": "2026-11-04", "itens": dict(vir["itens"], **{"06h52": {"tipo": "completa", "status": "ok", "publicou": True}, "08h48": {"tipo": "rapida", "status": "sem_mudancas", "publicou": False}})}
    ag2 = datetime.fromisoformat("2026-11-04T10:40-03:00")
    assert M.ref_rodada(dep, ag2) == datetime.fromisoformat("2026-11-04T06:52-03:00")
    feed2 = copy.deepcopy(feed); feed2["atualizado_em"] = "2026-11-04T10:27:00-03:00"       # o Plantão publicou um alerta às 10h27
    manha = [it(v, "Senado aprova regulação das grandes plataformas digitais em votação", "2026-11-04T09:%02d-03:00" % (30 + i)) for i, v in enumerate(["g1", "folha", "cnn"])]
    out2 = M.analisar([dict(x) for x in madrugada + manha], feed2, ag2, rodadas=dep)
    assert [g["relevante"] for g in out2["novos"]] == [True] and "Senado" in out2["novos"][0]["assunto"], [g["assunto"] for g in out2["novos"]]
    assert len(out2["_fila_curtas"]) >= 1                                                     # a fila das curtas segue com 6 h


TESTES = [v for k, v in sorted(globals().items()) if k.startswith("t_")]
if __name__ == "__main__":
    falhas = 0
    for t in TESTES:
        try: t(); print("ok  ", t.__name__)
        except Exception as e:
            falhas += 1; print("FALHOU", t.__name__, repr(e))
            import traceback; traceback.print_exc()
    print(f"{len(TESTES) - falhas}/{len(TESTES)} ok")
    sys.exit(1 if falhas else 0)
