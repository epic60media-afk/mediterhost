#!/bin/bash
# Para la web. No arrancará sola hasta que ejecutes arrancar.command.
cd "$(dirname "$0")" && source scripts/mac/common.sh
bold "Parando Recuerdos del Camino…"
launchctl bootout "gui/$(id -u)/$APP_LABEL" >/dev/null 2>&1 && ok "Parada." || warn "Ya estaba parada."
echo "  Para volver a arrancarla: arrancar.command"
pause_end
