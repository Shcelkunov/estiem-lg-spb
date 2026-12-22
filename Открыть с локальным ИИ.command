#!/bin/zsh
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v ollama >/dev/null; then
  echo "Для этого режима нужен Ollama. См. Как открыть сайт.txt. Открываю обычный режим."
  exec "./Открыть сайт.command"
fi
echo "Доступные модели Ollama"
ollama list || exit 1
read "model?Укажи имя установленной локальной модели из списка выше: "
[[ -n "$model" ]] || exit 1
export ESTIEM_LOCAL_MODEL="$model"
exec "./Открыть сайт.command"
