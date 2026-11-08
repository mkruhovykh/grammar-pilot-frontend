#!/bin/bash
set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

cd "$(dirname "$0")"

echo -e "${YELLOW}[1/3] Pulling latest code...${NC}"
git pull

echo -e "${YELLOW}[2/3] Installing dependencies and building...${NC}"
npm ci
npm run build

echo -e "${YELLOW}[3/3] Verifying dist...${NC}"
ls -lh dist/

echo -e "${GREEN}Done. Nginx picks up the new build automatically.${NC}"
echo -e "${GREEN}https://grammar-pilot.duckdns.org${NC}"
