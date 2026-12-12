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

### Conceptos clave (volúmenes, `.env`, `healthcheck`, `depends_on`)
- **Docker Compose (`docker-compose.yml`):** permite declarar y levantar múltiples contenedores, redes internas y volúmenes juntos con un solo comando (`docker compose up`), en lugar de encadenar varios `docker run` a mano.
- **Archivo `.env` en la raíz:** Docker Compose lee automáticamente `.env` ubicado junto a `docker-compose.yml` para reemplazar `${VARIABLE}`. Así evitamos hardcodear contraseñas en el YAML y mantenemos una sola fuente de verdad entre PostgreSQL (`POSTGRES_*`) y la app Java (`DB_*`). Nunca se sube `.env` a Git (va en `.gitignore`).
- **Volumen nombrado (`payments-db-data:/var/lib/postgresql/data`):** desacopla los datos de PostgreSQL del ciclo de vida del contenedor. Aunque borres los contenedores con `docker compose down`, los registros de la tabla `payments` sobreviven.
- **Resolución DNS interna automática:** todos los servicios del mismo Compose se alcanzan usando el **nombre del servicio** (`DB_HOST=payments-db`, `PAYMENTS_SERVICE_URL=http://payments-java:8080`). Usar `localhost` entre contenedores fallaría porque cada contenedor es su propia red aislada.
- **`healthcheck` + `depends_on` con `condition: service_healthy`:** un `depends_on` simple solo espera a que el proceso arranque, no a que la base o la API acepten conexiones. Con `healthcheck` (`pg_isready` en Postgres y `curl -f /health` en Java/PHP) + `service_healthy`, `payments-java` espera a que Postgres esté realmente listo y `store-php` espera a `payments-java`.
- **`CMD ["java", "-jar", ...]` (forma exec):** corre Java como PID 1 para recibir `SIGTERM` limpiamente al frenar el contenedor, cerrando conexiones a la DB sin `Exited (137)`.
- **Single-stage en Java (provisorio):** en esta etapa `payments-java` usa `maven:3.9-eclipse-temurin-21` en una sola etapa; en la Etapa 5 se optimizará con **multi-stage build** para no dejar Maven ni el JDK en la imagen final.

### Comandos útiles
- **`docker compose up --build -d`**: construye las imágenes definidas con `build:` y levanta todos los servicios en segundo plano respetando el orden de `healthcheck`.
- **`docker compose ps`**: muestra estado (`Up (healthy)` / `starting` / `unhealthy`) y puertos mapeados de los servicios del Compose.
- **`docker compose logs -f payments-java`**: sigue en tiempo real los logs de un servicio específico (`Ctrl + C` sale sin detener el contenedor).
- **`docker compose down`**: detiene y elimina contenedores y red del proyecto, pero **conserva los volúmenes nombrados** (los datos de PostgreSQL siguen intactos). *(Ojo: `docker compose down -v` sí borra los volúmenes y vacía la base).*
- **`docker volume ls`**: lista los volúmenes administrados por Docker (permite confirmar que `polyglot-checkout-docker_payments-db-data` sigue existiendo aunque no haya contenedores corriendo).
- **`docker compose up -d`** *(sin `--build`)*: recrea y levanta contenedores reutilizando las imágenes ya construidas (mucho más rápido cuando no cambiaste código ni Dockerfiles).

### Errores encontrados y cómo los resolví
1. **`.env` creado inicialmente dentro de `services/payments-java/.env`:**
   - *Causa:* Docker Compose solo carga automáticamente `.env` desde la misma carpeta raíz que `docker-compose.yml`.
   - *Solución:* mover `.env` a la raíz del repositorio y agregar `.env` / `**/.env` al `.gitignore`.

---

## Etapa 3 — `shipping-django` + PostgreSQL aislado + Redes internas

### Conceptos clave (redes bridge, DNS por nombre de servicio, migraciones)
- **Aislamiento real con múltiples redes (`networks:`):** en lugar de meter todos los contenedores en una sola red plana, separamos 3 redes bridge internas:
  - `checkout-net`: comunicación entre microservicios (`store-php` ↔ `payments-java` ↔ `shipping-django`).
  - `payments-db-net`: red privada exclusiva entre `payments-java` y `payments-db`.
  - `shipping-db-net`: red privada exclusiva entre `shipping-django` y `shipping-db`.
