#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="/opt/marketplace-news-parser"
SERVICE_NAME="marketplace-news-parser.service"

if [[ ! -d "$PROJECT_DIR" ]]; then
  echo "[ERROR] Project directory not found: $PROJECT_DIR"
  echo "Clone project first: git clone <repo> $PROJECT_DIR"
  exit 1
fi

cd "$PROJECT_DIR"

npm ci --omit=dev
mkdir -p data

sudo cp deploy/$SERVICE_NAME /etc/systemd/system/$SERVICE_NAME
sudo systemctl daemon-reload
sudo systemctl enable $SERVICE_NAME
sudo systemctl restart $SERVICE_NAME

echo "[OK] Service installed and started"
sudo systemctl status $SERVICE_NAME --no-pager
