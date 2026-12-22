# Minimal MCP Server

A [Model Context Protocol](https://modelcontextprotocol.io/) server template with two example tools, stdio transport and TypeScript source you can extend.

[![npm](https://img.shields.io/npm/v/@mrbrunowolff/minimal-mcp-server?style=flat-square)](https://www.npmjs.com/package/@mrbrunowolff/minimal-mcp-server)
[![License: MIT](https://img.shields.io/badge/license-MIT-green?style=flat-square)](LICENSE)

## Quick start

Use Node.js 20 or later to run the published stdio server:

```sh
npm install @mrbrunowolff/minimal-mcp-server
node node_modules/@mrbrunowolff/minimal-mcp-server/dist/index.js
```

The server communicates over stdio. Configure your MCP client to launch `node` with the absolute path to the installed `dist/index.js`; see the [client setup](docs/development.md#mcp-client-integration).

## Create a project

Use Node.js 24 or later for development. With npm alone, run:

```sh
npx @mrbrunowolff/minimal-mcp-server my-server --package-manager npm
cd my-server
npm run check:ci
node dist/index.js
```

The generator prefers Bun when installed and otherwise uses npm. Use `--package-manager bun` for Bun 1.5 projects or `--no-install` to write files only. The npm path uses TypeScript, Vitest and standalone lint and format tools. Neither the npm project nor the published server requires Bun.

## Contribute to the template

The repository uses Bun 1.5.0 as pinned in `.bun-version`. To work on the template itself:

```sh
git clone https://github.com/MrBrunoWolff/minimal-mcp-server.git
cd minimal-mcp-server
bun install --frozen-lockfile
bun run build
node dist/index.js
```

The npm package includes the built server, generator, template source, unit tests and client examples.

## Features

- Example tools for repeating a message and performing arithmetic.
- ESM and CommonJS builds using the official MCP SDK.
- Unit tests and a smoke test of the built stdio server.

## Repository scripts

| Command               | Description                                     |
| --------------------- | ----------------------------------------------- |
| `bun run dev`         | Rebuild in watch mode                           |
| `bun run build`       | Type-check and build ESM/CommonJS output        |
| `bun run test`        | Run unit tests                                  |
| `bun run test:server` | Smoke-test the built stdio server               |
| `bun run check:ci`    | Run the complete repository validation contract |

## Development

See [adding tools](docs/GETTING_STARTED.md), the [development guide](docs/development.md), [contribution guidance](https://github.com/MrBrunoWolff/minimal-mcp-server/blob/main/CONTRIBUTING.md) and [QUALITY.md](https://github.com/MrBrunoWolff/minimal-mcp-server/blob/main/QUALITY.md). Bun dependency updates retain the three-day minimum release age.

## License

MIT — see [LICENSE](LICENSE).
