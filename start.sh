#!/usr/bin/env bash
# ══════════════════════════════════════════════════════════
#  chepi — start.sh
#  Instala dependencias y levanta backend + frontend.
#  Uso: chmod +x start.sh && ./start.sh
# ══════════════════════════════════════════════════════════
set -e

CYAN='\033[0;36m'
BLUE='\033[0;34m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo ""
echo -e "${CYAN}  ██████╗██╗  ██╗███████╗██████╗ ██╗${NC}"
echo -e "${CYAN} ██╔════╝██║  ██║██╔════╝██╔══██╗██║${NC}"
echo -e "${CYAN} ██║     ███████║█████╗  ██████╔╝██║${NC}"
echo -e "${CYAN} ██║     ██╔══██║██╔══╝  ██╔═══╝ ██║${NC}"
echo -e "${CYAN} ╚██████╗██║  ██║███████╗██║     ██║${NC}"
echo -e "${CYAN}  ╚═════╝╚═╝  ╚═╝╚══════╝╚═╝     ╚═╝${NC}"
echo -e "${BLUE}  link hub — arrancando entorno de desarrollo${NC}"
echo ""

# ── Verificaciones ────────────────────────────────────────
command -v python3 >/dev/null 2>&1 || { echo "❌  Python 3 no encontrado. Instalá Python 3.10+ desde https://python.org"; exit 1; }
command -v node >/dev/null 2>&1    || { echo "❌  Node.js no encontrado. Instalá Node 18+ desde https://nodejs.org"; exit 1; }
command -v npm >/dev/null 2>&1     || { echo "❌  npm no encontrado. Viene incluido con Node.js."; exit 1; }

PYTHON_VER=$(python3 -c "import sys; print(f'{sys.version_info.major}.{sys.version_info.minor}')")
echo -e "  ${GREEN}✓${NC} Python $PYTHON_VER"
echo -e "  ${GREEN}✓${NC} Node $(node --version)"
echo ""

# ── Backend ───────────────────────────────────────────────
echo -e "${YELLOW}[backend]${NC} Preparando entorno virtual..."
cd backend

if [ ! -d "venv" ]; then
    python3 -m venv venv
    echo -e "  ${GREEN}✓${NC} Entorno virtual creado"
fi

./venv/bin/pip install --upgrade pip --quiet
./venv/bin/pip install -r requirements.txt --quiet
echo -e "  ${GREEN}✓${NC} Dependencias Python instaladas"

echo -e "${YELLOW}[backend]${NC} Iniciando FastAPI en :8000 ..."
./venv/bin/uvicorn app.main:app --reload --port 8000 &
BACKEND_PID=$!
echo -e "  ${GREEN}✓${NC} Backend PID=$BACKEND_PID"

cd ..

# ── Frontend ──────────────────────────────────────────────
echo ""
echo -e "${YELLOW}[frontend]${NC} Instalando dependencias Node..."
cd frontend
npm install --silent
echo -e "  ${GREEN}✓${NC} node_modules instalados"

echo -e "${YELLOW}[frontend]${NC} Iniciando Next.js en :3000 ..."
npm run dev &
FRONTEND_PID=$!
echo -e "  ${GREEN}✓${NC} Frontend PID=$FRONTEND_PID"

cd ..

# ── Listo ─────────────────────────────────────────────────
echo ""
echo -e "${GREEN}══════════════════════════════════════════${NC}"
echo -e "${GREEN}  ✅  chepi levantado correctamente${NC}"
echo -e "${GREEN}══════════════════════════════════════════${NC}"
echo ""
echo -e "  🌐  Frontend  →  ${CYAN}http://localhost:3000${NC}"
echo -e "  ⚙️   API       →  ${CYAN}http://localhost:8000${NC}"
echo -e "  📚  API Docs  →  ${CYAN}http://localhost:8000/docs${NC}"
echo ""
echo -e "  Presioná ${YELLOW}Ctrl+C${NC} para detener ambos servidores."
echo ""

# Apagado limpio
cleanup() {
    echo ""
    echo -e "${YELLOW}Deteniendo servidores...${NC}"
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null || true
    echo -e "${GREEN}¡Hasta luego!${NC}"
}
trap cleanup EXIT INT TERM

wait $BACKEND_PID $FRONTEND_PID 2>/dev/null || true
