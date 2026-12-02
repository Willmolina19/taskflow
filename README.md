# TaskFlow

[![CI](https://github.com/Willmolina19/taskflow/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Willmolina19/taskflow/actions/workflows/ci.yml)
[![CD](https://github.com/Willmolina19/taskflow/actions/workflows/cd.yml/badge.svg?branch=main)](https://github.com/Willmolina19/taskflow/actions/workflows/cd.yml)

Aplicación fullstack para la gestión de tareas, desarrollada con React, Node.js y MongoDB, utilizando Docker, pipelines CI/CD, despliegue en la nube y monitorización de disponibilidad.

## Aplicación en producción

| Servicio | URL |
|---|---|
| Frontend | https://taskflow-fawn-rho.vercel.app |
| Backend | https://taskflow-api-kwrr.onrender.com |
| Health check | https://taskflow-api-kwrr.onrender.com/health |
| Status Page | https://stats.uptimerobot.com/MQeWrpgCuF |

## Tecnologías

- Frontend: React, Vite y Nginx.
- Backend: Node.js, Express y Mongoose.
- Base de datos: MongoDB 7 y MongoDB Atlas.
- Validación de entorno: Zod.
- Logging estructurado: Pino.
- Contenedores: Docker y Docker Compose.
- Pruebas: Vitest.
- Calidad de código: ESLint.
- Automatización: GitHub Actions.
- Registro de imágenes: GitHub Container Registry (GHCR).
- Despliegue: Render y Vercel.
- Monitorización: UptimeRobot.

## Arquitectura de producción

```mermaid
flowchart TD
    U[Usuario] --> V[Vercel - React]
    V -->|HTTPS / REST API| R[Render - Express]
    R -->|Mongoose| M[MongoDB Atlas]
    G[GitHub] --> A[GitHub Actions]
    A --> C[GHCR]
    C --> R
    A -->|Deploy Hook| R
    G -->|Integracion Git| V
    UP[UptimeRobot] -->|GET /health| R
    UP --> S[Public Status Page]
```

El frontend consume la API mediante HTTPS. El backend se conecta a MongoDB Atlas utilizando un usuario específico para la aplicación.

CORS restringe las peticiones del navegador al dominio autorizado del frontend.

## Requisitos previos

- Docker Desktop.
- Docker Compose.
- Git.
- Node.js 22 o superior para ejecutar pruebas fuera de Docker.

## Instalación local

Clonar el repositorio:

```bash
git clone https://github.com/Willmolina19/taskflow.git
cd taskflow
```

Crear el archivo de configuración en PowerShell:

```powershell
Copy-Item .env.example .env
```

En Linux o macOS:

```bash
cp .env.example .env
```

Configurar MONGO_USER y MONGO_PASSWORD en el archivo .env.

Construir e iniciar los servicios:

```bash
docker compose up -d --build
docker compose ps
```

## Servicios locales

| Servicio | Dirección |
|---|---|
| Frontend | http://localhost:8080 |
| API | http://localhost:3000 |
| Health check | http://localhost:3000/health |

Docker Compose administra los servicios mongo, api y web. MongoDB utiliza un volumen persistente para conservar los datos.

Los servicios API y frontend utilizan imágenes multi-stage, versiones base fijas y usuarios sin privilegios root.

## Variables de entorno

| Variable | Descripción |
|---|---|
| NODE_ENV | Entorno de ejecución |
| PORT | Puerto del backend |
| MONGO_USER | Usuario de MongoDB local |
| MONGO_PASSWORD | Contraseña de MongoDB local |
| MONGO_URI | Cadena de conexión a MongoDB |
| CORS_ORIGIN | Origen autorizado del frontend |
| MONGO_RETRIES | Intentos de conexión a MongoDB |
| MONGO_RETRY_DELAY_MS | Tiempo entre intentos de conexión |
| VITE_API_URL | Dirección de la API utilizada por el frontend |

Docker Compose proporciona las variables necesarias para la ejecución local. En producción, las variables del backend se configuran en Render y las del frontend en Vercel.

Las credenciales reales no deben almacenarse en el repositorio.

## Pipeline CI

Se ejecuta al abrir o actualizar un Pull Request hacia main y al realizar un push a main.

Incluye tres jobs:

- **api:** instalación de dependencias, lint, pruebas y validación de sintaxis como paso de build.
- **web:** instalación de dependencias, lint, pruebas y build.
- **docker:** construcción de imágenes después de aprobar api y web.

La rama main está protegida mediante checks obligatorios. Los cambios deben incorporarse mediante Pull Requests.

## Pipeline CD

Se ejecuta con pushes a main y tags de versión v*.*.*.

Publica las imágenes:

- ghcr.io/willmolina19/taskflow-api
- ghcr.io/willmolina19/taskflow-web

Los tags generados incluyen:

- latest
- sha-commit
- Versiones semánticas, por ejemplo 1.0.0 y 1.0.

La autenticación utiliza GITHUB_TOKEN con permisos de escritura sobre packages.

La variable VITE_API_URL configura la dirección de la API durante la construcción de la imagen del frontend.

El job deploy-render solicita un nuevo despliegue mediante el secret RENDER_DEPLOY_HOOK después de publicar correctamente ambas imágenes desde main.

Vercel utiliza su integración con GitHub para desplegar el frontend cuando se actualiza main.

## Health check y observabilidad

La API dispone del endpoint GET /health para comprobar su disponibilidad y el estado de la conexión a MongoDB.

Respuestas esperadas:

**HTTP 200 OK**

```json
{
  "status": "ok",
  "db": "connected"
}
```

**HTTP 503 Service Unavailable**

```json
{
  "status": "error",
  "db": "unavailable"
}
```

La API valida sus variables de entorno durante el arranque y finaliza con error si la configuración es inválida.

Pino genera logs estructurados en formato JSON para facilitar el diagnóstico de peticiones y errores, evitando registrar credenciales.

UptimeRobot consulta el endpoint /health cada cinco minutos y está configurado para enviar alertas por correo electrónico.

La disponibilidad puede consultarse en la página pública de estado.

## Pruebas locales

Instalar dependencias:

```bash
npm --prefix api ci
npm --prefix web ci
```

Ejecutar las validaciones:

```bash
npm --prefix api run lint
npm --prefix api test
npm --prefix api run build
npm --prefix web run lint
npm --prefix web test
npm --prefix web run build
docker compose build
```

## Mini runbook

### Consultar el estado de los contenedores

```bash
docker compose ps
```

### Consultar logs locales

```bash
docker compose logs -f api
docker compose logs -f mongo
docker compose logs -f web
```

### Verificar la API

```bash
curl http://localhost:3000/health
curl https://taskflow-api-kwrr.onrender.com/health
```

### Diagnosticar incidentes en producción

1. Consultar la página pública de UptimeRobot.
2. Verificar el endpoint /health.
3. Revisar los logs del servicio en Render.
4. Comprobar las variables de entorno y la conexión a MongoDB Atlas.
5. Revisar el último despliegue en GitHub Actions y Vercel.

### Rollback

Si un despliegue introduce un error:

1. Identificar la última versión estable mediante los tags de GHCR y el historial de despliegues.
2. Restaurar una imagen estable del backend desde Render.
3. Restaurar un despliegue anterior del frontend desde Vercel, según las opciones disponibles.
4. Revertir los cambios problemáticos mediante un Pull Request para mantener main sincronizada con la versión corregida.
5. Verificar nuevamente el health check y las operaciones de la aplicación.

### Detener los servicios locales

```bash
docker compose down
```

El volumen de MongoDB se conserva al detener los servicios sin utilizar la opción -v.

## Autor

William Molina

Proyecto académico - Talendig.