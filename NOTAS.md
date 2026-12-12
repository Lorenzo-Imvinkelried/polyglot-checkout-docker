# Mis notas de Docker

> Espacio personal para anotar conceptos, comandos y aprendizajes a medida que avanzo por las 5 etapas del laboratorio.

---

## Etapa 1 — `store-php` (Dockerfile, `docker build` y `docker run`)

### Conceptos clave aprendidos
- **Contenedores *stateless* vs *stateful*:**
  - Los contenedores de aplicación (APIs en PHP, Java, Django, Node) conviene que sean ***stateless*** (no guardar datos persistentes adentro del contenedor), porque un contenedor puede destruirse y recrearse en cualquier momento. El estado persistente se delega afuera (bases de datos, Redis, S3).
  - Los contenedores ***stateful*** (como PostgreSQL) necesitan **volúmenes** para no perder datos al recrearse.
- **Código vs `Dockerfile` vs Imagen vs Contenedor:**
  - **Código:** tu app común (funcionaría igual sin Docker si tuvieras el runtime instalado).
  - **`Dockerfile`:** la receta declarativa para empaquetar runtime + dependencias + código.
  - **Imagen (`docker build`):** paquete inmutable por capas guardado en el disco de Docker (incluye `vendor/` adentro, sin ensuciar la carpeta de Windows). Todavía no ejecuta la app.
  - **Contenedor (`docker run`):** una instancia viva corriendo a partir de esa imagen (recién acá se ejecuta el `CMD`).
- **`Dockerfile` vs CI (GitHub Actions):** CI automatiza pipelines ante eventos (`push`, `PR`) para testear/validar; `Dockerfile` define cómo empaquetar la app en una imagen portable. En producción trabajan juntos (CI testea → construye la imagen con `Dockerfile` → la sube a un registro).
- **Instrucciones del `Dockerfile` usadas en `store-php`:**
  - `FROM php:8.3-cli`: imagen base con Linux + PHP 8.3.
  - `RUN apt-get update && apt-get install -y unzip && rm -rf /var/lib/apt/lists/*`: instala `unzip` en tiempo de build (necesario para que Composer descomprima paquetes `.zip`) y limpia la caché de `apt`.
  - `COPY --from=composer:2 /usr/bin/composer /usr/bin/composer`: copia el binario oficial de Composer 2 desde otra imagen.
  - `WORKDIR /app`: define el directorio de trabajo dentro de la imagen.
  - `COPY . .`: copia los archivos del contexto de build hacia `/app`.
  - `RUN composer install --no-dev --no-interaction`: instala dependencias (`vendor/`) congeladas dentro de la imagen durante el build.
  - `ENV PORT=8001`: variable de entorno por defecto dentro de la imagen.
  - `EXPOSE 8001`: solo documenta el puerto interno; **NO** publica el puerto hacia Windows (para eso se necesita `-p` en `docker run`).
  - `CMD ["sh", "-c", "php -S 0.0.0.0:${PORT} -t public public/index.php"]`: comando que corre al iniciar el contenedor. Se usa `0.0.0.0` (y no `127.0.0.1`) para aceptar tráfico que llega desde fuera del contenedor.
- **Detalle de red observado en logs:** las peticiones desde Windows llegan al contenedor desde una IP tipo `172.17.0.1` (el gateway de la red `bridge` por defecto de Docker).
- **Línea base para comparar en Etapa 5:** la imagen `store-php:v1` pesó `755MB` en disco (`183MB` de contenido) y al detenerla salió con `Exited (137)` (señal `SIGKILL` tras el tiempo de espera porque `sh -c` no reenvió la señal `SIGTERM` al proceso hijo PHP).

### Comandos útiles usados y qué significa cada flag
- **`docker --version`**: verifica que la CLI de Docker está instalada y disponible en el `PATH`.
- **`docker build -t store-php:v1 ./services/store-php`**: construye la imagen a partir del `Dockerfile`.
  - `-t store-php:v1`: asigna nombre (`store-php`) y etiqueta/versión (`v1`).
  - `./services/store-php`: *build context* (carpeta base que se envía a Docker para buscar el `Dockerfile` y resolver `COPY`).
