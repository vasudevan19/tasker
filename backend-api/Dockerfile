# Stage 1: Install production PHP dependencies
FROM composer:2 AS vendor

WORKDIR /app

COPY composer.json composer.lock ./
RUN composer install \
    --no-dev \
    --prefer-dist \
    --no-interaction \
    --no-progress \
    --no-scripts \
    --optimize-autoloader

# Stage 2: PHP-FPM + Nginx runtime
FROM php:8.3-fpm-alpine

WORKDIR /var/www

RUN apk add --no-cache \
    nginx \
    supervisor \
    libzip \
    icu-libs \
    oniguruma \
    && apk add --no-cache --virtual .build-deps \
        $PHPIZE_DEPS \
        libzip-dev \
        icu-dev \
        oniguruma-dev \
    && docker-php-ext-install -j"$(nproc)" \
        pdo_mysql \
        zip \
        intl \
        mbstring \
        opcache \
    && apk del .build-deps

RUN cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" && { \
      echo "opcache.enable=1"; \
      echo "opcache.validate_timestamps=0"; \
      echo "opcache.memory_consumption=128"; \
      echo "opcache.max_accelerated_files=10000"; \
    } > "$PHP_INI_DIR/conf.d/opcache.ini"

COPY --chown=www-data:www-data --from=vendor /app/vendor /var/www/vendor
COPY --chown=www-data:www-data . /var/www
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

RUN composer dump-autoload --classmap-authoritative --no-dev \
    && php artisan package:discover --ansi \
    && mkdir -p /run/nginx /var/log/supervisor storage/framework/{cache/data,sessions,testing,views} storage/logs bootstrap/cache \
    && chown -R www-data:www-data /var/www/storage /var/www/bootstrap/cache \
    && chmod -R 775 /var/www/storage /var/www/bootstrap/cache

COPY nginx.conf /etc/nginx/http.d/default.conf

RUN { \
      echo "[supervisord]"; \
      echo "nodaemon=true"; \
      echo "user=root"; \
      echo "[program:php-fpm]"; \
      echo "command=/usr/local/sbin/php-fpm -F"; \
      echo "autostart=true"; \
      echo "autorestart=true"; \
      echo "[program:nginx]"; \
      echo "command=/usr/sbin/nginx -g 'daemon off;'"; \
      echo "autostart=true"; \
      echo "autorestart=true"; \
    } > /etc/supervisord.conf

EXPOSE 8000

CMD ["/usr/bin/supervisord", "-c", "/etc/supervisord.conf"]