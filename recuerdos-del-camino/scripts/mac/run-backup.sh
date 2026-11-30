#!/bin/bash
# Started daily by launchd (com.recuerdosdelcamino.backup).
cd "$(dirname "$0")/../.." || exit 1
source scripts/mac/common.sh
setup_path
echo "---- $(date '+%Y-%m-%d %H:%M:%S')"
node node_modules/tsx/dist/cli.mjs scripts/backup.ts
