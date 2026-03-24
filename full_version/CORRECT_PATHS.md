# CORRECTION: Proper Hermes Paths (Not OpenClaw)

You're right - we should use proper Hermes paths, not legacy OpenClaw paths.

## Current State (Legacy Migration)
- **Code**: `/root/.openclaw/hermes-agent-official/` (OpenClaw migration path)
- **Config**: `/root/.hermes/` (Proper Hermes config)
- **Workspace**: `/root/.openclaw/workspace/hermes-workspace/` (Legacy path)

## What We Should Use for Deca4Curio

### 1. Hermes Agent Installation
For a fresh Hermes installation (not migrated from OpenClaw):
```bash
# Proper installation path
~/.local/hermes-agent/  # or /opt/hermes-agent/

# Config directory (standard)
~/.hermes/
```

### 2. Our Extension Should Be Hermes-Native
Instead of modifying legacy OpenClaw-migrated code, we should:
1. Create a **Hermes skill** for orchestration
2. Extend via **MCP servers** (Model Context Protocol)
3. Use **Hermes plugin system** when available

### 3. Clean Architecture for Deca4Curio

```
deca4curio/hermes-orchestrator/
├── skill/                    # Hermes skill for orchestration
│   ├── SKILL.md
│   ├── references/
│   └── scripts/
├── mcp-server/              # MCP server for multi-agent coordination
│   ├── src/
│   └── package.json
├── frontend/                # Optional: React dashboard extension
│   └── (extends hermes-workspace)
└── deployment/
    └── docker-compose.yml
```

## Why This Matters

1. **Future-proof**: Builds on Hermes architecture, not OpenClaw legacy
2. **Standard compliance**: Uses Hermes skill system and MCP
3. **Easier maintenance**: Clean separation from core Hermes code
4. **Better integration**: Works with any Hermes installation, not just migrated ones

## Action: Update Our Approach

Instead of patching `api_server.py` in a legacy OpenClaw-migrated installation, we should:

1. **Create a Hermes skill** that adds orchestration commands
2. **Build an MCP server** for agent coordination
3. **Extend hermes-workspace** via its plugin system (if available)

This aligns with how the Hermes ecosystem is meant to grow.

## Immediate Fix

For the deca4curio deployment, we should:
1. Create the repository as planned
2. But structure it as a **Hermes skill + MCP server**
3. Document installation as a Hermes extension, not an OpenClaw patch

The functionality remains the same, but the architecture is proper Hermes.

## Updated Plan

```
# Installation would be:
git clone https://github.com/Deca4Curio/hermes-orchestrator.git
cd hermes-orchestrator

# Install as Hermes skill
hermes skills install ./skill

# Start MCP server
cd mcp-server && npm start

# Configure Hermes to use the MCP server
# Add to ~/.hermes/config.yaml:
mcp_servers:
  orchestrator:
    command: node /path/to/mcp-server/src/index.js
```

This is the correct Hermes-way to build extensions.