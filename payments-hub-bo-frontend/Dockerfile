# Antes de ejecutar el build y construir la imagen final, considere crear/actualizar
# el archivo .dockerignore para excluir los elementos deseados, incluyendo tipos de
# archivos (segun extension o patron en sus nombres) a ser compartidos mediante algun
# PV (Persistent Volume).
# La construccion se llevara a cabo en etapas (stages) para obtener una imagen mas ligera
# para almacenar en registry y desplegar mas eficientemente en entornos de ejecucion.
#
# Nota: Se sugiere usar misma imagen base en distintas etapas que requieran la misma herramienta
FROM node:22.23-alpine4.24@sha256:0e1754758c2df4cfa3e68d59e2e1b7374bb7fd9ea6328eaaacf15cc934af8202 AS deps

ENV TZ=America/Santo_Domingo

# Crear directorio para app
WORKDIR /app

# Copiar archivos para instalar dependencias
COPY package*.json ./
COPY .npmrc ./

# Evitar errores de TLS: Manejar certificados de seguridad durante el build o runtime
# Copiar el certificado localmente a la imagen Docker en una ruta confiable
COPY ./tools-certs/zscaler-ca-bundle.pem /usr/local/share/ca-certificates/
# Indicar ca-certs personalizados para Node.js
ENV NODE_EXTRA_CA_CERTS=/usr/local/share/ca-certificates/zscaler-ca-bundle.pem

# Crear el directorio de certificados, es probable que estructura no exista en este punto
RUN --mount=type=cache,target=/var/cache/apk mkdir -p /etc/ssl/certs \
# Agregar certificados CA a certificados principales, de lo contrario puede fallar el acceso recursos de red
  && cat /usr/local/share/ca-certificates/zscaler-ca-bundle.pem >> /etc/ssl/certs/ca-certificates.crt \
  && apk add --no-cache openssl ca-certificates \
# Actualizar certificados CA del sistema
  && update-ca-certificates

# Agregar herramientas de desarrollo del SO para instalar dependencias como
# paso previo; notar flag --update para actualizar repo de paquetes y PATH
RUN --mount=type=cache,target=/var/cache/apk \
  apk add --no-cache --virtual --update build-base busybox-extras libc6-compat npm \
  python3 py3-setuptools tzdata \
  && ln -sf python3 /usr/bin/python

# Instalar dependencias privadas y publicas; y remover archivos no requeridos
# posteriormente
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm install \
  && rm -rf .npmrc package-lock.json tools-certs

## Builder stage: Instalar dependencias y compilar fuentes del app
# Pasos para obtener las dependencias y empaquetar app
# generando los artefactos binarios a usar en runtime
FROM node:22.23-alpine4.24@sha256:0e1754758c2df4cfa3e68d59e2e1b7374bb7fd9ea6328eaaacf15cc934af8202 AS builder

ENV TZ=America/Santo_Domingo

# Crear directorio para app
WORKDIR /app

# Copiar dependencias requeridas (binarios generados previamente); incluyendo
# certificados de seguridad para evitar errores de TLS durante el build o runtime
COPY --from=deps /app/ ./
COPY --from=deps /usr/local/share/ca-certificates/ /usr/local/share/ca-certificates/
COPY --from=deps /etc/ssl/certs/ /etc/ssl/certs/

# Indicar ca-certs personalizados para Node.js
ENV NODE_EXTRA_CA_CERTS=/usr/local/share/ca-certificates/zscaler-ca-bundle.pem

# Agregar herramientas de desarrollo del SO para completar build,
# flag --update para actualizar repo de paquetes y PATH
RUN --mount=type=cache,target=/var/cache/apk \
  apk update \
  && apk upgrade --no-cache \
  && apk add --virtual --no-cache \
    ca-certificates \
    openssl \
    python3 \
    py3-setuptools \
  && ln -sf python3 /usr/bin/python

# Copiar archivos para instalar dependencias
COPY package*.json ./
COPY .npmrc .npmrc

# Instalar dependencias privadas y publicas, incluyendo usadas en dev para lograr el build
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci \
    && npm cache clean --force

# Agrega archivos fuentes a empaquetar
COPY . ./

# Compilar fuentes para generar binarios y luego remover archivos
# requeridos para el build unicamente (no para runtime); depurando
# esta capa de archivos un tanto sensibles.
RUN npm run build \
  && rm -rf ./src .npmrc nodemon.json tsconfig.json .prettierrc Jenkinsfile \
  sonar-project.properties azurepipelines-coverage.yml jest.config.js

## prod stage: Instalar dependencias del app para entorno productivo
# Pasos para instalar dependencias productivas para ejecutar el app desde binarios
FROM builder AS prod

ENV TZ=America/Santo_Domingo

# Crear directorio para app
WORKDIR /app

# Copiar archivos para instalar dependencias
COPY package*.json ./
COPY .npmrc .npmrc

# Instalar dependencias privadas y publicas, omitiendo usadas en dev para una imagen mas depurada
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci --omit=dev \
  && npm prune --omit=dev \
  && rm -rf .npmrc

#Runtime Stage
FROM nginx:1.31-alpine3.24-slim AS runtime

RUN --mount=type=cache,target=/var/cache/apk \
  apk update \
  && apk upgrade --no-cache \
  && apk add --no-cache \
    ca-certificates \
    nodejs \
    tzdata \
    bash \
  && rm -rf /var/cache/apk/*

COPY nginx/default.conf /etc/nginx/conf.d/

# Copy from the stage 1
COPY --from=builder /app/dist /usr/share/nginx/html
# Copy scripts folder - temp
COPY --from=builder /app/tools/setenv /usr/share/nginx/tools/setenv
COPY --from=builder /app/tools/docker-entrypoint.d /docker-entrypoint.d

# Grant permissions due to Openshift requirements
## add permissions for nginx user
RUN mkdir -p /etc/nginx/ssl/ \
  && chown -R nginx:root /etc/nginx/ && chmod -R 754 /etc/nginx \
  && chown -R nginx:root /usr/share/nginx && chmod -R 754 /usr/share/nginx \
  && chown -R nginx:root /var/cache/nginx && chmod -R 774 /var/cache/nginx \
  && chown -R nginx:root /var/log/nginx && chmod -R 774 /var/log/nginx \
  && chown -R nginx:root /etc/nginx/conf.d \
  && touch /run/nginx.pid && chown nginx:root /run/nginx.pid \
  && chown -R nginx:root /run/ && chmod -R 774 /run \
  && chown -R nginx:root /var/run/ && chmod -R 774 /var/run

# Ajustar permisos para artefactos del app
RUN chmod +x /usr/share/nginx/tools/setenv/setenv.js \
    /docker-entrypoint.d/docker-entrypoint-custom.sh \
    && chmod 774 /usr/share/nginx/html/assets/config/config.json

ENV TZ=America/Santo_Domingo \
    LANG=es_ES.UTF-8 \
    LANGUAGE=es_ES \
    LC_TIME="es_DO.utf8"
    
USER nginx
EXPOSE 8080

# Entrada para pruebas interactivas desde terminal local (NO-PROD)
# usando nginx y variables de entorno; al estar en la terminal ejecutar
# script para ajustar config.json y comando para iniciar nginx:
# ./docker-entrypoint.d/docker-entrypoint-custom.sh
# nginx
#CMD [ "/bin/bash" ]

# Entrada para pruebas interactivas desde terminal en nube (NO-PROD)
#CMD [ "tail", "-f", "/dev/null" ]