- **DNS interno automático por red:** Docker resuelve el nombre de cada servicio a su IP interna **solo dentro de las redes que comparte**. Así `shipping-django` resuelve `payments-java` y `shipping-db`, pero no puede ni resolver ni alcanzar `payments-db` (`Name or service not known`).
- **Base de datos por microservicio (*Database per Service*):** `payments-db` y `shipping-db` tienen contenedores, redes, credenciales y volúmenes completamente independientes (`payments-db-data` y `shipping-db-data`).
- **Imagen `python:3.12-slim` + variables de Python:**
  - `PYTHONDONTWRITEBYTECODE=1` evita generar `.pyc` innecesarios.
  - `PYTHONUNBUFFERED=1` asegura que los logs salgan en tiempo real en `docker compose logs`.
  - `pip install --no-cache-dir` reduce el tamaño de la imagen al no guardar la caché de descarga.
- **Migraciones al arranque + `exec` como PID 1:** `python manage.py migrate --noinput && exec gunicorn ...` garantiza que las tablas existan antes de servir tráfico y que Gunicorn reciba `SIGTERM` limpiamente (evitando `Exited (137)`).
- **Healthcheck sin `curl`:** `python:3.12-slim` no trae `curl`; usar `["CMD", "python", "-c", "import urllib.request; ..."]` resuelve el healthcheck con el propio runtime sin instalar herramientas extra.

### Comandos útiles
- **`docker network ls`**: lista las redes Docker creadas (incluidas `checkout-net`, `payments-db-net` y `shipping-db-net`).
- **`docker compose exec <servicio> <comando>`**: ejecuta un comando puntual adentro de un contenedor que ya está corriendo (útil para probar DNS, correr comandos de Django o depurar).
- **Prueba de DNS y aislamiento en vivo:**
  - `docker compose exec shipping-django python -c "import socket; print(socket.gethostbyname('payments-java'))"` → devuelve IP interna en `checkout-net`.
  - `docker compose exec shipping-django python -c "import socket; print(socket.gethostbyname('payments-db'))"` → falla con `Name or service not known` (aislamiento confirmado).

### Errores encontrados y cómo los resolví
1. **`400 Bad Request: Los campos order_id y customer_email son obligatorios` al llamar de Java a Django:**
   - *Causa:* Spring Boot 3 `RestClient` (con `SimpleClientHttpRequestFactory`) enviaba el JSON con `Transfer-Encoding: chunked` sin cabecera `Content-Length`. Django sobre Gunicorn (WSGI) usa `CONTENT_LENGTH` para leer `request.body`; al no recibirlo, leyó `0` bytes (`{}`).
   - *Solución:* serializar el payload a `byte[]` con `ObjectMapper` y enviar `.contentLength(jsonBytes.length)` explícito en `PaymentService.java`, luego reconstruir únicamente `payments-java` (`docker compose up --build -d payments-java`).

---

## Etapa 4 — `notifications-node` + Mailpit

### Conceptos clave (integración con imágenes de terceros, SMTP en red interna)
- **Imagen `node:20-alpine`:** versión liviana sobre Alpine Linux (~135MB frente a ~1GB de `node:20`), ideal para dependencias JavaScript puras (`express`, `nodemailer`, `dotenv`).
- **`CMD ["node", "src/index.js"]` en lugar de `["npm", "start"]`:** correr `node` directo como PID 1 evita un proceso padre innecesario y asegura apagado limpio con `SIGTERM` (sin morir por `Exited 137`).
- **Servicios de infraestructura listos para usar (`axllent/mailpit`):** en lugar de usar un servidor SMTP real (Gmail/SendGrid) en desarrollo, levantamos un contenedor Mailpit que captura los correos en el puerto interno `1025` (SMTP) y ofrece una bandeja web local en `http://localhost:8025`.
- **Exposición mínima de puertos:** solo publicamos `8025` (Web UI) hacia Windows; el puerto `1025` (SMTP) permanece privado dentro de `notifications-net`, accesible únicamente por `notifications-node`.
- **Healthchecks nativos sin `curl`:**
  - `mailpit`: usa su propio subcomando `["CMD", "/mailpit", "readyz"]`.
  - `notifications-node`: aprovecha `fetch` nativo de Node 20 (`node -e "fetch(...)"`) sin instalar paquetes extra en Alpine.

### Comandos útiles
- **`docker compose up --build -d`**: construye `notifications-node`, descarga `axllent/mailpit` y recrea `payments-java` con `NOTIFICATIONS_SERVICE_URL` sin reconstruir Java ni Python.
- **`docker compose ps`**: confirma los **7 contenedores** en estado `(healthy)`.
- **Bandeja web local:** abrir `http://localhost:8025` en el navegador para inspeccionar los correos HTML y texto capturados por Mailpit.

### Errores encontrados y cómo los resolví
- *(A completar si surge alguno durante las pruebas de Etapa 4)*

---

## Etapa 5 — `frontend-web` + Nginx Gateway + Optimización

