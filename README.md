# helvetigames.ch

My Swiss games, and the projects and platform behind them: **https://helvetigames.ch**

This repository is the home page of the site, and an overview of how everything runs.

## Projects

| Project | What it is | Live | Code |
|---|---|---|---|
| **The platform** | One server, created with Terraform, running Kubernetes for all of them | | [portfolio-infra](https://github.com/MartinSalm/portfolio-infra) |
| Swiss Time Guess | A daily game: recognise a Swiss place from an aerial photo taken in 1946 | [helvetigames.ch/timeguess](https://helvetigames.ch/timeguess/) | [swiss-time-guess](https://github.com/MartinSalm/swiss-time-guess) |
| Chronology | A daily game: put five Swiss events in date order | [helvetigames.ch/chronology](https://helvetigames.ch/chronology/) | [chronology](https://github.com/MartinSalm/chronology) |
| Lutte suisse | A live Swiss wrestling fight: counter the opponent's throws, then throw him on his back | [helvetigames.ch/lutte-suisse](https://helvetigames.ch/lutte-suisse/) | [lutte-suisse](https://github.com/MartinSalm/lutte-suisse) |
| Swiss Rent vs Buy | A calculator that compares renting with buying a home in Switzerland | [rent-or-buy.ch](https://rent-or-buy.ch) | [swiss-rent-vs-buy](https://github.com/MartinSalm/swiss-rent-vs-buy) |

## The platform

```mermaid
flowchart TB
  visitor([Visitor]) -->|helvetigames.ch, rent-or-buy.ch| traefik
  subgraph server [Hetzner server, created by Terraform, running k3s]
    traefik[Traefik: Gateway API, HTTPS by cert-manager and Let's Encrypt]
    traefik -->|/| home[helvetigames: this site]
    traefik -->|/timeguess/| timeguess[swiss-time-guess]
    traefik -->|/chronology/| chronology[chronology]
    traefik -->|/lutte-suisse/| lutte[lutte-suisse: static, no database]
    traefik -->|rent-or-buy.ch| rentvsbuy[rent-vs-buy, with its own PostgreSQL]
    timeguess --> postgres[(Shared PostgreSQL: one database and one user per game)]
    chronology --> postgres
    argocd[Argo CD]
  end
  github[GitHub: code and manifests] --> actions[GitHub Actions: tests, ARM images] --> ghcr[GHCR]
  argocd -->|watches k8s/online on main| github
```

## Decisions

- **One server for everything.** Cost follows memory, not the number of sites. One Hetzner server with 3.7 GiB hosts every site, each in its own Kubernetes namespace, behind one shared entry point with HTTPS. Terraform creates the server, its SSH key and its firewall (22, 80 and 443 only); cloud-init installs k3s on the first boot.
- **Kubernetes on purpose.** These sites don't need it: Docker Compose on one server would be enough. The platform is the point: learning and showing how to run applications on Kubernetes, with infrastructure written in Terraform.
- **Git decides what runs in production.** For the games and this site, every merge to `main` builds the images for ARM, publishes them on GHCR and commits their tag in the repository's `k8s/online`. Argo CD, in the cluster, applies what changed and undoes changes made by hand. Their CI has no access to the cluster. Rent vs Buy still deploys from CI, through an SSH tunnel whose key can only open that tunnel, and a Kubernetes account limited to its namespace.
- **The Kubernetes API stays closed.** It is not exposed to the internet, and neither is Argo CD's page: both are reached through an SSH tunnel.
- **Every MiB counts.** k3s alone takes about 1.2 GiB, which leaves about 1 GiB for the sites. So each game runs one backend copy online, and the games share one PostgreSQL, with a database and a user per game so no game can read another's data: about 80 to 130 MiB saved per game. A bigger server stays the fallback, one line of Terraform.
- **One domain, one path per game.** The games live under helvetigames.ch. Each game's route removes its prefix before the request reaches its pods, and its frontend uses relative addresses, so the same image also runs at the root locally.
- **No backups for the games.** Their jobs rebuild the photos and the upcoming rounds: only the day's leaderboard would be lost.

Each project's own decisions are on its page of the site, and in its README.

## Next, with a bigger server

Two pieces I know how to add, but that don't fit in the ~1 GiB of free memory:

- **Tested backups.** Every night, a CronJob runs `pg_dump` on the shared PostgreSQL and sends the dump off the server, to object storage. A backup never restored is worth nothing: a second job restores it every week into an empty database and checks the data.
- **Observability.** Prometheus for metrics, Grafana for dashboards, Loki for logs. Alerts fire on the symptoms a visitor notices (site down, errors, slowness), not on every CPU spike. Cost: about 1 GiB of memory, all that is left today.

## This site

The home page shows only the games. The projects and the platform are on [/portfolio](https://helvetigames.ch/portfolio), the page to send to recruiters. No link leads there from the home page.

Plain HTML and CSS in [site/](site/), served by nginx: no framework, no build step, no tracking. The pages are written in French. [site/i18n.js](site/i18n.js) replaces the text of every element marked `data-i18n` with the dictionary of the chosen language, from [site/texts/](site/texts/). It keeps the choice under the key `language`, the one the games use on the same domain, so one choice applies everywhere.

Run it locally, with Docker:

```bash
docker build -t helvetigames . && docker run --rm -p 127.0.0.1:8002:8080 helvetigames   # http://127.0.0.1:8002
```

Online, it runs in the namespace `helvetigames` of the shared server, deployed by Argo CD from [k8s/online](k8s/online). Its route takes `/` on helvetigames.ch; the games' longer paths win over it. The namespace and the Argo CD Application are in [portfolio-infra](https://github.com/MartinSalm/portfolio-infra).
