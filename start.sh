#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

PORT=8765
while lsof -i :"$PORT" >/dev/null 2>&1; do
  PORT=$((PORT + 1))
done

echo "Запускаем новогоднюю заставку на http://localhost:${PORT}"
echo "Нажмите Ctrl+C, чтобы остановить сервер после праздника."

(sleep 1 && open "http://localhost:${PORT}") &
python3 -m http.server "$PORT"
