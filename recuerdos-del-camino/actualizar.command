#!/bin/bash
# Recompila la web y la reinicia (tras cambiar código o .env.local). No borra datos.
cd "$(dirname "$0")" && source scripts/mac/common.sh
setup_path
bold "Actualizando Recuerdos del Camino…"
node_ok || { fail "Node.js no disponible: ejecuta instalar.command"; pause_end; exit 1; }
if command -v git >/dev/null 2>&1 && [ -d .git ]; then
  git add -A >/dev/null 2>&1 && git -c user.name="Recuerdos del Camino" -c user.email="local@localhost" commit -q -m "Actualización $(date '+%Y-%m-%d %H:%M')" >/dev/null 2>&1 && ok "Versión guardada en el historial local"
fi
echo "  … Copia de seguridad previa"
node node_modules/tsx/dist/cli.mjs scripts/backup.ts || warn "No se pudo hacer la copia previa"
npm ci --no-audit --no-fund || { fail "Falló la instalación de dependencias"; pause_end; exit 1; }
npm run --silent setup || { fail "Falló la actualización de la base de datos"; pause_end; exit 1; }
npm run --silent build > logs/build.log 2>&1 || { fail "Falló la compilación (logs/build.log). La versión anterior sigue en marcha hasta que reinicies."; pause_end; exit 1; }
ok "Compilación correcta"
restart_app
if wait_for_app; then ok "Reiniciada y funcionando en http://localhost:$PORT"; else fail "No responde. Revisa logs/app-error.log"; fi
pause_end
