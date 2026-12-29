#!/bin/sh
# Starts the API on Render. The migrations run next to it, so it also starts when the database doesn't answer.
set -u

sed "s/__PORT__/${PORT:-10000}/" /etc/nginx/nginx.conf.template > /etc/nginx/nginx.conf

migrate() {
    # as the user of PHP, or PHP can't write in the files that this makes
    setpriv --reuid=www-data --regid=www-data --init-groups php artisan migrate --force --no-interaction \
        || echo "[start] The migrations failed. Check the DB_ values and deploy again."
}

php-fpm --daemonize
migrate &
exec nginx -g 'daemon off;'
