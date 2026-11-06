# CloudPedagogy AI System Navigator

The **AI System Navigator** is the flagship entry point and decision-support application for the **CloudPedagogy** open-source AI governance suite. It provides higher-education institutions, educators, academic leaders, governance officers, and educational technologists with a guided, context-aware framework to assess AI initiatives, identify governance obligations, and assemble an actionable sequence of tools.

Built as a lightweight, zero-dependency, local-first web application, the Navigator operates entirely in the browser with no tracking, no server-side databases, and complete data sovereignty.

---

## 🌟 Core Purpose & Governance Mission

Navigating the ethical, technical, and regulatory landscape of artificial intelligence in education is complex. Institutional stakeholders frequently ask:
- *Where do we start when introducing AI into curriculum or assessment?*
- *What specific governance artefacts (policies, risk registers, human oversight frameworks) do we need?*
- *In what chronological order should governance tools be applied?*
- *How do we ensure transparency, academic integrity, and environmental sustainability?*

The AI System Navigator answers these questions by:
1. **Contextualising the AI Initiative**: Capturing optional system profiles, institutional contexts, and lifecycle stages.
2. **Recommending Ordered Pathways**: Mapping projects to one of seven proven governance pathways in chronological execution order.
3. **Injecting Output Deliverables**: Dynamically tailoring tool recommendations to satisfy specific required governance outputs (e.g., Risk Registers, AI Policy, Human-in-the-Loop Frameworks).
4. **Providing Actionable Guidance**: Explaining *why* each tool is recommended, *what* artefacts it generates, and *how* to launch it.
5. **Ensuring Local Data Portability**: Enabling users to save, reopen, duplicate, and export assessments as structured JSON and Markdown without sending any data off-device.

---

## 🧭 The 5-Step Decision Journey

The Navigator guides users through a structured 5-step wizard with built-in keyboard navigation, progress tracking, and draft autosaving:

```
[ Step 1: Start & System Profile ]
               │
               ▼
   [ Step 2: Context Selection ]
               │
               ▼
    [ Step 3: Lifecycle Stage ]
               │
               ▼
   [ Step 4: Desired Outputs ]
               │
               ▼
[ Step 5: Recommendations & Export ]
```

### 1. Step 1: Start & Optional System Profile
Users can proceed immediately or optionally define metadata for the AI system being evaluated:
- **System Name**: Name or code of the AI initiative (e.g., "Automated Formative Feedback Pilot").
- **Purpose & Description**: The educational or administrative problem the system addresses.
- **Department / Faculty**: The organisational unit deploying or overseeing the tool.
- **Responsible Person / Role**: Lead academic, project owner, or compliance lead.
- **Indicative Risk Classification**: Self-assessed preliminary risk rating (*Minimal*, *Low*, *Medium*, *High*, or *Unassigned*). A clear disclaimer notes that this is an indicative triage indicator rather than formal statutory certification.

### 2. Step 2: Context Selection
Selects the primary educational or institutional domain from seven core areas:
- **Assessment AI**: Formative/summative grading, AI-assisted feedback, rubric alignment, academic integrity.
- **Curriculum & Learning Design**: AI-assisted module refactoring, syllabus modernisation, simulation.
- **Academic Research**: AI-assisted research literature reviews, data analysis, ethical oversight.
- **Institutional Strategy & Policy**: Enterprise AI guidelines, capability maturity, risk registers, compliance.
- **Educator Development**: Staff AI literacy, capability benchmarking, pedagogical AI competencies.
- **Student-Facing AI Systems**: Student-facing tutors, chatbots, advising bots, direct student interaction.
- **Technical Infrastructure & Integration**: API connectivity, LMS integrations, security architectures.

### 3. Step 3: Lifecycle Stage
Selects where the system currently resides in its deployment lifecycle:
- **Exploring**: Investigating possibilities, ideation, initial capability assessment.
- **Designing**: Defining requirements, pedagogy, workflows, and risk parameters.
- **Developing**: Building, configuring models, integrating with campus platforms.
- **Implementing**: Piloting with students or rolling out across cohorts.
- **Reviewing**: Auditing, measuring outcomes, incident reporting, compliance monitoring.

### 4. Step 4: Desired Governance Outputs
Allows multi-selection of target governance artefacts:
- **AI Policy & Guidelines**: Institutional rules, acceptable use statements, syllabus disclosures.
- **Governance Risk Register**: Structured risk identification, mitigation strategies, severity scoring.
- **Human-in-the-Loop Decision Framework**: Decision authority matrices, human override protocols, appeal paths.
- **Capability Maturity Report**: Benchmark current readiness against maturity stages.
- **Structured Governance Workflow**: Step-by-step workflow models, handoffs, and verification gates.
- **AI Usage Guidance**: Concrete student/staff guidance, syllabus notices, and ethical boundaries.

