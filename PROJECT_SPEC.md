# Project Specification

## 🎯 Project Purpose
The AI System Navigator serves as the intelligent entry point for the CloudPedagogy ecosystem. It guides educational leaders and researchers through a 5-step decision journey to baseline their AI requirements and identify a structured pathway of specialized CloudPedagogy tools.

## 💻 Technology Stack
- **Core**: HTML5, TypeScript
- **Bundler**: Vite
- **Styling**: Vanilla CSS (Custom Design System)
- **Deployment**: Static AWS S3 Hosting

## 🏗️ Architecture
- **Static & Local-First**: The application runs entirely in the browser. No data is sent to external servers, ensuring privacy and speed.
- **State-Driven**: UI components are rendered based on a central `AppState` object.
- **Component-Based**: Built using plain TypeScript functions for rendering, avoiding the overhead of heavy frameworks like React or Vue.

## 🗺️ User Journey
1. **Start**: Initial discovery and onboarding.
2. **Context**: Defining the primary goal (Curriculum, Assessment, Research, etc.).
3. **Stage**: Identifying the maturity of the project (Exploring, Developing, Reviewing).
4. **Output**: Selecting the desired tangible results (Workflows, Risk Profiles, Evidence Packs).
5. **Results**: Generating a visual pathway of recommended tools with specific rationales and an exportable Markdown roadmap.

## 🛡️ Governance & Layer 0
The **AI System Governance Passport** (Layer 0) is a mandatory foundation for all governance-centric pathways. The system ensures that before deep implementation (Layers 1-4), the core system definition and oversight model are established.

## 🧩 Tool Pathway Logic
Pathways are determined by a matching engine (`src/data/pathways.ts`) that weighs the user's context, stage, and output requirements against the capabilities of the 20+ tools in the CloudPedagogy registry.

## ☁️ Deployment Model
- **Platform**: AWS S3 Static Website Hosting.
- **Base Path**: Relative pathing (`./`) ensures portability.
- **Deployment**: Single folder upload (`dist/`).

## 🚫 Constraints
- **No Backend**: All logic is client-side.
- **No Auth**: Open access for immediate utility.
- **No External APIs**: Independent and resilient; works offline if needed.
- **No Persistent Database**: Local-first state management only.
