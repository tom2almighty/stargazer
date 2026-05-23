# Stargazer

Frontend GitHub star manager, filter, tag, and AI organize are supported .

English · [中文](./README.md)

## Features

- 100% frontend SPA — data, tokens, AI keys all stay in browser
- GitHub PAT direct sync of starred repos
- AIGC
- Custom tags
- Multi-dimensional filtering (language / tags / star range / last updated / archived) + full-text search
- Light / dark theme
- English / Chinese i18n
- JSON export / import

## Local dev

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm build        # output in dist/
```

## Deploy

### Vercel / Cloudflare Pages

Import the repo and deploy.

### Docker

The image is built and published automatically when pushed a `v*` tag. Copy the code from `docker-compose.yml` and run the following code.

```bash
docker run -d \
  --name stargazer \
  --restart unless-stopped \
  -p 8080:80 \
  ghcr.io/tom2almighty/stargazer:latest
```

Use compose file to deploy, download the `docker-compose.yml` file and run:

```bash
docker compose up -d
```

## Configuration

All in-app via the Settings panel (top-right gear):

- **GitHub**: paste a fine-grained PAT (`Starring: Read-only`)
- **AI**: pick `OpenAI` or `Anthropic` protocol, fill Base URL / API Key / Model. The refresh button next to the model pulls real models from `/v1/models`
- **Tags**: manage tags manually
- **Data**: JSON import / export / clear local cache

> [!NOTE]
> Tokens and API keys live in `localStorage` only.

## References

- [ShadcnUI](https://ui.shadcn.com>)
- [TanStack Query](https://tanstack.com/query)
- [Octokit](https://github.com/octokit/octokit.js)
- [Dexie](https://dexie.org)

## License

[MIT License](LICENSE)
