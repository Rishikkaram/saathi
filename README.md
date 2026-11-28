# Saathi — Pregnancy & Maternal Health Companion

![Saathi project banner](assets/banner.svg)

![React](https://img.shields.io/badge/React-Frontend-61DAFB) ![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E) ![Vite](https://img.shields.io/badge/Vite-Build-646CFF) ![Status](https://img.shields.io/badge/Status-Educational%20prototype-b87592)

Saathi is a web-based maternal health companion designed to help expectant parents organize pregnancy information, track daily wellbeing, and navigate pregnancy and early parenthood through a single interface.

## Features

- Pregnancy progress dashboard and week-by-week baby development timeline
- Symptom logging, appointment management and emergency information
- AI-assisted health information and nutrition analysis
- Food image classification and meal analysis
- Labor tools, including kick and contraction tracking
- Partner support and postpartum hubs
- Baby hub with vaccination, milestone and growth tracking
- Memories and personal journaling
- Account authentication and personalized profiles

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, React Router, CSS |
| Authentication and database | Supabase, PostgreSQL |
| AI integrations | Google Gemini, OpenRouter |
| Image classification | Hugging Face inference |

## Application showcase

Screenshots from the application interface; these are not evidence of clinical validation or comprehensive functionality testing.

### Pregnancy dashboard

Pregnancy tracking, kick counter, contraction timer and symptom tracking.

![Pregnancy dashboard](assets/Screenshot%202026-11-28%20232710.png)

### Essential health tools

Emergency information, AI assistant and appointment management.

![Essential health tools](assets/Screenshot%202026-11-28%20232747.png)

### Nutrition tracker

AI-generated meal estimates and an experimental nutrition rating. The displayed Baby Growth Score is not a measure of fetal growth.

![Nutrition tracker](assets/Screenshot%202026-11-28%20232828.png)

### Partner hub

Partner support tools, checklist and appointment management.

![Partner hub](assets/Screenshot%202026-11-28%20232845.png)

### Memory timeline

Personal journaling and pregnancy milestones.

![Memory timeline](assets/Screenshot%202026-11-28%20232902.png)

## Application architecture

![Current Saathi application architecture](assets/architecture.svg)

## Getting started

Prerequisites: Node.js 18+ and a Supabase project.

```bash
git clone https://github.com/Rishikkaram/saathi.git
cd saathi
npm ci
```

Copy `.env.example` to `.env` and configure your Supabase URL and public anon key. Run `supabase/schema.sql` in the Supabase SQL editor to create the initial profile table and its row-level security policies.

```bash
npm run dev
```

Open the local URL printed by Vite. To create a production build, run `npm run build`.

**Setup limitation:** The checked-in schema covers profiles only. Additional tables and access policies are required for the other features. AI integrations require additional configuration and security improvements before public deployment.

## Project structure

```text
src/
  components/    Reusable UI, AI chat, timeline and labor tools
  pages/         Dashboard, nutrition, baby, partner and postpartum hubs
  lib/           Supabase client, authentication and shared hooks
  App.jsx        Application routes
supabase/
  schema.sql     Initial database schema
```

## Security and privacy

Supabase authentication and profile-level row-level security are implemented in the repository. Complete database policies still require verification. The current AI integrations use client-side environment variables; moving private API credentials to authenticated server-side functions is a planned improvement. Do not deploy with private provider keys embedded in the frontend or enter real patient data into an unverified demo.

## Project status and roadmap

This is a student-developed prototype. Features listed above are represented in the source code; end-to-end functionality and clinical accuracy have not been independently validated.

- Move AI requests to secure backend functions
- Complete and verify database schema and access policies
- Add automated tests, screenshots and deployment documentation
- Improve accessibility and error handling

## Disclaimer

Saathi is an educational software prototype, not a medical device or a substitute for professional medical advice, diagnosis or treatment. AI-generated information may be inaccurate. Consult a qualified healthcare professional for medical decisions.

## Author

Developed by [Rishikkaram](https://github.com/Rishikkaram).
