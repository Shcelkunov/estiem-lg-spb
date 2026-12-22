#!/bin/bash
# Двойной клик на Mac: берёт фото и видео из estiem-site/media и добавляет их на сайт.
cd "$(dirname "$0")/estiem-tools" || exit 1
if ! command -v python3 >/dev/null 2>&1; then
  echo "Не найден Python 3. Установите его с python.org и запустите файл снова."; read -n 1 -s -r -p "Нажмите любую клавишу"; exit 1
fi
python3 add_local_media.py
echo
read -n 1 -s -r -p "Нажмите любую клавишу, чтобы закрыть окно"
