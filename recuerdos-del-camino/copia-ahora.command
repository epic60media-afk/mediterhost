#!/bin/bash
# Hace una copia de seguridad ahora mismo (además de la diaria automática).
cd "$(dirname "$0")" && source scripts/mac/common.sh
setup_path
node node_modules/tsx/dist/cli.mjs scripts/backup.ts
pause_end
