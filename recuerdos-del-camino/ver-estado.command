#!/bin/bash
# Muestra si todo funciona: web, arranque automático, copias, Tailscale y enlace público.
cd "$(dirname "$0")" && source scripts/mac/common.sh
setup_path
bold "Estado de Recuerdos del Camino"
if app_running; then ok "Web funcionando en http://localhost:$PORT"; else fail "La web NO responde (prueba arrancar.command; detalles en logs/app-error.log)"; fi
launchctl print "gui/$(id -u)/$APP_LABEL" >/dev/null 2>&1 && ok "Arranque automático activo" || warn "Arranque automático NO cargado"
launchctl print "gui/$(id -u)/$BACKUP_LABEL" >/dev/null 2>&1 && ok "Copia diaria programada (03:30)" || warn "Copia diaria NO programada"
LAST=$(ls -1d backups/*/ 2>/dev/null | tail -1)
[ -n "$LAST" ] && ok "Última copia: $LAST ($(du -sh backups 2>/dev/null | cut -f1) en total)" || warn "Aún no hay copias de seguridad"
grep -q "^DEMO_MODE_ENABLED=true" .env.local 2>/dev/null && warn "Modo demo ACTIVADO (para producción pon DEMO_MODE_ENABLED=false en .env.local y ejecuta actualizar.command)" || ok "Modo demo desactivado"
TS="$(tailscale_cli)"
if [ -n "$TS" ]; then
  if "$TS" status >/dev/null 2>&1; then
    ok "Tailscale conectado"
    URL="$(cat .public-url 2>/dev/null)"
    if [ -n "$URL" ] && "$TS" funnel status 2>/dev/null | grep -q "127.0.0.1:$PORT"; then ok "Enlace público: $URL"; else warn "Funnel no activo para esta web: ejecuta configurar-tailscale.command"; fi
  else
    warn "Tailscale instalado pero sin sesión: abre la app Tailscale e inicia sesión"
  fi
else
  warn "Tailscale no instalado (lo instala instalar.command)"
fi
echo
echo "Últimas líneas del registro de errores:"
tail -n 5 logs/app-error.log 2>/dev/null || echo "  (vacío)"
pause_end
