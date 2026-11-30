#!/bin/bash
# Publica la web en Internet con HTTPS mediante Tailscale Funnel (gratuito),
# sin tocar lo que otros proyectos tengan ya publicado en este Mac.
cd "$(dirname "$0")" && source scripts/mac/common.sh
setup_path
bold "Enlace público con Tailscale Funnel"
TS="$(tailscale_cli)"
if [ -z "$TS" ]; then fail "Tailscale no está instalado. Ejecuta instalar.command o instala la app gratuita de Tailscale."; pause_end; exit 1; fi
if ! "$TS" status >/dev/null 2>&1; then
  warn "Tailscale no tiene la sesión iniciada."
  echo "  1. Abre la app Tailscale (icono en la barra de menús, arriba a la derecha)."
  echo "  2. Pulsa «Log in» y crea o usa una cuenta gratuita."
  echo "  3. Vuelve a ejecutar este script."
  open -a Tailscale 2>/dev/null
  pause_end; exit 1
fi
ok "Tailscale conectado"
app_running || warn "La web no responde en el puerto $PORT (ejecuta arrancar.command)"

HTTPS_PORT="$("$TS" serve status --json 2>/dev/null | node scripts/mac/funnel.mjs pick "$PORT")"
if [ -z "$HTTPS_PORT" ]; then
  fail "Los tres puertos públicos de Funnel (443, 8443 y 10000) ya los usan otros proyectos. No se ha cambiado nada."
  pause_end; exit 1
fi
[ "$HTTPS_PORT" != "443" ] && warn "El puerto 443 lo usa otro proyecto: esta web se publicará en el $HTTPS_PORT (no se toca lo demás)."
echo
echo "  Activando Funnel (puerto público $HTTPS_PORT → web en el puerto $PORT)…"
echo "  Si es la primera vez, Tailscale mostrará un enlace para habilitar HTTPS y Funnel en tu cuenta:"
echo "  ábrelo, pulsa «Enable» (Habilitar) y vuelve aquí. El script esperará."
echo
"$TS" funnel --bg --https="$HTTPS_PORT" "http://127.0.0.1:$PORT" || { fail "No se pudo activar Funnel."; pause_end; exit 1; }
HOST="$("$TS" status --json 2>/dev/null | node scripts/mac/funnel.mjs host)"
if [ -n "$HOST" ]; then
  if [ "$HTTPS_PORT" = "443" ]; then URL="https://$HOST"; else URL="https://$HOST:$HTTPS_PORT"; fi
  echo "$URL" > .public-url
  echo
  ok "¡Listo! Tu enlace fijo es:  $URL"
  echo "  Pruébalo en el móvil con datos móviles (sin Wi-Fi). El enlace no cambia y se mantiene tras reiniciar."
else
  warn "Funnel activado, pero no se pudo leer el nombre del Mac. Consulta: $TS funnel status"
fi
pause_end
