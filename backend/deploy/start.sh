#!/bin/sh
# Starts the API on Render. The migrations run next to it, so it also starts when the database doesn't answer.
set -u

sed "s/__PORT__/${PORT:-10000}/" /etc/nginx/nginx.conf.template > /etc/nginx/nginx.conf

# as the user of PHP, or PHP can't write in the files that this makes
artisan() {
    setpriv --reuid=www-data --regid=www-data --init-groups php artisan "$@" --no-interaction
}

prepare() {
    artisan migrate --force || echo "[start] The migrations failed. Check the DB_ values and deploy again."
    artisan demos:delete || echo "[start] The old demos are still there."
    artisan sanctum:prune-expired || echo "[start] The old logins are still there."
}

php-fpm --daemonize
prepare &
exec nginx -g 'daemon off;'
