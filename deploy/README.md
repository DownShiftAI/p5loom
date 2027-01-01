# Deploying the p5loom site

The site is static: Node builds it inside a Docker build, and nginx serves it (not root, read-only files) in Kubernetes. The public MCP server, at `/mcp`, is a second Deployment named `mcp`; nginx passes requests to it.

## How a push goes live

1. Push to `main`.
2. GitHub Actions runs the unit, site, package and browser tests.
3. If they pass, it builds `ghcr.io/downshiftai/p5loom-site`, tags `main` (the site) and `mcp` (the MCP server), for Intel and ARM servers.
4. The `updater` in the cluster checks the registry every minute, and moves each Deployment to its new image.
5. The last CI job waits until `https://p5loom.dawnshift.co/version.txt` and `/mcp/version.txt` show the new commit.

The cluster pulls, so CI needs no key or address for the server. A new image must answer its health check before an old
copy is stopped, so a broken image leaves the working site up.

## Set up a server

It needs Docker with Compose. On a server that already runs Kubernetes, skip the first command.

```sh
docker compose -f deploy/cluster/compose.yml up -d
docker exec -i p5loom-k3s kubectl apply -f - < deploy/k8s/p5loom.yaml
docker exec p5loom-k3s kubectl -n p5loom rollout status deploy/p5loom
curl -s http://127.0.0.1:7850/healthz      # ok
node scripts/check-mcp.mjs http://127.0.0.1:7850/mcp
```

The site answers on `127.0.0.1:7850` only. Point a reverse proxy or a tunnel for `p5loom.dawnshift.co` at it; that is
also where HTTPS ends. In a Cloudflare tunnel, put this name above any wildcard name.

A change to `deploy/k8s/p5loom.yaml` or `deploy/cluster/compose.yml` is applied by hand with the same commands. Only the
images update automatically.

## Look and undo

```sh
docker exec p5loom-k3s kubectl -n p5loom get pods
docker exec p5loom-k3s kubectl -n p5loom logs deploy/updater
docker exec p5loom-k3s kubectl -n p5loom logs deploy/mcp
```

To undo a release, revert the commit on `main` and push. For a faster undo, stop the updater first, or it will put the
newest image back:

```sh
docker exec p5loom-k3s kubectl -n p5loom scale deploy/updater --replicas=0
docker exec p5loom-k3s kubectl -n p5loom rollout undo deploy/p5loom
```
