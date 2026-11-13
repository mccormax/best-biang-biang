# Investigation: Demo Deployment on bunny.net

**Date:** 13 Nov 2026  
**Status:** Investigation only. Nothing here is decided or implemented.

This note records an early investigation into hosting a public demo of the app. It is not part of the governed documents (SPEC, ARCHITECTURE, openapi.yaml, UI). Production deployment is currently out of scope (SPEC §7). Acting on this note requires approved changes to SPEC and ARCHITECTURE first (see "Changes needed").

Platform facts were checked against bunny.net's documentation on the date above. Re-check them before acting, because Magic Containers and Bunny Database were changing quickly.

## Goal

- Host a low-cost demo, reachable from a subdomain of my website.
- Usage-based pricing, so a demo with almost no traffic costs almost nothing.
- Able to run it for a while and stop it when it is not needed.
- Demo data only: losing reviews on a restart is acceptable, as long as the seed data is loaded on startup.

## Recommended setup

One Docker image, containing the built client and the Express server, running as **one instance** on **bunny.net Magic Containers**. SQLite is a file inside the container, seeded at startup. The app is served at a subdomain through a CDN endpoint and a CNAME record.

```text
biang.<my-site>  ──CNAME──▶  Magic Containers CDN endpoint (<app>.bunny.run)
                                      │
                                      ▼
                       one container, one process, one port ($PORT)
                       Express
                         ├─ /api/*        → API routes (unchanged)
                         ├─ static files  → client/dist (built by Vite at image build time)
                         └─ other paths   → index.html (client routes, ARCHITECTURE ADR-009)
                         └─ SQLite file in the container, seeded on startup
```

Why this shape:

- **One origin.** The client keeps calling relative `/api` URLs, as ADR-006 intends. No CORS and no build-time API URL are needed.
- **Real client URLs work.** Express returns `index.html` for client routes, so reloads and shared links work with `BrowserRouter`.
- **No architecture change for data.** better-sqlite3 and the synchronous repositories stay as they are.
- **Development is unchanged.** Vite (port 5173) proxying to Express (port 3001) is only for local development.

## Options considered

### A. Client on GitHub Pages, API on bunny.net — rejected

The client would be served from a path of my website on GitHub Pages, and the API would run on Magic Containers.

- **Cross-origin.** It would need an absolute API URL set at build time, and CORS configured on Express. ADR-006 keeps `/api` specifically so that the client and API share an origin.
- **Client routes break on reload.** GitHub Pages is static-only and cannot serve `index.html` for `/biang/dishes/1`. The workarounds are a `404.html` redirect hack or `HashRouter` URLs (`/#/dishes/1`).
- **Subpath hosting.** Vite would need `base: '/biang/'` and React Router would need a `basename`.

A subdomain avoids all three problems and is just as easy to link from the website.

### B. Bunny Database instead of SQLite in the container — not needed for a demo

