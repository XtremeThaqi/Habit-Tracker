# the API for Render: nginx and PHP in one image
FROM php:8.4-fpm-bookworm

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates nginx unzip \
    && docker-php-ext-install -j"$(nproc)" bcmath opcache pdo_mysql \
    && rm -rf /var/lib/apt/lists/* /etc/nginx/sites-enabled/default

# the logs go to Render, and TiDB has a certificate that the system knows
ENV APP_ENV=production \
    APP_DEBUG=false \
    LOG_CHANNEL=stderr \
    CACHE_STORE=file \
    DB_CONNECTION=mysql \
    MYSQL_ATTR_SSL_CA=/etc/ssl/certs/ca-certificates.crt

RUN mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"
COPY deploy/php.ini /usr/local/etc/php/conf.d/habit.ini
COPY deploy/php-fpm.conf /usr/local/etc/php-fpm.d/zz-habit.conf
COPY deploy/nginx.conf /etc/nginx/nginx.conf.template
COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer
WORKDIR /var/www/html

# the packages first, so a change in the code doesn't load them again
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --prefer-dist --no-scripts --no-autoloader

COPY . .
RUN mkdir -p bootstrap/cache storage/framework/cache/data storage/framework/sessions \
        storage/framework/views storage/logs \
    && composer dump-autoload --no-dev --optimize \
    && chown -R www-data:www-data storage bootstrap/cache

EXPOSE 10000
CMD ["sh", "deploy/start.sh"]