### Conceptos clave (reverse proxy, `.dockerignore`, caché de capas, multi-stage build)
- **Reverse Proxy con Nginx (`gateway/nginx.conf`):** unifica el frontend y todas las APIs bajo un solo origen (`http://localhost:8088`), eliminando problemas de CORS y evitando exponer directamente los 4 microservicios backend hacia el host.
- **Barra final `/` en `proxy_pass`:** `proxy_pass http://store-php:8001/;` recorta el prefijo `/api/store/` antes de reenviar; omitir esa `/` reenviaría `/api/store/products` intacto causando `404 Not Found`.
- **Volumen nombrado vs Bind Mount (`:ro`):**
  - *Volumen nombrado* (`payments-db-data:/var/lib/postgresql/data`): lo administra Docker para persistir datos de bases de datos.
  - *Bind mount* (`./gateway/nginx.conf:/etc/nginx/conf.d/default.conf:ro`): enlaza un archivo puntual del host dentro del contenedor; `:ro` (*read-only*) impide que el contenedor lo modifique.
- **Healthcheck en Alpine Nginx (`127.0.0.1` vs `localhost`):** BusyBox `wget` en Alpine puede resolver `localhost` a IPv6 (`::1`) mientras `listen 80;` escucha en IPv4; usar `http://127.0.0.1/health` evita falsos `unhealthy`.
- **Dependencias de arranque en Nginx:** Nginx valida los hostnames de `proxy_pass` al iniciar; `depends_on` hacia `frontend-web`, `store-php` y `shipping-django` evita errores `host not found in upstream`.
- **`.dockerignore` en cada servicio:** excluye `.env*`, `README.md`, `.git`, `vendor/`, `target/`, `node_modules/`, `__pycache__/` del *build context* para no hornear secretos en la imagen ni invalidar la caché al editar docs.
- **Caché de capas (ordenar de lo más estable a lo más cambiante):** copiar primero el manifiesto (`composer.json`, `requirements.txt`, `package.json`, `pom.xml`), instalar dependencias (`composer install`, `pip install`, `npm install`, `mvn dependency:go-offline`), y recién después copiar el código fuente (`COPY . .` / `COPY src ./src`). Así modificar código reutiliza la capa `CACHED` de librerías.
- **Multi-stage build en Java (`payments-java`):**
  - Etapa 1 (`FROM maven:3.9-eclipse-temurin-21 AS builder`): compila y empaqueta `payments-service.jar`.
  - Etapa 2 (`FROM eclipse-temurin:21-jre-alpine`): imagen final limpia que copia únicamente `app.jar` con `COPY --from=builder`, descartando Maven, JDK, caché `.m2` y código fuente (reduciendo `1.06GB` a una fracción).
  - Al cambiar a JRE Alpine, el healthcheck pasa de `curl` a `wget -q --spider http://127.0.0.1:${PAYMENTS_PORT}/health`.
- **`exec` en `store-php`:** `exec php -S ...` convierte a PHP en PID 1 para responder a `SIGTERM` limpiamente (evita `Exited 137`).
- **Comparativa medida en vivo (antes vs después de optimizar):**
  - `payments-java`: **`1.06 GB` (`358 MB` contenido) → `385 MB` (`119 MB` contenido)** — **−64% en disco (~675 MB ahorrados) y −67% en contenido**, eliminando Maven, JDK, caché `.m2` y código fuente de la imagen final.
  - Resto de imágenes con caché de capas y `.dockerignore` activos: `store-php: 755MB`, `shipping-django: 260MB`, `notifications-node: 213MB`, `frontend-web: 73.6MB`.
  - **Estado final verificado:** los **9 contenedores** corriendo en `healthy`, con únicamente `gateway` (`:8088`) y `mailpit` (`:8025`) publicados al host.

### Comandos útiles
- **`docker compose up --build -d`**: reconstruye y levanta los **9 contenedores** completos (solo `gateway:8088` y `mailpit:8025` expuestos al host).
- **`docker images --filter "reference=polyglot-checkout-docker-*"`**: compara el peso de todas las imágenes propias antes y después de optimizar.
- **`docker image prune`**: limpia imágenes huérfanas (`<none>`) que quedaron de builds anteriores tras optimizar.

### Errores encontrados y cómo los resolví
1. **Indentación en `docker-compose.yml` al editar `healthcheck.test` de `payments-java`:**
   - *Causa:* `test:` tenía 12 espacios mientras `interval:` tenía 6 espacios (YAML exige alineación exacta de claves hermanas).
   - *Solución:* alinear `test:` exactamente a 6 espacios junto con `interval:`.
