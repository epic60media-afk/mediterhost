#!/bin/bash
# ─────────────────────────────────────────────────────────────────────────────
#  Recuerdos del Camino · Instalación en el Mac (se puede repetir sin riesgo)
#  Doble clic, o en Terminal:  bash instalar.command
# ─────────────────────────────────────────────────────────────────────────────
SRC_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SRC_DIR/scripts/mac/common.sh"
set -o pipefail

bold "Recuerdos del Camino · instalación"
echo

# 1) Comprobaciones previas ----------------------------------------------------
bold "1. Comprobando el Mac"
if [ "$(uname)" != "Darwin" ]; then fail "Este instalador es para macOS."; pause_end; exit 1; fi
ok "macOS $(sw_vers -productVersion) · chip $(uname -m)"

if ! xcode-select -p >/dev/null 2>&1; then
  warn "Faltan las herramientas de línea de comandos de Xcode (las necesita la base de datos)."
  echo "     Se abrirá una ventana de Apple: pulsa «Instalar», espera a que termine y vuelve a ejecutar este instalador."
  xcode-select --install >/dev/null 2>&1 || true
  pause_end; exit 1
fi
ok "Herramientas de línea de comandos de Xcode"

setup_path
if ! command -v brew >/dev/null 2>&1; then
  warn "Falta Homebrew (el instalador gratuito de herramientas para Mac)."
  echo "     Para qué: instalar Node.js y Tailscale. Te pedirá tu contraseña del Mac (es normal)."
  echo "     Copia y pega esto en una ventana de Terminal, pulsa Intro y sigue las instrucciones:"
  echo
  echo '     /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"'
  echo
  echo "     Cuando termine, vuelve a ejecutar este instalador."
  pause_end; exit 1
fi
ok "Homebrew $(brew --version | head -1 | awk '{print $2}')"

if ! node_ok; then
  echo "  … Instalando Node.js 22 LTS con Homebrew (unos minutos)"
  brew install node@22 || { fail "No se pudo instalar Node.js"; pause_end; exit 1; }
  setup_path
fi
node_ok || { fail "Node.js no está disponible"; pause_end; exit 1; }
ok "Node.js $(node -v)"
command -v git >/dev/null 2>&1 && ok "Git $(git --version | awk '{print $3}')"

# 2) Carpeta propia del proyecto (SD-box) -------------------------------------------
bold "2. Carpeta del proyecto"
# Si el código ya está dentro de una carpeta «SD box»/«SD-box», se instala ahí mismo.
case "$SRC_DIR" in
  */SD-box/*|*/"SD box"/*|*/SDbox/*) [ -z "$RDC_TARGET_DIR" ] && TARGET_DIR="$SRC_DIR" ;;
esac
mkdir -p "$TARGET_DIR"
if [ "$SRC_DIR" != "$TARGET_DIR" ]; then
  # Se DUPLICA (no se mueve ni se borra nada). Los datos, copias y claves del destino no se tocan.
  rsync -a --exclude node_modules --exclude .next --exclude data --exclude logs --exclude backups \
        --exclude .env.local --exclude .git "$SRC_DIR/" "$TARGET_DIR/"
  ok "Código copiado en $TARGET_DIR"
else
  ok "Usando $TARGET_DIR"
fi
cd "$TARGET_DIR" || exit 1
mkdir -p logs data backups
chmod +x ./*.command scripts/mac/*.sh 2>/dev/null

# Historial local de versiones (opcional, si hay git)
# (si la carpeta ya es un clon de git, se respeta tal cual y no se crea otro historial dentro)
if command -v git >/dev/null 2>&1 && ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  git init -q
  git add -A >/dev/null 2>&1 && git -c user.name="Recuerdos del Camino" -c user.email="local@localhost" \
    commit -q -m "Instalación $(date '+%Y-%m-%d %H:%M')" >/dev/null 2>&1 && ok "Versión guardada en el historial local (git)"
fi

# 3) Dependencias, base de datos y usuarios ---------------------------------------
bold "3. Instalando dependencias (puede tardar varios minutos)"
npm ci --no-audit --no-fund || { fail "Falló la instalación de dependencias (revisa la conexión a Internet)"; pause_end; exit 1; }
ok "Dependencias instaladas"

bold "4. Base de datos, contenidos y usuarios"
npm run --silent setup || { fail "Falló la preparación de la base de datos"; pause_end; exit 1; }

# Puerto propio: si el elegido lo usa otro proyecto, se busca uno libre y se guarda en .env.local
read_port .env.local
if port_taken_by_other "$PORT"; then
  for p in $(seq 3101 3199); do
    if ! port_taken_by_other "$p"; then PORT="$p"; break; fi
  done
  set_env PORT "$PORT"
  ok "El puerto habitual lo usa otro proyecto: esta web usará el puerto $PORT"
else
  ok "Puerto de la web: $PORT"
fi

bold "5. Compilando la web (versión de producción)"
npm run --silent build > logs/build.log 2>&1 || { fail "Falló la compilación. Detalles en logs/build.log"; pause_end; exit 1; }
ok "Compilación correcta"

# 4) Servicios de arranque (launchd) -------------------------------------------------
bold "6. Arranque automático"
mkdir -p "$LAUNCH_DIR"
sed -e "s#__DIR__#$TARGET_DIR#g" -e "s#__PORT__#$PORT#g" scripts/mac/app.plist.template > "$APP_PLIST"
sed "s#__DIR__#$TARGET_DIR#g" scripts/mac/backup.plist.template > "$BACKUP_PLIST"
plutil -lint "$APP_PLIST" >/dev/null && plutil -lint "$BACKUP_PLIST" >/dev/null || { fail "Plantillas de arranque no válidas"; pause_end; exit 1; }
load_agent "$APP_PLIST" "$APP_LABEL"
load_agent "$BACKUP_PLIST" "$BACKUP_LABEL"
ok "La web arranca sola al iniciar sesión y se reinicia si falla"
ok "Copia de seguridad diaria a las 03:30 en $TARGET_DIR/backups/"

if wait_for_app; then ok "La web responde en http://localhost:$PORT"; else fail "La web no responde. Mira logs/app-error.log"; fi

# 5) Tailscale ----------------------------------------------------------------------
bold "7. Enlace público con HTTPS (Tailscale Funnel)"
if [ -z "$(tailscale_cli)" ]; then
  echo "  … Instalando la app gratuita de Tailscale"
  brew install --cask tailscale || warn "No se pudo instalar Tailscale automáticamente: descárgala gratis desde la web oficial de Tailscale."
fi
if [ -n "$(tailscale_cli)" ]; then
  ok "Tailscale instalado. Siguiente paso: abre la app Tailscale, inicia sesión y ejecuta «configurar-tailscale.command» (en $TARGET_DIR)."
fi

# 6) Que el Mac no se duerma ------------------------------------------------------------
echo
bold "Importante: que el Mac mini no se duerma"
echo "  Ajustes del Sistema › Energía: activa «Evitar el reposo automático cuando la pantalla está apagada»,"
echo "  «Despertar para acceso a la red» y «Arrancar automáticamente tras un corte de luz»."
echo "  O en Terminal (pide tu contraseña porque cambia un ajuste del sistema):"
echo "     sudo pmset -a sleep 0 disksleep 0 womp 1 autorestart 1"
echo
bold "¡Instalación terminada!"
echo "  Carpeta: $TARGET_DIR"
echo "  Lee README.md para el resto (crear usuarios, modo demo, actualizar…)."
pause_end
