#!/bin/bash
# uso: publicar.sh "<mensagem>"   (roda em /home/claude/prumo-news, branch reestruturacao já com a bateria verde)
set -e
cd /home/claude/prumo-news
git pull -q --no-rebase origin reestruturacao; git fetch -q origin main; git merge -q --no-ff origin/main -m "Merge main" || true
U=$(grep -o 'https://[a-z0-9]*\.supabase\.co' index.html | head -1); K=$(grep -o 'sb_publishable_[A-Za-z0-9_-]*' index.html | head -1)
rm -rf /tmp/pubX; python3 fonte/build.py "$U" "$K" --saida /tmp/pubX >/dev/null
cp /tmp/pubX/index.html /tmp/pubX/versao.json /tmp/pubX/sw.js .; cp --update=none /tmp/pubX/parte*.js .; cp --update=none /tmp/pubX/visual.*.css . 2>/dev/null || true
S=$(grep -c 'sb_secret\|service_role' index.html || true); echo "segredos: $S"; [ "$S" = 0 ]
git add index.html versao.json sw.js parte*.js; ls visual.*.css >/dev/null 2>&1 && git add visual.*.css
git commit -q -m "$1

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01WCuZZJrY91Z9hdV1VxTveN"
git push -q origin reestruturacao
cd /home/claude/pm; git pull -q --no-rebase origin main; git fetch -q origin reestruturacao; git merge -q --no-ff FETCH_HEAD -m "Merge reestruturacao: $1"
# um robô pode gravar no main entre o pull e o push: tenta de novo trazendo o que chegou (nunca força)
for i in 1 2 3 4; do git push -q origin main && break; sleep 4; git pull -q --no-rebase origin main; done
echo no-ar; sleep 80; echo "site: $(curl -s https://prumonews.com.br/versao.json) | build: $(cat /tmp/pubX/versao.json)"; ls -la /tmp/pubX/index.html | awk '{print "núcleo:",$5}'
