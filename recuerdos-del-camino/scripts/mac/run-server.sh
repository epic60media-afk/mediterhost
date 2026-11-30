#!/bin/bash
# Started by launchd (com.recuerdosdelcamino.app). Runs the production server.
cd "$(dirname "$0")/../.." || exit 1
source scripts/mac/common.sh
setup_path
export NODE_ENV=production
exec node node_modules/next/dist/bin/next start -p "${PORT:-3000}" -H 127.0.0.1
