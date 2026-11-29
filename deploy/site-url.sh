#!/bin/sh
set -eu

site_url=${SITE_URL:-https://anzhelafedorenko.ru}
site_url=${site_url%/}
if ! printf '%s\n' "$site_url" | grep -Eq '^https://[a-zA-Z0-9]([a-zA-Z0-9.-]*[a-zA-Z0-9])?$'; then
    echo 'Set SITE_URL to the public HTTPS origin, for example https://example.ru' >&2
    exit 1
fi

find /usr/share/nginx/html -type f \( -name '*.html' -o -name sitemap.xml -o -name robots.txt \) \
    -exec sed -i "s|https://poetessa.invalid|$site_url|g" {} +
