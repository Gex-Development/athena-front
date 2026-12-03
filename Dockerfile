FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG VITE_CHATWOOT_URL=""
ARG VITE_CHATWOOT_CONTA=""
ENV VITE_CHATWOOT_URL=$VITE_CHATWOOT_URL VITE_CHATWOOT_CONTA=$VITE_CHATWOOT_CONTA
RUN npm run build

FROM nginx:1.29-alpine
ARG VITE_CHATWOOT_URL=""
COPY nginx.conf /etc/nginx/conf.d/default.conf
RUN origem="$(printf '%s' "$VITE_CHATWOOT_URL" | tr -d '\r\n' | sed -E 's/^[[:space:]]+//; s/[[:space:]]+$//; s#^(https?://[^/]+).*$#\1#')" \
    && if [ -n "$origem" ] && ! printf '%s' "$origem" | grep -Eq '^https?://[A-Za-z0-9.-]+(:[0-9]+)?$'; then \
        echo "VITE_CHATWOOT_URL inválida: use http(s)://host[:porta] em minúsculas, com ou sem caminho" >&2; exit 1; \
    fi \
    && sed -i "s#__ORIGEM_CHATWOOT__#$origem#" /etc/nginx/conf.d/default.conf \
    && nginx -t
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
