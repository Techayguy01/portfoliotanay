# Tanay Bhadade Portfolio

A modern React + Vite portfolio website showcasing AI engineering experience, selected case studies, and a playful retro Nokia-style interface mode.

## What’s included

- Recruiter-friendly portfolio presentation with role, projects, skills, education, and contact sections
- Interactive mode toggle between a polished modern layout and a retro phone-inspired experience
- Custom project cards with technical highlights and demo/source links
- Built with React, TypeScript, Tailwind CSS, and Vite

## Tech stack

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Lucide icons
- Audio and interactive keyboard support for retro mode

## Quick start

### Prerequisites

- Node.js 18+ recommended

### Install

```bash
npm install
```

### Run locally

```bash
npm run dev
```

Open the app at `http://localhost:3000`.

### Build for production

```bash
npm run build
```

### Preview production build

```bash
npm run preview
```

## Project structure

- `src/App.tsx` — main application shell and mode toggle
- `src/components/` — reusable UI components for portfolio views
- `src/data.ts` — portfolio content, projects, skills, and experience data
- `src/types.ts` — shared TypeScript interfaces
- `src/utils/audio.ts` — sound effects and retro interactions

## Notes

- This repo is configured as a private Vite app.
- No external API key is required for the local portfolio experience.
