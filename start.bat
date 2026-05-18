@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion

echo.
echo  ██████╗██╗  ██╗███████╗██████╗ ██╗
echo ██╔════╝██║  ██║██╔════╝██╔══██╗██║
echo ██║     ███████║█████╗  ██████╔╝██║
echo ██║     ██╔══██║██╔══╝  ██╔═══╝ ██║
echo ╚██████╗██║  ██║███████╗██║     ██║
echo  ╚═════╝╚═╝  ╚═╝╚══════╝╚═╝     ╚═╝
echo  link hub - arrancando entorno de desarrollo
echo.

:: Verificaciones
where python >nul 2>&1 || (echo ERROR: Python no encontrado. Instala Python 3.10+ desde https://python.org & pause & exit /b 1)
where node >nul 2>&1   || (echo ERROR: Node.js no encontrado. Instala Node 18+ desde https://nodejs.org & pause & exit /b 1)
where npm >nul 2>&1    || (echo ERROR: npm no encontrado. Viene incluido con Node.js. & pause & exit /b 1)

for /f "tokens=*" %%v in ('python --version') do echo   OK %%v
for /f "tokens=*" %%v in ('node --version') do echo   OK Node %%v
echo.

:: Backend
echo [backend] Preparando entorno virtual...
cd backend

if not exist venv (
    python -m venv venv
    echo   OK Entorno virtual creado
)

call venv\Scripts\pip install --upgrade pip --quiet
call venv\Scripts\pip install -r requirements.txt --quiet
echo   OK Dependencias Python instaladas

echo [backend] Iniciando FastAPI en :8000 ...
start "chepi-backend" /MIN cmd /c "venv\Scripts\uvicorn app.main:app --reload --port 8000"
echo   OK Backend iniciado en nueva ventana
cd ..

:: Esperar un momento para que arranque el backend
timeout /t 2 /nobreak >nul

:: Frontend
echo.
echo [frontend] Instalando dependencias Node...
cd frontend
call npm install --silent
echo   OK node_modules instalados

echo [frontend] Iniciando Next.js en :3000 ...
start "chepi-frontend" /MIN cmd /c "npm run dev"
echo   OK Frontend iniciado en nueva ventana
cd ..

:: Listo
echo.
echo ==========================================
echo   chepi levantado correctamente
echo ==========================================
echo.
echo   Frontend  --^>  http://localhost:3000
echo   API       --^>  http://localhost:8000
echo   API Docs  --^>  http://localhost:8000/docs
echo.
echo   Para detener: cierra las ventanas de backend y frontend
echo   o usa el Administrador de tareas.
echo.

:: Abrir el navegador automaticamente (esperar que Next.js arranque)
timeout /t 5 /nobreak >nul
start "" "http://localhost:3000"

pause