- **`docker images store-php`**: lista las imágenes locales filtradas por nombre.
- **`docker run -d --name store-php -p 8001:8001 store-php:v1`**: crea y arranca un contenedor desde la imagen.
  - `-d`: *detached* (corre en segundo plano sin bloquear la terminal).
  - `--name store-php`: asigna un nombre fijo al contenedor.
  - `-p 8001:8001`: mapea `PUERTO_HOST:PUERTO_CONTENEDOR` (Windows `8001` → contenedor `8001`).
  - `store-php:v1`: imagen y tag exactos a ejecutar.
- **`docker ps`**: muestra los contenedores **actualmente en ejecución**.
- **`docker ps -a`**: muestra **todos** los contenedores (activos y detenidos).
- **`docker logs store-php`**: muestra la salida estándar (`stdout`/`stderr`) del proceso que corre dentro del contenedor.
- **`docker stop store-php`**: detiene limpiamente un contenedor en ejecución (sigue existiendo como `Exited` y reservando su `--name`).
- **`docker rm store-php`**: elimina un contenedor detenido (la imagen `store-php:v1` sigue intacta).
- **Pruebas HTTP desde PowerShell (Windows):** usar `curl.exe` (con `.exe`) para evitar el alias de `Invoke-WebRequest`:
  - `curl.exe -i http://localhost:8001/health` → `200 OK` (`{"status":"ok"}`).
  - `curl.exe -i http://localhost:8001/products` → `200 OK` (catálogo de 3 productos).
  - `curl.exe -i -X POST http://localhost:8001/checkout -H "Content-Type: application/json" -d '{...}'` → `503` controlado porque `PAYMENTS_SERVICE_URL` todavía no está configurada.

### Errores encontrados y cómo los resolví
1. **Docker no reconocido / falla instalador en Windows 10 (`VirtualMachinePlatform`):**
   - *Causa:* la característica de Windows "Plataforma de máquina virtual" no estaba activada y la instalación por usuario no tenía permisos de administrador para activarla.
   - *Solución:* habilitar WSL 2 + Plataforma de máquina virtual desde PowerShell como Administrador, reiniciar e instalar Docker Desktop en modo administrador (*All-users*).
2. **`wsl --update` falló con *"El servicio especificado no existe como servicio instalado"*:**
   - *Causa:* el servicio `wuauserv` (Windows Update) no estaba presente en el sistema y `wsl --update` intentaba bajar el kernel vía Windows Update.
   - *Solución:* usar `wsl --update --web-download` (o el instalador `.x64.msi` desde GitHub Releases de Microsoft WSL).
3. **`dockerfile parse error on line 4: COPY requires at least two arguments`:**
   - *Causa:* la instrucción `COPY --from=composer:2 /usr/bin/composer /usr/bin/composer` estaba dividida en 3 líneas sin barra invertida `\`.
   - *Solución:* escribir toda la instrucción `COPY` en una sola línea.
4. **Typo `--nod-dev` en `composer install`:**
   - *Causa:* flag mal escrita (`--nod-dev` en vez de `--no-dev`).
   - *Solución:* corregir a `RUN composer install --no-dev --no-interaction`.

---

## Etapa 2 — `payments-java` + PostgreSQL + Docker Compose

- **Conceptos clave (volúmenes, `.env`, `healthcheck`, `depends_on`):**
  -
- **Comandos útiles:**
  -
- **Errores encontrados y cómo los resolví:**
  -

---

## Etapa 3 — `shipping-django` + PostgreSQL aislado + Redes internas

- **Conceptos clave (redes bridge, DNS por nombre de servicio, migraciones):**
  -
- **Comandos útiles:**
  -
- **Errores encontrados y cómo los resolví:**
  -

---

## Etapa 4 — `notifications-node` + Mailpit

- **Conceptos clave (integración con imágenes de terceros, SMTP en red interna):**
  -
- **Comandos útiles:**
  -
- **Errores encontrados y cómo los resolví:**
  -

---

## Etapa 5 — `frontend-web` + Nginx Gateway + Optimización

- **Conceptos clave (reverse proxy, `.dockerignore`, caché de capas, multi-stage build):**
  -
- **Comandos útiles:**
  -
- **Errores encontrados y cómo los resolví:**
  -
