#Stage 1: Build the application
FROM composer:2 AS builder

WORKDIR /app

COPY composer.json composer.lock ./

RUN composer install --no-dev \
    --prefer-dist \
    --optimize-autoloader \
    --no-scripts \
    --no-interaction

#Stage 2: Runtime
FROM php:8.3-fpm-alpine

WORKDIR /var/www

RUN apk add --no-cache \
    libzip \
    && apk add --no-cache --virtual .build-deps \
        $PHPIZE_DEPS \
        libzip-dev \
    && docker-php-ext-install pdo_mysql zip \
    && apk del .build-deps

COPY --from=builder /app/vendor ./vendor

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

COPY . /var/www

RUN composer dump-autoload --optimize --no-dev && \
    php artisan package:discover --ansi \
    && php artisan config:clear

EXPOSE 8000

CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000"]

















# FROM php:8.3-fpm as builder

# # Install system dependencies
# RUN apt-get update && apt-get install -y \
#     git unzip curl libzip-dev \
#     && docker-php-ext-install pdo pdo_mysql zip

# # Install Composer
# COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# WORKDIR /var/www

# # COPY composer.json
# COPY composer.json composer.lock ./

# RUN composer install --no-dev --optimize-autoloader --no-scripts --no-interaction

# # Copy the rest of the application code
# COPY . /var/www

# # Expose port for the application
# EXPOSE 8000

# RUN composer dump-autoload --optimize --no-dev

# # Command to run the application
# CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000"]
