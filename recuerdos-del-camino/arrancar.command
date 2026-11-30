#!/bin/bash
# Arranca la web (y la deja arrancando sola en cada inicio de sesión).
cd "$(dirname "$0")" && source scripts/mac/common.sh
bold "Arrancando Recuerdos del Camino…"
if [ ! -f "$APP_PLIST" ]; then fail "No está instalada todavía: ejecuta instalar.command"; pause_end; exit 1; fi
load_agent "$APP_PLIST" "$APP_LABEL"
if wait_for_app; then ok "Funcionando en http://localhost:$PORT"; else fail "No responde. Revisa logs/app-error.log"; fi
pause_end
