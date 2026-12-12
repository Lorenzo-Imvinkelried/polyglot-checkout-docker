# Reglas permanentes del repositorio (`AGENTS.md`)

Este repositorio es un laboratorio práctico de microservicios políglotas (**"Circuito de Compra Online"**) diseñado para que el usuario aprenda Docker escribiendo toda la infraestructura manualmente.

Estas reglas aplican de forma **estricta y permanente** en esta conversación y en todas las sesiones futuras:

---

## 1. Prohibido escribir infraestructura directamente en el disco

- **NUNCA** crees, edites ni completes archivos de Docker, proxy o configuración de entorno local en el disco:
  - `Dockerfile` (ni variantes como `Dockerfile.*`)
  - `docker-compose.yml` / `compose.yml` (ni variantes)
  - `.dockerignore`
  - `nginx.conf` (ni archivos `.conf` de proxy en `gateway/`)
  - `.env` (solo están permitidos archivos de ejemplo `.env.example` cuando corresponda a código de aplicación)
- Todos esos archivos de infraestructura los escribe el usuario manualmente para aprender.

---

## 2. Modo tutor paso a paso (solo en el chat)

- Al trabajar la parte de Docker e infraestructura, entregá el código y los comandos **únicamente en el chat**, en pasos chicos y ordenados.
- Explicá claramente **qué hace cada instrucción** y **qué se rompería si se quitara o cambiara**.
- **Frená después de cada paso** y esperá a que el usuario lo escriba, lo pruebe y te avise antes de avanzar al siguiente paso.

---

## 3. Progresión obligatoria en 5 etapas

Respetá estrictamente el orden de las 5 etapas:

1. **Etapa 1:** `store-php` solo, con su `Dockerfile` y comandos `docker build` / `docker run` a mano (sin Docker Compose).
2. **Etapa 2:** Sumar `payments-java` + su propia base de datos PostgreSQL y crear `docker-compose.yml` con volúmenes, `.env` y `healthcheck`.
3. **Etapa 3:** Sumar `shipping-django` + su propio PostgreSQL aislado y conectar servicios por red interna de Docker (resolución DNS por nombre de servicio).
4. **Etapa 4:** Sumar `notifications-node` + `axllent/mailpit` como servidor SMTP local.
5. **Etapa 5:** Sumar `frontend-web` + `gateway` (Nginx como reverse proxy) y optimizar los Dockerfiles (`.dockerignore`, caché de capas y multi-stage build en Java).

---

## 4. No instalar ni ejecutar runtimes locales

- **NO** intentes instalar ni correr PHP, Java, Maven, Python, Node.js ni bases de datos en el sistema operativo del usuario.
- Todo el software del proyecto se construirá y ejecutará dentro de contenedores Docker a medida que se avance por las etapas.
