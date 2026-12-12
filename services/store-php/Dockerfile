FROM php:8.3-cli

RUN apt-get update && apt-get install -y unzip && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app

COPY . .

RUN composer install --no-dev --no-interaction

ENV PORT=8001

EXPOSE 8001

CMD ["sh", "-c", "php -S 0.0.0.0:${PORT} -t public public/index.php"]