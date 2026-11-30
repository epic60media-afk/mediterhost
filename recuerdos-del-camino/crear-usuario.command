#!/bin/bash
# Crea un usuario nuevo y muestra su contraseña una sola vez.
cd "$(dirname "$0")" && source scripts/mac/common.sh
setup_path
bold "Crear usuario de Recuerdos del Camino"
node node_modules/tsx/dist/cli.mjs scripts/create-user.ts
pause_end
