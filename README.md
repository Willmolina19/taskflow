# TaskFlow

[![CI](https://github.com/Willmolina19/taskflow/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Willmolina19/taskflow/actions/workflows/ci.yml)
[![CD](https://github.com/Willmolina19/taskflow/actions/workflows/cd.yml/badge.svg?branch=main)](https://github.com/Willmolina19/taskflow/actions/workflows/cd.yml)

Aplicación fullstack para la gestión de tareas con Docker y pipelines CI/CD.

## Tecnologías

- Frontend: React, Vite y Nginx.
- Backend: Node.js, Express y Mongoose.
- Base de datos: MongoDB 7.
- Contenedores: Docker y Docker Compose.
- Pruebas: Vitest.
- Calidad de código: ESLint.
- Automatización: GitHub Actions.
- Registro de imágenes: GitHub Container Registry (GHCR).

## Requisitos previos

- Docker Desktop.
- Docker Compose.
- Git.

## Instalación

Clonar el repositorio:

```bash
git clone https://github.com/Willmolina19/taskflow.git
cd taskflow
```

Crear el archivo de configuración en PowerShell:

```powershell
Copy-Item .env.example .env
```

Configurar MONGO_USER y MONGO_PASSWORD en el archivo .env.

Construir e iniciar los servicios:

```bash
docker compose up -d --build
docker compose ps
```

## Servicios

- Frontend: http://localhost:8080
- API: http://localhost:3000
- Health check: http://localhost:3000/health

## Pipeline CI

Se ejecuta al abrir o actualizar un Pull Request hacia main
y al realizar un push a main.

Incluye tres jobs:

- api: instalación de dependencias, lint y pruebas.
- web: instalación de dependencias, lint, pruebas y build.
- docker: construcción de imágenes después de aprobar api y web.

La rama main está protegida mediante checks obligatorios.
Los cambios deben incorporarse mediante Pull Requests.

## Pipeline CD

Se ejecuta con pushes a main y tags de versión v*.*.*.

Publica las imágenes:

- ghcr.io/willmolina19/taskflow-api
- ghcr.io/willmolina19/taskflow-web

Los tags generados incluyen:

- latest
- sha-<commit>
- 1.0.0
- 1.0

La autenticación utiliza GITHUB_TOKEN con permisos de escritura
sobre packages, sin almacenar credenciales personales.

La variable VITE_API_URL configura la dirección de la API
durante la construcción del frontend.

## Pruebas locales

```bash
npm --prefix api run lint
npm --prefix api test
npm --prefix web run lint
npm --prefix web test
npm --prefix web run build
```

## Autor

William Molina

Proyecto académico - Talendig.
