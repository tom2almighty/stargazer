# Stargazer

纯前端 GitHub Star 管理，支持筛选、标签、AI 整理。

[English](./README.en.md) · 中文

## 特性

- 纯前端 SPA, 数据/Token / AI Key 存储在浏览器
- GitHub PAT 直连同步 starred 仓库
- AIGC
- 自定义标签
- 多维筛选(语言 / 标签 / Stars 区间 / 更新时间 / 归档) + 全文搜索
- 亮/暗主题
- 中英文 i18n
- JSON 导入/导出

## 本地运行

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm build        # 产物在 dist/
```

## 部署

### Vercel / Cloudflare Pages

导入仓库部署即可。

### Docker

镜像由 GitHub Actions 在打 `v*` tag 时自动构建。

```bash
docker run -d \
  --name stargazer \
  --restart unless-stopped \
  -p 8080:80 \
  ghcr.io/tom2almighty/stargazer:latest
```

或使用 compose 文件部署，下载 `docker-compose.yml` 文件并运行：

```bash
docker compose up -d
```

## 配置

访问站点，右上角设置面板进行如下配置:

- **GitHub**: 粘贴 fine-grained PAT (`Starring: Read-only` 权限)
- **AIGC**: 支持 `OpenAI` 或 `Anthropic` 格式, 填写 Base URL / API Key / Model, 点击刷新按钮可从 `/v1/models` 获取模型列表
- **标签**: 手动管理标签
- **数据**: JSON 导入导出 / 清空本地缓存

> [!NOTE]
> Token 和 API Key 仅保存在浏览器 localStorage。

## 参考

- [ShadcnUI](https://ui.shadcn.com>)
- [TanStack Query](https://tanstack.com/query)
- [Octokit](https://github.com/octokit/octokit.js)
- [Dexie](https://dexie.org)

## License

[MIT License](LICENSE)
