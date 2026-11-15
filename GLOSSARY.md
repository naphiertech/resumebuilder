# Naphix Resume Builder

A client-first A4 resume builder and workspace with deterministic document importing, lossless portable snapshots, and proxied AI job matching.

## Core Domain

**Resume Snapshot**:
A self-contained, SHA-256 checksummed representation of a user's resume, section order, and template settings that can be embedded inside exported `.pdf` and `.docx` files or saved as a standalone `.nresume` file for lossless re-import.
_Avoid_: Backup file, state dump, JSON export

**Universal Custom Section**:
A user-defined resume section with a configurable schema of typed fields (text, date range, location, bullets, URL) that participates in global section ordering and renders identically across DOM preview, Vector PDF, and Native Word DOCX.
_Avoid_: Extra block, misc section, freeform text box

**Staged Import Review**:
The mandatory interactive staging step after the 10-stage deterministic parser extracts a PDF or DOCX resume, allowing the user to inspect confidence scores and edit parsed fields before mutating the active workspace store.
_Avoid_: Direct upload, raw parse dump

## Motion & UI Surface Domain

**Surface Presence**:
The two-phase lifecycle (`is-open` entrance followed by `is-closing` exit before DOM unmount) governing transient overlays such as modals, full-screen focus previews, and anchored dropdown menus.
_Avoid_: Conditional toggle, hard unmount, instant hide

**Anchored Dropdown**:
A contextual menu or popover that scales from the corner or edge of its trigger (`data-origin`) with asymmetric open (`250ms`) and close (`150ms`) durations.
_Avoid_: Centered popover, floating modal

**Grid Disclosure**:
An accordion or collapsible card whose body animates height via CSS Grid track interpolation (`grid-template-rows: 0fr` to `1fr`) paired with a vertical chevron flip (`scaleY(-1)`), avoiding JavaScript height measurement.
_Avoid_: Height hack, max-height transition, display-none toggle
