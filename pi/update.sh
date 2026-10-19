#!/usr/bin/env bash
# Pull the latest code, rebuild and restart the server.
set -euo pipefail
cd "$(dirname "$0")/.."
git pull
npm ci
npm run build
sudo systemctl restart smart-mirror.service