### 5. Step 5: Recommendations & Implementation Plan
Presents the tailored governance roadmap:
- **Primary Governance Pathway**: Named pathway with rationale.
- **Ordered Implementation Sequence**: Chronologically ordered Core and Supporting tools.
- **Direct Tool Launch**: One-click launching into live CloudPedagogy web applications or specification status.
- **Deliverable-Specific Guidance**: Explanatory cards showing which tools satisfy the outputs selected in Step 4.
- **System Profile Summary**: Formatted profile metadata with indicative risk badge.
- **Export & Management**: Download as JSON or Markdown, save locally, or reset for a new assessment.

---

## 🛤️ The 7 Governance Pathways

The application includes seven predefined, expert-designed governance pathways:

| Pathway ID | Pathway Name | Primary Domain | Focus Area |
| :--- | :--- | :--- | :--- |
| `assessment-path` | **Assessment AI Governance Pathway** | Assessment | Evaluates integrity, rubric design, human verification, and bias in automated grading/feedback. |
| `curriculum-path` | **Curriculum AI Design Pathway** | Curriculum | Refactors syllabi, maps learning outcomes, ensures pedagogic alignment and integrity. |
| `research-path` | **Academic Research AI Governance Pathway** | Research | Rigorous ethics review, reproducible data workflows, and methodology documentation. |
| `institutional-path` | **Institutional AI Strategy & Policy Pathway** | Institutional | High-level risk scanning, capability maturity benchmarking, and institutional roadmaps. |
| `educator-path` | **Educator AI Capability Pathway** | Educator | Identifies staff skills gaps, self-assessments, and professional development journeys. |
| `student-path` | **Student AI Experience Pathway** | Student | Student-facing guardrails, transparency disclosures, and ethical usage boundaries. |
| `technical-path` | **Technical AI Integration Pathway** | Technical | Infrastructure audits, model governance, data pipelines, and security architecture. |

---

## 🎯 Recommendation Sequencing & Context Tailoring

- **Chronological Execution Order**: Pathway tools follow logical operational order (e.g., scoping and risk scanning before deep workflow design and auditing). Tools are never artificially sorted by governance layer numbers or alphabetical names.
- **Dynamic Output Promotion**: When specific deliverables are selected in Step 4, corresponding tools are dynamically promoted to active/core recommendations:
  - *Structured Governance Workflow* ensures `wf-gov-designer` is recommended.
  - *AI Usage Guidance* promotes `ai-integrity` in curriculum contexts and `human-ai-decision` in other contexts.
  - *Risk Register* promotes `gov-risk-scanner`.
  - *Capability Maturity Report* promotes `gov-maturity`.
  - *Human-in-the-Loop Framework* promotes `human-ai-decision`.
- **Sustainability Review Integration**: The 10th CloudPedagogy application—**AI Sustainability Impact Review System** (`ai-sustainability-impact-review`)—is fully integrated into relevant pathways to assess environmental, energetic, and lifecycle sustainability.

---

## 💾 Local Persistence, Data Portability & Safety

The Navigator is built around a **local-first, zero-leakage** data architecture:

### Draft Autosave & Session Restoration
- Any progress through the wizard is continuously persisted to browser `localStorage` (`cloudpedagogy_navigator_draft_v1`).
- Navigating back and forth preserves all radio selections, checkboxes, and system profile inputs.
- Refreshing the page automatically restores the active draft.
- Clicking **Reset Assessment** on Step 5 triggers a confirmation dialog to prevent accidental data loss.

### Saved Assessments Modal
- Users can save completed assessments under `cloudpedagogy_navigator_saved_assessments_v1`.
- Access the modal from the header button (showing live badge count) or Step 5.
- **Reopen**: Restores a saved assessment directly into the wizard.
- **Duplicate as Draft**: Clones an existing assessment as a fresh draft with `(Copy)` suffix.
- **Delete**: Safely removes individual assessments with user confirmation.

### Data Portability & Backup Archives
- **Export Single Assessment (JSON)**: Produces an authenticated JSON document conforming to `schemaVersion: 1`.
- **Export Governance Summary (Markdown)**: Generates a human-readable, publication-ready `.md` report complete with system metadata, indicative risk level, recommended pathway steps, rationales, deliverable mappings, and tool links.
- **Multi-Record Backup Archive**: Creates a comprehensive backup file containing all saved assessments.
- **Seamless JSON Import**: The UI import control automatically detects whether an uploaded file is a single assessment or a multi-record backup archive, validating schema and restoring records without data corruption.

