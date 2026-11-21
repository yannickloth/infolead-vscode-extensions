---
name: claude-docs
description: Claude Code configuration for InfoLead VSCode Extensions monorepo
---

# InfoLead VSCode Extensions — Claude Code Configuration

## Project Overview

**Purpose:** Monorepo for InfoLead-branded VSCode extensions with shared infrastructure

**First plugin:** File CLI Runner — run custom CLI commands on files selected in file explorer

**Tech stack:**
- Package manager: pnpm workspaces
- Language: TypeScript
- Platform: VSCode Extension API
- Environment: Nix flakes (reproducible dev/shell)

**Architecture:**
```
packages/
├── shared/              # Common utilities, types, VSCode API wrappers
├── file-cli-runner/     # First plugin: file explorer CLI command runner
└── (future plugins)
```

---

## Development Workflow

### Environment Setup
```bash
# 1. Enter project (direnv auto-loads nix develop shell)
cd /path/to/repo

# 2. Verify shell loaded
node --version   # Should show Nix-provided Node.js
pnpm --version   # Should show Nix-provided pnpm

# 3. Install dependencies
pnpm install
```

### Common Commands
| Task | Command |
|------|---------|
| Dev shell activation | `nix develop` (or auto via direnv) |
| Build all plugins | `pnpm -r build` |
| Build specific plugin | `pnpm --filter file-cli-runner build` |
| Package extension | `pnpm --filter file-cli-runner package` |
| Run tests | `pnpm -r test` |
| Lint all packages | `pnpm -r lint` |

### Nix-Specific Workflow
```bash
# Rebuild flake inputs
nix flake update

# Build with Nix (reproducible)
nix build .#file-cli-runner

# Run checks
nix flake check
```

---

## Package Structure

### Workspace Rules
- **Root**: `package.json` + `pnpm-workspace.yaml` define workspace boundaries
- **Shared code**: `packages/shared/` — utilities consumed by all plugins
- **Plugin isolation**: Each plugin under `packages/<name>/` with its own `package.json`

### Plugin Directory Layout
```
packages/<plugin-name>/
├── src/
│   ├── extension.ts          # Entry point
│   ├── commands/             # VSCode command implementations
│   └── ...
├── package.json              # Plugin manifest + dependencies
├── tsconfig.json             # TypeScript config
└── README.md                 # Plugin documentation
```

### Shared Package Structure
```
packages/shared/
├── src/
│   ├── vscode/              # VSCode API wrappers/helpers
│   ├── types/               # Shared type definitions
│   └── utils/               # Common utilities
├── package.json              # Library manifest (no activation events)
└── tsconfig.json
```

---

## VSCode Extension Conventions

### Manifest (`package.json`) Requirements
```json
{
  "name": "<plugin-name>",
  "displayName": "InfoLead: <Human Name>",
  "description": "<One-line description>",
  "version": "0.1.0",
  "engines": {
    "vscode": "^1.96.0"
  },
  "activationEvents": [
    "onCommand:infolead.<pluginName>.<command>"
  ],
  "contributes": {
    "commands": [
      {
        "command": "infolead.<pluginName>.<command>",
        "title": "<Title>"
      }
    ]
  },
  "main": "./out/extension.js"
}
```

### Command Naming Convention
- Prefix: `infolead.<pluginName>.<action>`
- Example: `infolead.fileCliRunner.runOnSelection`

### Entry Point Pattern
```typescript
import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
  // Register commands
  const disposable = vscode.commands.registerCommand(
    'infolead.<pluginName>.<command>',
    handler
  );
  context.subscriptions.push(disposable);
}

export function deactivate() {
  // Cleanup
}
```

---

## Build and Release Process

### Development Builds
```bash
# Compile TypeScript
pnpm --filter <plugin-name> compile

# Watch mode
pnpm --filter <plugin-name> watch

# Package for testing
pnpm --filter <plugin-name> package
```

### Nix Build Targets
- `.#<plugin-name>` — Build specific plugin
- `.#all` — Build all plugins
- `.#check` — Run flake checks (formatting, linting)

### Packaging (vsce)
```bash
# Generate .vsix file
pnpm --filter <plugin-name> package

# Output: packages/<plugin-name>/<plugin-name>-<version>.vsix
```

### Release Workflow
1. Update version in plugin `package.json`
2. Update `CHANGELOG.md`
3. Commit changes
4. Tag release: `git tag v<version>`
5. Push tag: `git push origin v<version>`
6. CI/CD builds and publishes `.vsix` to releases

