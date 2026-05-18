# chepi — link hub 🔗

Organizador personal de links, proyectos, carpetas y submódulos.  
**Stack:** FastAPI + SQLAlchemy (backend) · Next.js + Tailwind CSS (frontend)

---

## 🚀 Inicio rápido (desarrollo local)

### Requisitos

| Herramienta | Versión mínima | Descarga |
|---|---|---|
| Python | 3.10+ | https://python.org |
| Node.js | 18+ | https://nodejs.org |

### Un solo comando

**Mac / Linux:**
```bash
chmod +x start.sh
./start.sh
```

**Windows:**
```
Doble click en start.bat
```

El script:
1. Crea un entorno virtual Python en `backend/venv/`
2. Instala todas las dependencias de Python y Node
3. Arranca el backend en `http://localhost:8000`
4. Arranca el frontend en `http://localhost:3000`

---

## 🌐 Despliegue en Vercel (frontend)

### 1. Backend en Railway (gratis)

El backend FastAPI no puede ejecutarse directamente en Vercel (es serverless). La opción más sencilla es Railway:

1. Creá cuenta en [railway.app](https://railway.app)
2. `New Project → Deploy from GitHub → seleccioná tu repo → /backend`
3. Railway detecta Python automáticamente y usa `requirements.txt`
4. Agregá estas variables de entorno en Railway:
   ```
   ALLOWED_ORIGINS=https://tu-app.vercel.app
   ```
5. Copiá la URL del servicio (ej: `https://chepi-api.up.railway.app`)

### 2. Frontend en Vercel

1. Importá el repo en [vercel.com](https://vercel.com)
2. **Root Directory:** `frontend`
3. **Environment Variables:** agregá
   ```
   NEXT_PUBLIC_API_URL=https://chepi-api.up.railway.app/api/v1
   ```
4. Deploy → listo ✅

---

## 📁 Estructura del proyecto

```
chepi/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI entrypoint + CORS
│   │   ├── database.py      # SQLAlchemy engine + session
│   │   ├── dependencies.py  # Dependency injection (Depends)
│   │   ├── models/          # ORM entities
│   │   ├── schemas/         # Pydantic schemas (request/response)
│   │   ├── repositories/    # Data access layer (Repository Pattern)
│   │   ├── services/        # Business logic layer
│   │   └── routers/         # HTTP routers (thin controllers)
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js App Router
│   │   └── components/
│   │       └── App.jsx      # Toda la UI — componentes atómicos + páginas
│   ├── .env.local           # NEXT_PUBLIC_API_URL (dev)
│   └── package.json
│
├── start.sh                 # Inicio rápido Mac/Linux
├── start.bat                # Inicio rápido Windows
└── README.md
```

---

## ⚙️ API Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/v1/projects/` | Listar proyectos |
| POST | `/api/v1/projects/` | Crear proyecto + 5 carpetas default |
| PATCH | `/api/v1/projects/{id}` | Actualizar proyecto |
| DELETE | `/api/v1/projects/{id}` | Eliminar proyecto |
| GET | `/api/v1/folders/` | Listar carpetas (con `?project_id=X`) |
| POST | `/api/v1/folders/` | Crear carpeta |
| GET | `/api/v1/submodules/` | Listar submódulos |
| POST | `/api/v1/submodules/` | Crear submódulo |
| GET | `/api/v1/links/` | Listar links |
| POST | `/api/v1/links/` | Crear link |
| POST | `/api/v1/search/links` | Búsqueda avanzada con filtros AND |

Documentación interactiva: `http://localhost:8000/docs`

---

## 🗂️ Regla de negocio

Al crear un **Proyecto**, el backend auto-genera 5 carpetas por defecto:
- Documentación recibida
- Documento funcional
- Desarrollo
- Matrices e imágenes
- Documentación descartada

---

## 🔧 Comandos útiles

```bash
# Solo backend
cd backend && ./venv/bin/uvicorn app.main:app --reload --port 8000

# Solo frontend
cd frontend && npm run dev

# Producción Next.js
cd frontend && npm run build && npm start
```

---

## 🎨 Paleta de colores (Chepi)

| Rol | Color | Tailwind |
|---|---|---|
| Primario | Azul | `blue-600` |
| Vivid / Aqua | Cyan encendido | `cyan-500` |
| Acento | Fucsia | `fuchsia-500` |
| Neutro | Grises | `slate-*` |
| Background | Blanco/gris claro | `white` / `slate-50` |
