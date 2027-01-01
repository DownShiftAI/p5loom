# Build the site with Node, serve it with nginx. Only the static output reaches the final image.
# Build from the repository root:  docker build -f deploy/Dockerfile -t p5loom-site:<tag> .

# The output is plain files, so it is built once on the builder's own platform and copied into each image.
FROM --platform=$BUILDPLATFORM docker.io/library/node:22-alpine@sha256:83d923b3c7447fd998cbada9d918d67f64efc7375a104f4ce681f0e8cd496400 AS build
WORKDIR /app
COPY package.json ./
COPY src ./src
COPY site ./site
COPY scripts ./scripts
COPY examples ./examples
COPY schema ./schema
# No install: the build uses only node built-ins. The browser test is not run here.
RUN node scripts/build-docs.mjs --check && node scripts/build-docs.mjs --out /app/dist
# /version.txt says which commit is being served; CI reads it to confirm a deploy.
ARG GIT_SHA=unknown
RUN echo "$GIT_SHA" > /app/dist/version.txt

FROM docker.io/library/nginx:1.31.0-alpine-slim@sha256:241b0d0fe06250e026e7a35a008d022c9a1d3bec19442d65cc33b84d0b5dd64d AS serve
# The base image is fixed, so the security updates made since it was built are added here.
RUN apk upgrade --no-cache
COPY deploy/nginx-main.conf /etc/nginx/nginx.conf
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
# The image's own nginx account. A mistake in the configuration stops the build here.
USER 101
RUN nginx -t
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
# Straight to nginx: the image's start script edits configuration files, which are read-only here.
ENTRYPOINT []
CMD ["nginx", "-g", "daemon off;"]
