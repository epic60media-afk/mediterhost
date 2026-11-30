#!/bin/bash
# Publica la web en Internet con HTTPS mediante Tailscale Funnel (gratuito).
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
echo
echo "  Activando Funnel en el puerto $PORT…"
echo "  Si es la primera vez, Tailscale mostrará un enlace para habilitar HTTPS y Funnel en tu cuenta:"
echo "  ábrelo, pulsa «Enable» (Habilitar) y vuelve aquí. El script esperará."
echo
"$TS" funnel --bg "$PORT"
echo
URL="$("$TS" funnel status 2>/dev/null | grep -o 'https://[^ ]*' | head -1)"
if [ -n "$URL" ]; then
  ok "¡Listo! Tu enlace fijo es:  $URL"
  echo "  Pruébalo en el móvil con datos móviles (sin Wi-Fi). El enlace no cambia y se mantiene tras reiniciar."
else
  warn "No se pudo leer el enlace. Ejecuta ver-estado.command o consulta: $TS funnel status"
fi
pause_end
