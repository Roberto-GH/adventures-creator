# Adventures Creator

Aplicación que transforma fotos de viajes en ilustraciones estilo anime usando agentes de IA. El usuario sube imágenes, los agentes analizan la ubicación, generan una ilustración anime y buscan puntos de interés cercanos.

## Arquitectura

```
┌─────────────────┐       ┌──────────────────────┐       ┌─────────────┐
│  Frontend       │──────▶│  Backend (Spring)     │──────▶│  PostgreSQL │
│  Astro + Tailwind│       │  Google ADK Agents    │       └─────────────┘
└─────────────────┘       │                      │
                          │  ┌────────────────┐  │       ┌─────────────┐
                          │  │ Image Analyzer │  │──────▶│  S3 / Local │
                          │  │ Picture Creator│  │       └─────────────┘
                          │  │ POI Agent      │  │
                          │  │ Title Generator│  │
                          │  └────────────────┘  │
                          └──────────────────────┘
```

**Flujo:**
1. Usuario sube fotos → `POST /api/v1/adventures`
2. Agente analiza imagen (ubicación + descripción)
3. En paralelo: genera ilustración anime + busca puntos de interés
4. Genera título para la aventura
5. Retorna adventure con pictures procesadas

## Proyectos

| Carpeta | Descripción |
|---------|-------------|
| `adventures-creator` | Frontend (Astro 6 + Tailwind 4) |
| `adventure-picture-agent` | Backend (Spring Boot 4 + Google ADK) |
| `adventures-db` | Docker Compose para PostgreSQL |

---

## Desarrollo Local

### Requisitos

- Node.js 22+
- JDK 21 (Amazon Corretto)
- Docker
- pnpm

### 1. Base de datos

```bash
cd adventures-db
docker compose up -d
```

### 2. Backend

```bash
cd adventure-picture-agent
.\gradlew.bat bootRun "-Dorg.gradle.java.home=C:\Program Files\Amazon Corretto\jdk21.0.3_9" --args="--spring.profiles.active=dev"
```

### 3. Frontend

```bash
cd adventures-creator
pnpm install
pnpm dev
```

Frontend: http://localhost:4321 | Backend: http://localhost:8080

### Variables de entorno (dev)

| Variable | Descripción | Default |
|----------|-------------|---------|
| `GOOGLE_API_KEY` | API key de Google AI Studio (Gemini) | — |
| `DB_URL` | URL de PostgreSQL | `jdbc:postgresql://localhost:5432/adventures` |
| `DB_USERNAME` | Usuario BD | `roberto` |
| `DB_PASSWORD` | Contraseña BD | `roberto` |

**Frontend** (`.env`):

| Variable | Descripción | Default |
|----------|-------------|---------|
| `PUBLIC_API_BASE` | URL base de la API | `http://localhost:8080/api/v1` |
| `PUBLIC_API_HOST` | Host del backend (para imágenes) | `http://localhost:8080` |

---

## Desarrollo Local con Ollama (LLM local)

Usa Gemma 4 via Ollama para análisis/POI/título. La generación de imágenes sigue usando Gemini.

```bash
ollama pull gemma4:e2b
.\gradlew.bat bootRun "-Dorg.gradle.java.home=C:\Program Files\Amazon Corretto\jdk21.0.3_9" --args="--spring.profiles.active=dev,local"
```

| Variable | Descripción | Default |
|----------|-------------|---------|
| `GOOGLE_API_KEY` | Requerido (generación de imágenes) | — |
| `ollama.base-url` | URL de Ollama | `http://localhost:11434` |
| `ollama.model` | Modelo a usar | `gemma4:e2b` |

---

## Producción

### Infraestructura (Terraform)

```bash
cd adventure-picture-agent/infra
terraform init
terraform apply
```

Crea el bucket S3 con acceso público de lectura para las imágenes.

### Backend

```bash
.\gradlew.bat bootRun --args="--spring.profiles.active=prod"
```

### Variables de entorno (prod)

| Variable | Descripción |
|----------|-------------|
| `GOOGLE_API_KEY` | API key de Google AI Studio |
| `DB_URL` | URL de PostgreSQL en producción |
| `DB_USERNAME` | Usuario BD |
| `DB_PASSWORD` | Contraseña BD |
| `AWS_S3_BUCKET` | Nombre del bucket S3 |
| `AWS_REGION` | Región AWS |
| `AWS_ACCESS_KEY_ID` | Credenciales AWS |
| `AWS_SECRET_ACCESS_KEY` | Credenciales AWS |

### Frontend

```bash
cd adventures-creator
pnpm build
```

Actualizar `.env` con las URLs de producción antes del build.

---

## Profiles del Backend

| Profile | Storage | LLM | Uso |
|---------|---------|-----|-----|
| `dev` | Local filesystem | Gemini | Desarrollo |
| `dev,local` | Local filesystem | Ollama + Gemini (imágenes) | Desarrollo con LLM local |
| `prod` | AWS S3 | Gemini | Producción |
