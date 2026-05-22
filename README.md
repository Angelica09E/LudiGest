# LudiGest

Proyecto React + Vite conectado a una API REST en Python/Flask con base de datos MySQL/MariaDB en XAMPP.

## Base De Datos

La API Python se conecta a XAMPP usando estos valores por defecto:

```txt
Servidor: localhost
Puerto: 3306
Base de datos: ludigest
Usuario: root
Contrasena:
Driver ODBC: MariaDB ODBC 3.2 Driver
```

La estructura SQL de referencia esta en:

```txt
python_api/schema.sql
```

La API tambien crea la base de datos y las tablas automaticamente al iniciar.

Llaves primarias usadas:

- `alumnos.matricula`
- `juegos.codigo`
- `prestamos.folio`

## Ejecutar El Proyecto

Primero inicia Apache y MySQL desde XAMPP.

Instala las dependencias de Python:

```bash
py -m pip install -r python_api/requirements.txt
```

En una terminal inicia la API Flask:

```bash
npm run dev:api
```

En otra terminal inicia React:

```bash
npm run dev
```

Vite redirige `/api` a `http://localhost:5000`, asi que React queda conectado a Flask.

## Docker En Google Cloud

Este proyecto ya incluye las recetas equivalentes al ejemplo del profesor, adaptadas a React + Vite:

- Base de datos: [python_api/schema.sql](python_api/schema.sql)
- Backend Flask: [python_api/Dockerfile](python_api/Dockerfile)
- Frontend React: [Dockerfile.frontend](Dockerfile.frontend)
- Orquestador: [docker-compose.yml](docker-compose.yml)

La IP externa configurada para el frontend es:

```txt
TU_IP_PUBLICA
```

En la VM de Google Cloud instala Docker y Git:

```bash
sudo apt-get update
sudo apt-get install docker.io docker-compose-v2 git -y
sudo usermod -aG docker $USER
```

Cierra y vuelve a abrir la terminal SSH para que el grupo `docker` se aplique. Luego clona tu proyecto y ejecuta:

```bash
docker compose up -d --build
```

El sitio quedara disponible en:

```txt
http://TU_IP_PUBLICA
```

La API Flask quedara disponible en:

```txt
http://TU_IP_PUBLICA:5000/api/health
```

## Scripts

- `npm run dev`: frontend React
- `npm run dev:api`: API Python/Flask + XAMPP
- `npm run build`: compilar frontend
- `npm run lint`: revisar codigo

## Endpoints Principales

- `GET /api/health`
- `GET /api/bootstrap`
- `POST /api/login`
- `GET /api/students`
- `GET /api/students/:id`
- `POST /api/students`
- `PUT /api/students/:id`
- `DELETE /api/students/:id`
- `GET /api/games`
- `GET /api/games/:id`
- `POST /api/games`
- `PUT /api/games/:id`
- `DELETE /api/games/:id`
- `GET /api/loans`
- `GET /api/loans/:id`
- `POST /api/loans`
- `PUT /api/loans/:id/return`
- `DELETE /api/loans/:id`

## Credenciales Iniciales

- Usuario: `13DPR2475A`
- Contrasena: `MELCHOR2475`
