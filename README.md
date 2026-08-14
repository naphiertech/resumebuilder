# 📄 Resume Editor — Visual A4 Resume Builder

<div align="center">

![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-orange?style=for-the-badge)

**A high-performance visual A4 resume builder with real-time live preview, universal custom sections, drag-and-drop reordering, and native ATS-compliant PDF & Word DOCX export.**

[Live Demo](https://resumebuilder.local) • [Developer Portfolio](https://naphier-portfolio.vercel.app/) • [Report Bug](https://github.com/naphiertech)

</div>

---

## 🌟 Overview

**Resume Editor** is a developer-focused, distraction-free resume builder that treats your resume as a real **ISO 216 A4 (210 × 297mm)** document. Instead of filling out rigid, disconnected forms and guessing what the final output looks like, the live preview updates continuously as you type with 1:1 visual fidelity.

All data is managed 100% on the client side with browser `localStorage`, ensuring complete privacy without requiring an account or sending data to external tracking servers.

---

## ✨ Key Features

- **⚡ Real-Time Live Preview Mirror**: Direct split-screen workspace where changes in the editor reflect instantaneously on the A4 document canvas.
- **🔄 Drag-and-Drop Reordering**: Smooth drag-and-drop support for sections and individual entry cards powered by `@dnd-kit` with pointer and touch sensors.
- **🧩 Universal Custom Section System**: Easily create custom sections (*Awards, Certifications, Publications, Volunteer Experience, Leadership, etc.*) with dynamic schema fields.
- **📄 Dual Native Export**:
  - **Vector PDF**: Crisp, ATS-machine-readable single-page PDF with selectable text generated via `@react-pdf/renderer`.
  - **Editable Word DOCX**: Native Microsoft Word document with proper tab stops, bullet levels, and clean styles generated via `docx`.
- **📱 Fully Responsive**: Optimized layouts across Desktop (split-screen), Laptop, Tablet (adaptive tab switcher), and Mobile phones with auto-fit preview scaling.
- **🌓 Dark & Light Mode**: Clean, high-contrast dark theme and minimal editorial light mode.
- **🔒 100% Private & Local**: Zero accounts, zero tracking. All resume data remains strictly in your browser.
- **⏪ Undo / Redo History**: Full history management with keyboard shortcuts and debounce tracking.

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (version 18 or higher recommended)
- [npm](https://www.npmjs.com/) or `yarn` / `pnpm`

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/naphiertech/resumebuilder.git
   cd resumebuilder
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to:
   ```text
   http://localhost:5173/
   ```

---

## 🛠️ Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Vite local development server |
| `npm run build` | Runs TypeScript typecheck (`tsc`) and compiles production bundle to `dist/` |
| `npm run preview` | Locally preview production build |

---

## 🏗️ Architecture & Project Structure

```text
resumebuilder/
├── public/
│   └── landing/screenshots/      # High-resolution production showcase images
├── src/
│   ├── components/
│   │   ├── editor/               # Resume section accordion cards & forms
│   │   │   ├── custom/           # Universal custom section editor & modal
│   │   │   ├── EditorHeader.tsx  # Workspace toolbar & actions
│   │   │   └── EditorWorkspace.tsx # Draggable section container
│   │   ├── preview/              # Live A4 document canvas & zoom controls
│   │   │   ├── A4Document.tsx    # ISO 216 proportions container
│   │   │   ├── FocusPreview.tsx  # Distraction-free full-screen preview
│   │   │   └── ZoomControls.tsx  # Synchronized zoom toolbar
│   │   ├── export/               # PDF & Word DOCX generation modals
│   │   └── ui/                   # Reusable minimal UI primitives (Button, Modal, Input)
│   ├── features/
│   │   └── resume/
│   │       ├── store/            # Zustand resume store with localStorage & history
│   │       ├── types/            # TypeScript data contracts & schemas
│   │       └── utils/            # DOCX / PDF exporters & ID generators
│   ├── landing/                  # Marketing homepage components
│   │   ├── components/           # Hero, Navbar, DeviceShowcase, PageLoader, Footer
│   │   └── LandingPage.tsx       # Root public landing route
│   ├── templates/                # Resume layout templates (Developer Standard)
│   ├── App.tsx                   # Client-side router ('/' landing & '/editor')
│   └── main.tsx                  # React entry point
└── package.json
```

---

## 👨‍💻 Author & Connect

Created with passion by **Naphier**.

- 🌐 **Portfolio**: [naphier-portfolio.vercel.app](https://naphier-portfolio.vercel.app/)
- 🐙 **GitHub**: [@naphiertech](https://github.com/naphiertech)
- 💼 **LinkedIn**: [Awalie Naphier](https://linkedin.com/in/awalie-naphier-b-0551983b5)
- 𝕏 **X (Twitter)**: [@bagatata05](https://x.com/bagatata05)
- 📘 **Facebook**: [facebook.com/naph05](https://facebook.com/naph05)

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