---

## Model Selection

When spawning sub-agents or choosing a model for tasks:

- **`proxy/lieutenant`** — Deep reasoning, planning, architecture decisions
- **`proxy/sergeant`** — Mechanical tasks: checkers, formatters, build commands
- **`proxy/warrant-officer`** — Content generation, review, writing assistance

**Two hard contracts:**
1. Local ranks (`sergeant`, `warrant-officer`) are sequential — never parallelize them.
2. `-v` suffix models (`lieutenant-v`, `warrant-officer-v`) are vision-only — they accept images but are not general-purpose substitutes.

## Code Style and Testing

### EditorConfig Enforcement
- **Indentation:** 2 spaces (TypeScript)
- **Charset:** UTF-8
- **Line endings:** LF (Unix)
- **Trailing whitespace:** Trimmed
- **Final newline:** Present

### TypeScript Standards
- Strict mode enabled
- No `any` types without justification
- Prefer `readonly` for immutable data
- Use JSDoc for public APIs

### Testing Requirements
- Unit tests: `*.test.ts` alongside source files
- Integration tests: `test/` directory
- Coverage: Target > 80% for shared code

### Linting
```bash
# Lint all packages
pnpm -r lint

# Auto-fix issues
pnpm -r lint --fix
```

---

## Nix-Specific Operations

### Troubleshooting Flake Issues
```bash
# Clear Nix store cache
nix store gc

# Rebuild with verbosity
nix build -v .#<plugin-name>

# Check flake metadata
nix flake metadata

# Show derivation graph
nix build --print-build-logs .#<plugin-name>
```

### Binary Cache Configuration
If applicable, add to `nix.conf`:
```
substituters = https://cache.nixos.org https://your-cache.example.com
trusted-public-keys = cache.nixos.org-1:6NCHdD59X431o0gWypbMrAURkbJ16ZPMQFGspcDShjY= your-cache.example.com-1:...
```

### Nix Build Failures
1. Check flake.lock is up to date: `nix flake update`
2. Verify dependencies in `flake.nix` match local versions
3. Run `nix flake check` to validate flake structure

---

## InfoLead Branding Conventions

### Naming
- Display name prefix: "InfoLead:"
- Command prefix: `infolead.`
- Publisher: `infolead`

### Metadata Standards
```json
{
  "publisher": "infolead",
  "icon": "resources/icon.png",
  "license": "MIT",
  "repository": {
    "type": "git",
    "url": "https://github.com/infolead/vscode-extensions"
  }
}
```

### Documentation
- Each plugin: `README.md` with usage examples
- Shared code: JSDoc comments
- Release notes: `CHANGELOG.md` per plugin

---

## Dependency Management

### Workspace Dependencies
```json
{
  "dependencies": {
    "@infolead/shared": "workspace:*"
  }
}
```

### Shared Dependencies
- Add to root `package.json` if consumed by multiple plugins
- Use `pnpm -w add <package>` to add workspace-wide

---

## CI/CD Integration

### GitHub Actions
- Location: `.github/workflows/`
- Workflows: build, test, release
- Nix cache: Use `cachix` or similar for faster builds

### Workflow Triggers
- Push to `main`: Build + Test
- Pull request: Build + Test + Lint
- Tag: Build + Package + Release

---

## First-Time Setup Commands

```bash
# 1. Clone and enter
git clone <repo-url>
cd infolead-vscode-extensions

# 2. Activate Nix shell (via direnv)
direnv allow

# 3. Install dependencies
pnpm install

# 4. Build first plugin
pnpm --filter file-cli-runner build

# 5. Package for testing
pnpm --filter file-cli-runner package
```

---

## Common Issues and Solutions

| Issue | Solution |
|-------|----------|
| `command not found: pnpm` | Run `nix develop` or ensure direnv loaded |
| Build fails: `module not found` | Run `pnpm install` in workspace root |
| `nix build` hangs | Check network, try `nix build --refresh` |
| Extension not loading | Verify `package.json` manifest syntax |
| TypeScript errors | Check `tsconfig.json` paths, run `pnpm -r compile` |

---

## Development Priorities

1. **File CLI Runner** (first plugin)
   - File explorer context menu integration
   - Command configuration (user-definable CLI commands)
   - Selection handling (single/multiple files)

2. **Shared Infrastructure**
   - VSCode API abstractions
   - Common types and interfaces
   - Build tooling and scripts

3. **Monorepo Tooling**
   - Automated testing across plugins
   - Release orchestration
   - Documentation generation
