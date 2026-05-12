# InfoLead VSCode Extensions

Monorepo for InfoLead-branded VSCode extensions with shared infrastructure and reproducible Nix-based development environment.

## Overview

This monorepo hosts multiple VSCode extensions under the InfoLead brand, sharing common utilities and development tooling. All extensions use TypeScript, pnpm workspaces, and are built with Nix flakes for reproducible environments.

## First Plugin: File CLI Runner

The inaugural plugin allows running custom CLI commands on files selected in the file explorer:

- Define multiple custom commands in VSCode settings
- Execute on single or multiple files
- View stdout/stderr output in a new document
- Easy configuration via QuickPick interface

See [packages/file-cli-runner/README.md](packages/file-cli-runner/README.md) for detailed usage.

## Project Structure

```
infolead-vscode-extensions/
├── packages/
│   ├── shared/              # Shared utilities, types, VSCode wrappers
│   └── file-cli-runner/     # File CLI Runner plugin
├── CLAUDE.md                 # Claude Code project configuration
├── flake.nix                 # Nix flake for reproducible dev environment
├── pnpm-workspace.yaml       # pnpm workspace configuration
└── package.json              # Root package configuration
```

## Development Setup

### Prerequisites

- [Nix](https://nixos.org/) with flakes enabled
- [direnv](https://direnv.net/) (optional, for automatic shell loading)

### Quick Start

```bash
# Clone the repository
git clone <repository-url>
cd infolead-vscode-extensions

# Activate Nix shell (automatic if direnv is installed)
nix develop

# Install dependencies
pnpm install

# Build all extensions
pnpm build

# Build specific plugin
pnpm --filter file-cli-runner build

# Package extension (.vsix file)
pnpm --filter file-cli-runner package
```

## Available Commands

| Task | Command |
|------|---------|
| Activate dev shell | `nix develop` (or automatic via direnv) |
| Build all plugins | `pnpm build` |
| Build specific plugin | `pnpm --filter <plugin> build` |
| Package extension | `pnpm --filter <plugin> package` |
| Run tests | `pnpm test` |
| Lint code | `pnpm lint` |

## Nix Integration

The project uses Nix flakes for:

- **Reproducible builds**: Same dependencies across all systems
- **Isolated development**: Dev shell with Node.js, pnpm, and build tools
- **Declarative configuration**: All tooling defined in `flake.nix`

### Nix Build Targets

```bash
# Build specific plugin via Nix
nix build .#file-cli-runner

# Build all plugins
nix build .#all

# Run flake checks
nix flake check
```

## Shared Infrastructure

The `packages/shared/` module provides:

- **VSCode API wrappers**: Common abstractions for extension development
- **Type definitions**: Shared TypeScript types and interfaces
- **Utilities**: Path manipulation, file handling helpers

Each plugin can import shared code:

```typescript
import { showInfo, showError } from '@infolead/shared';
```

## Adding New Plugins

1. Create directory: `packages/<plugin-name>/`
2. Add package.json with extension manifest
3. Add tsconfig.json with TypeScript configuration
4. Implement `extension.ts` with activate/deactivate functions
5. Reference shared package: `"@infolead/shared": "workspace:*"`
6. Update root `package.json` scripts if needed

## Code Style

- **Indentation**: 2 spaces (TypeScript)
- **Charset**: UTF-8
- **Line endings**: LF (Unix)
- **Linting**: ESLint (configured per package)

See [`.editorconfig`](.editorconfig) for editor-specific settings.

## Contributing

1. Follow the existing code structure and conventions
2. Add shared utilities to `packages/shared/` when appropriate
3. Update this README with plugin-specific documentation
4. Ensure all builds and tests pass before committing

## License

MIT

## Publisher

InfoLead
