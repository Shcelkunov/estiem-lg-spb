#!/bin/zsh
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH:/Applications/ChatGPT.app/Contents/Resources:$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin"
if ! node -e 'process.exit(Number(process.versions.node.split(".")[0]) < 20 ? 1 : 0)' 2>/dev/null; then
  echo "Для обновлений нужен Node.js 20 или новее. Открываю сохранённую версию."
  open "estiem-site/index.html"
  exit
fi
if [[ "$1" == "--key" ]]; then
  open 'https://app.travelpayouts.com/profile/api-token'
  node estiem-tools/connect.mjs
fi
exec node estiem-tools/preview.mjs --open
