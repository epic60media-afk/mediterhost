#!/bin/bash
# Shared helpers for the macOS .command scripts. Sourced, never run directly.

APP_LABEL="com.recuerdosdelcamino.app"
BACKUP_LABEL="com.recuerdosdelcamino.backup"
TARGET_DIR="$HOME/claude/recuerdos-del-camino"
LAUNCH_DIR="$HOME/Library/LaunchAgents"
APP_PLIST="$LAUNCH_DIR/$APP_LABEL.plist"
BACKUP_PLIST="$LAUNCH_DIR/$BACKUP_LABEL.plist"
PORT="${PORT:-3000}"
TAILSCALE_APP_CLI="/Applications/Tailscale.app/Contents/MacOS/Tailscale"

bold() { printf "\033[1m%s\033[0m\n" "$*"; }
ok() { printf "  \033[32m✔\033[0m %s\n" "$*"; }
warn() { printf "  \033[33m!\033[0m %s\n" "$*"; }
fail() { printf "  \033[31m✖\033[0m %s\n" "$*"; }

# Makes Homebrew and Node available in this shell (also when launched by double-click).
setup_path() {
  for p in /opt/homebrew/bin /usr/local/bin; do
    [ -d "$p" ] && PATH="$p:$PATH"
  done
  if command -v brew >/dev/null 2>&1; then
    for f in node@22 node@24 node; do
      local prefix
      prefix="$(brew --prefix "$f" 2>/dev/null)"
      if [ -n "$prefix" ] && [ -x "$prefix/bin/node" ]; then PATH="$prefix/bin:$PATH"; break; fi
    done
  fi
  export PATH
}

node_ok() {
  command -v node >/dev/null 2>&1 || return 1
  node -e 'const [a,b]=process.versions.node.split(".").map(Number); process.exit(a>20||(a===20&&b>=12)?0:1)'
}

tailscale_cli() {
  if [ -x "$TAILSCALE_APP_CLI" ]; then echo "$TAILSCALE_APP_CLI"; return; fi
  command -v tailscale 2>/dev/null
}

app_running() {
  curl -fsS -m 4 "http://localhost:$PORT/api/health" >/dev/null 2>&1
}

wait_for_app() {
  for _ in $(seq 1 40); do
    if app_running; then return 0; fi
    sleep 1.5
  done
  return 1
}

load_agent() {
  local plist="$1" label="$2"
  launchctl bootout "gui/$(id -u)/$label" >/dev/null 2>&1 || true
  launchctl bootstrap "gui/$(id -u)" "$plist"
  launchctl enable "gui/$(id -u)/$label" >/dev/null 2>&1 || true
}

restart_app() {
  if launchctl print "gui/$(id -u)/$APP_LABEL" >/dev/null 2>&1; then
    launchctl kickstart -k "gui/$(id -u)/$APP_LABEL"
  elif [ -f "$APP_PLIST" ]; then
    load_agent "$APP_PLIST" "$APP_LABEL"
  fi
}

pause_end() {
  echo
  read -r -p "Pulsa Intro para cerrar esta ventana…" _ || true
}
