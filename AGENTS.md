## Agent skills

### Issue tracker

Issues and specs are tracked as local markdown files under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Five canonical triage roles (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout (`GLOSSARY.md` at root, ADRs in `docs/adr/`). See `docs/agents/domain.md`.

## Graphify + ICM Architecture Protocol

1. **Master Context & Contract Routing**: Before making architectural or domain edits, read `.context/00_system_architecture.md` and the corresponding domain contract (`.context/01_` through `.context/06_`, plus `.context/99_icm_execution_protocol.md`).
2. **AST Knowledge Graph**: Use `graphify-out/graph.json`, `graphify-out/obsidian/`, or `codebase-memory-mcp` to trace symbol dependencies and blast radius prior to cross-module refactors.
3. **Zero-Phantom & Lifecycle Sync**:
   - Update the matching `.context/0X_*.md` contract whenever domain invariants, types, or boundaries change.
   - If a new subsystem is added, run `python "C:\Users\NaphierNODE\.gemini\config\skills\graphify-icm\scripts\scan_manifest.py" .`, create the next gapless sequential `.context/` file, and register it in `.context/00_system_architecture.md`.
   - Refresh the AST graph manually via `npm run graph` (or automatically via installed Git hooks on commit/checkout/merge).