### Storage Boundaries & Volatile Fallback
- If `localStorage` is disabled, restricted (e.g., private browsing mode), or full (`QUOTA_EXCEEDED_ERR`), the Navigator automatically switches to an in-memory session store.
- Users are presented with a clear banner explaining that data will persist for the active browser session only and prompting them to export JSON copies.

---

## 🔒 Security, Privacy & Compliance

- **100% Client-Side Execution**: Runs entirely in the user's browser. No form data, system names, or governance selections are transmitted to any server.
- **Zero Telemetry**: No third-party trackers, external fonts, or analytics beacons.
- **Zero Database Dependencies**: No cloud database or credentials required.
- **XSS Prevention**: All user-provided fields (system name, description, department, role) are strictly escaped before DOM insertion.
- **Relatively-Path Assets**: Built with `./assets/...` relative asset paths, allowing deployment to any subfolder, S3 bucket, or offline environment without absolute URL mismatches.

---

## 🛠️ Tool Registry (29 Tools Across 6 Layers)

The application maintains a typed registry of 29 CloudPedagogy tools spanning Layers 0 through 5:

- **Layer 0 — Foundational Architecture**: AI System Governance Passport (`gov-passport`).
- **Layer 1 — Governance Engineering**: Workflow Governance Designer, Governance Risk Scanner, Human-AI Decision Record, Governance Maturity Assessment, AI Ethics Review System, **AI Sustainability Impact Review System**, AI Incident Register.
- **Layer 2 — Strategic Management & Dashboards**: Programme Governance Dashboard, AI Capability Dashboard, ML Model Governance Engine.
- **Layer 3 — Pedagogy & Curriculum Transformation**: Curriculum Alignment Mapping Engine, Pathway Personalisation Engine, AI-Assisted Curriculum Refactoring Tool, Curriculum Simulation Tool, Shared Module Repository System, Video Learning Mapper.
- **Layer 4 — Assessment & Integrity**: Assessment Design Engine, AI Integrity Design Tool, AI Capability Self-Assessment Tool, Scenario Stress-Testing Engine, Capability Programme Mapping Engine, Capability Gaps & Risk Engine, Evidence Pack Generator, Curriculum Change Manager.
- **Layer 5 — Research, Integration & Delivery**: Research Workflow Engine, Capability Studio, Integration Engine, Integration SDK (Spec), Course Engine (Spec).

Tools with active hosted instances include direct launch buttons; tools in active specification display a clear status indicator.

---

## 💻 Development & Testing

### Prerequisites
- **Node.js**: v20.x or v22.x (LTS recommended)
- **npm**: v9.x or v10.x

### Installation
```bash
git clone https://github.com/CloudPedagogy/cloudpedagogy-ai-system-navigator.git
cd cloudpedagogy-ai-system-navigator
npm install
```

### Local Development Server
```bash
npm run dev
```
Starts the Vite local dev server at `http://localhost:5173/`.

### Code Quality & Linting
```bash
npm run lint
```
Runs ESLint with TypeScript linting rules across the codebase.

### Type Checking
```bash
npx tsc --noEmit
```
Verifies strict TypeScript compilation without emitting JavaScript.

### Test Suite Execution
```bash
npm test
```
Runs the full Vitest suite (71+ unit and integration tests covering navigation, recommendation logic, storage resilience, schema validation, markdown generation, accessibility, and tool registries).

### Production Build
```bash
npm run build
```
Executes TypeScript compilation and Vite bundling into the `dist/` directory.

### Previewing the Production Build
```bash
npm run preview
# or
python3 -m http.server 8000 --directory dist
```

---

## 🤖 Continuous Integration

A standard GitHub Actions workflow (`.github/workflows/ci.yml`) automatically validates every push and pull request to the `main` branch across supported Node.js environments:
- Ubuntu Latest with Node.js 20.x and 22.x
- Clean dependency installation (`npm ci`)
- Lint verification (`npm run lint`)
- Type verification (`npx tsc --noEmit`)
- Unit and integration tests (`npm test`)
- Production bundle verification (`npm run build`)

---

## ⚠️ Advisory Notice

> [!IMPORTANT]
> The **CloudPedagogy AI System Navigator** provides structured educational and operational guidance to assist institutions in designing and governing AI implementations. The generated pathways, recommendations, risk classifications, and export artefacts do **not** constitute formal legal advice, regulatory compliance certification, or statutory auditing under the European Union Artificial Intelligence Act (EU AI Act), UK AI Regulations, US Federal frameworks, or other regional jurisdictions. Institutions must engage qualified legal and regulatory counsel for binding compliance determinations.

---

## 📄 Licence

This project is open-source software licensed under the **MIT Licence**. See the [LICENSE](LICENSE) file for details.
