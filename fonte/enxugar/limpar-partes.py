#!/usr/bin/env python3
# Limpeza (25/12, pedido do Pedro): apaga da raiz os parteN.<hash>.js e visual.<hash>.css que NENHUMA versão da página dos
# últimos DIAS dias usa. Quem tem uma página antiga guardada tem também as partes dela guardadas no aparelho (sw.js), e a
# página guardada é trocada pela nova na abertura seguinte; a margem cobre quem ficou semanas sem abrir.
#   python3 fonte/enxugar/limpar-partes.py [--dias 14] [--apagar]      (sem --apagar só lista)
import subprocess, re, glob, os, sys
dias = int(sys.argv[sys.argv.index("--dias") + 1]) if "--dias" in sys.argv else 14
assert dias >= 14, "margem mínima: 14 dias"
hs = subprocess.run(["git", "log", f"--since={dias} days ago", "--format=%H", "--", "index.html"], capture_output=True, text=True).stdout.split()
assert len(hs) >= 1, "nenhuma versão da página no período: não apago nada"
manter = set(re.findall(r"parte[23]\.[0-9a-f]+\.js|visual\.[0-9a-f]+\.css", open("index.html", encoding="utf-8", errors="replace").read()))
for h in hs:
    t = subprocess.run(["git", "show", h + ":index.html"], capture_output=True, text=True, errors="replace").stdout
    manter.update(re.findall(r"parte[23]\.[0-9a-f]+\.js|visual\.[0-9a-f]+\.css", t))
velhos = sorted(set(glob.glob("parte[23].*.js") + glob.glob("visual.*.css")) - manter)
print(f"{len(hs)} versões da página em {dias} dias; {len(manter)} arquivos em uso; {len(velhos)} sem uso ({sum(os.path.getsize(f) for f in velhos) // 1024} KB)")
for f in velhos: print("  ", f)
if "--apagar" in sys.argv and velhos: subprocess.run(["git", "rm", "-q", "--"] + velhos, check=True); print("apagados (falta o commit)")