Bunny Database is a hosted, SQLite-compatible database built on libSQL (Turso's fork of SQLite). It was in public preview at the time: free during the preview, limited to 50 databases of 1 GB each. Published prices for later were $0.30 per billion rows read, $0.30 per million rows written, and $0.10 per GB per region per month.

It would keep data across restarts and redeploys. But it is reached through a remote, asynchronous libSQL client, so every repository function would become async and better-sqlite3 would be replaced. That change to ADR-001 and the stack is not justified for demo data. Reconsider it if the demo ever needs to keep its data, or needs to run in more than one region.

### C. Persistent volume — optional middle ground

Magic Containers supports persistent volumes that survive restarts and redeploys. They cost $0.10 per GB per month on provisioned size, and the docs said pricing had not yet taken effect. With a volume, the app would seed only when the database file does not exist yet, instead of on every startup. It is not needed while losing demo data is acceptable.

## Platform notes (Magic Containers)

- **Runs any Docker image** from Docker Hub, GitHub Container Registry or another OCI registry. Bunny has an Express deployment guide.
- **Run exactly one instance in one region.** Magic Containers can run several copies of an app, in many regions or by autoscaling. Each copy would have its own SQLite file, so visitors would see different data. Disable autoscaling.
- **Port.** The container listens on the port it is configured for; `server/src/index.ts` already reads `PORT`.
- **Custom domain.** Add a CDN endpoint to the app; it gets a `bunny.run` hostname. Add the subdomain as a custom hostname on the endpoint, then create the CNAME record Bunny shows at my DNS provider (TTL 3600 or lower). No static IP is needed. If the DNS provider is Cloudflare, its proxy must be off for this record.
- **Do not attach an Anycast IPv4.** It costs $2 per month and is billed even when the app is stopped. The CDN endpoint makes it unnecessary.
- **Starting and stopping.**
  - **Undeploy** stops the container and keeps its configuration, so it can be redeployed later. **Delete** removes the app permanently.
  - The docs describe Undeploy in the dashboard. A REST API exists (`https://api.bunny.net/mc`, authenticated with an `AccessKey` header), but whether it can undeploy and redeploy was not confirmed.
  - An official GitHub Action (`BunnyWay/actions/container-update-image`) updates the app's image after CI pushes a new one.
- **Undeploying wipes the data** unless a volume is attached. The app reseeds on the next start.
- **Credentials.** A bunny.net account API key has access to the whole account, including my website's CDN and storage. Keep it in an environment variable or a GitHub Actions secret, never in the repository.

## Cost estimate

These are the published rates. The figures below are my estimate, not a measurement.

| Item | Rate | Estimate for an idle demo |
| --- | --- | --- |
| RAM | $0.005 per GB-hour, in 64 MB blocks, every hour the container runs | about 70–150 MB = 2–3 blocks: **$0.45–$0.70/month** |
| CPU | $0.02 per CPU-hour, on CPU time used | a few cents |
| Egress | $0.01/GB (Europe/North America); CDN traffic billed as CDN | pennies |
| Persistent volume (optional) | $0.10 per GB per month, provisioned size | $0.10 for 1 GB |
| Anycast IPv4 | $2/month, billed even when stopped | not used |

- **Total: about $0.50–$0.80 a month while running.** A third-party review mentions a $1/month account minimum, unverified. RAM is billed continuously regardless of traffic, so it is most of the cost.
- **Keep memory low:** run compiled JavaScript with plain `node` in production, with no dev tooling in the image, and use a slim Node base image.
- **Billing while undeployed** is not documented. CPU and RAM charges should stop because nothing is running; a volume would probably keep billing.
- Bunny's own RAM pricing example ($1.488 for 512 MB for a month) does not match its per-block rate (about $1.86). Treat all figures as approximate.

## Changes needed

### Documents (approval needed first)

- **SPEC:** move "production deployment" out of §7 Out of Scope, limited to a public demo. State the demo's data rule: reset on startup, and losing data is acceptable.
- **ARCHITECTURE:** add a deployment section and an ADR covering the hosting choice, one instance, SQLite in the container, and Express serving the client.
- **ADR-003 (no authentication):** decide whether an anonymous, publicly writable demo is acceptable. At minimum, consider rate limiting `POST` requests.
- **README:** a deploy and undeploy runbook, once the API endpoints are confirmed.

### Code

- A `Dockerfile` with a multi-stage build: install dependencies and build client and server, then copy only the runtime output into a slim Node image. better-sqlite3 is a native module, so it must be built for the image's platform (Linux), not copied from macOS.
- Express serves `client/dist` and returns `index.html` for non-API paths, in production only.
- Seed the database on startup, at least when the database file is missing.
- Optionally, a GitHub Actions workflow that builds and pushes the image and updates the app.

## Open questions

- Can the Magic Containers API undeploy and redeploy an app, or is that dashboard-only?
- What is billed while an app is undeployed?
- The exact CNAME target, and whether Bunny issues the TLS certificate for a Magic Containers custom hostname automatically.
- Does the $1/month account minimum apply?
- How much memory does the app actually use at idle? This determines the RAM cost.

## Sources

- [Magic Containers documentation index](https://docs.bunny.net/llms.txt)
- [Magic Containers pricing](https://bunny.net/docs/magic-containers/pricing)
- [Deploy an app](https://bunny.net/docs/magic-containers/deploy)
- [Node.js API with Express guide](https://bunny.net/docs/magic-containers/guides/node-express-api.md)
- [Deploy with GitHub Actions](https://bunny.net/docs/magic-containers/deploy-with-github-actions.md)
- [Undeploy](https://bunny.net/docs/magic-containers/undeploy.md) · [Delete app](https://bunny.net/docs/magic-containers/delete.md)
- [API reference](https://bunny.net/docs/magic-containers/api-reference.md)
- [Persistent volumes](https://docs.bunny.net/magic-containers/persistent-volumes.md) · [announcement](https://bunny.net/blog/magic-containers-now-supports-persistent-volumes-storage-that-survives-restarts-and-redeployments/)
- [Endpoints](https://bunny.net/docs/magic-containers/endpoints.md) · [CDN custom hostname](https://docs.bunny.net/cdn/custom-hostname.md) · [WordPress guide (custom hostname steps)](https://docs.bunny.net/magic-containers/guides/wordpress)
- [Limits](https://bunny.net/docs/magic-containers/limits.md) · [FAQs](https://docs.bunny.net/magic-containers/faqs.md)
- [Meet Bunny Database](https://bunny.net/blog/meet-bunny-database-the-sql-service-that-just-works) · [Bunny Database docs](https://docs.bunny.net/database)
- [Bunny.net Review 2026 (third-party; account minimum)](https://www.bitdoze.com/bunny-net-review/)
