# GEMINI.md — Graphify + ICM Directives

## Graphify + ICM Architecture Protocol

1. **Master Context & Contract Routing**:
   - Read `.context/00_system_architecture.md` first to locate active contracts:
     - `.context/01_design_tokens.md`
     - `.context/02_api_and_server_boundaries.md`
     - `.context/03_domain_importer.md`
     - `.context/04_domain_jobmatch.md`
     - `.context/05_domain_portability.md`
     - `.context/06_domain_resume.md`
     - `.context/99_icm_execution_protocol.md`
2. **AST Knowledge Graph**:
   - Inspect `graphify-out/graph.json`, `graphify-out/obsidian/`, or query `codebase-memory-mcp` before cross-module edits.
3. **Lifecycle Maintenance**:
   - Keep `.context/` contracts synchronized with code changes (zero phantom files, gapless sequential numbering).
   - Run `npm run graph` to regenerate `graphify-out/` when needed (Git `post-commit`, `post-checkout`, and `post-merge` hooks are installed).
