# The public MCP server, https://p5loom.dawnshift.co/mcp. It has no dependencies, so the image is Node and the repository's files.
# Build from the repository root:  docker build -f deploy/mcp.Dockerfile -t p5loom-mcp:<tag> .
FROM docker.io/library/node:22-alpine@sha256:83d923b3c7447fd998cbada9d918d67f64efc7375a104f4ce681f0e8cd496400
# Security updates made since the base image was built. The package managers are not needed to run, so they are removed.
RUN apk upgrade --no-cache && rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /opt/yarn* /usr/local/bin/yarn /usr/local/bin/yarnpkg
WORKDIR /app
COPY package.json ./
COPY src ./src
COPY bin ./bin
COPY examples ./examples
COPY schema ./schema
COPY site/sketches.mjs ./site/
COPY site/sketches ./site/sketches
ARG GIT_SHA=unknown
ENV GIT_SHA=$GIT_SHA NODE_OPTIONS=--max-old-space-size=96
USER 1000
EXPOSE 7340
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:7340/mcp/version.txt || exit 1
# nginx (deploy/nginx.conf) is the only way in, and always sets x-client-ip itself.
CMD ["node", "bin/p5loom-mcp.mjs", "--http", "7340", "--host", "0.0.0.0", "--public", "--caller-header", "x-client-ip"]
