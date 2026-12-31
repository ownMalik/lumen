# SPM Lab Task — Project Planning for **Lumen v1.0**

**Course:** Software Project Management (SPM)  
**Lab title:** From Brief to Baseline — WBS, Estimation, Schedule and Risk Plan for a MERN + GenAI Web Application  
**Type:** Group lab task (4–5 students per group) · **Total marks:** 100

| | |
| --- | --- |
| **Group ID** | ______________ |
| **Members (name + student ID)** | 1. ______________________ 2. ______________________ 3. ______________________ 4. ______________________ 5. ______________________ |
| **Lab issued** | Week ____ (____________) |
| **Due** | Week ____ (____________), ____________ |
| **Weight** | ____% of coursework |
| **Lecturer / Tutor** | ______________________ |
| **Submission** | ______________________ (e.g., Moodle / Teams / shared drive) |

---

## 1. Scenario

**Lumen** is an AI-augmented *Web 2.0 creative community*. Members publish short posts called **Sparks**, like and save them, discuss them in comments, fork them with visible remix lineage, and collaborate with a Gemini co-pilot that can draft, critique and remix content. The product is built on the MERN stack (MongoDB, Express, React, Node.js), uses MongoDB Atlas for data, Google AI Studio (Gemini) for the AI features, and Server-Sent Events for live updates.

A first working prototype exists and is provided with this task (`client/`, `server/`, `README.md`). It fixes the product vision and shows what "done" looks like, but it is **not production-ready**: there is no automated test suite, no CI/CD or deployment configuration, and hardening, accessibility, security review, user acceptance testing and handover still need to be planned.

Lumen's founders have engaged your five-person studio to plan the delivery of **Lumen v1.0**, a production-ready release, within a **12-week delivery window**. Before committing money, they want a credible, defensible project plan.

Your team must produce **one integrated project plan** containing:

1. Scope, Work Breakdown Structure (WBS) and WBS dictionary
2. Effort and cost baseline (estimation)
3. Schedule, resource plan and Gantt chart
4. Risk management plan (risk register, matrix, responses, contingency reserve)
5. A one-page executive summary for the founders

> **The plan must be internally consistent.** The WBS defines the work, the estimate prices *that* work, the schedule sequences *that* work within team capacity, and the risk plan protects the cost and schedule baselines. Marks are lost when the documents disagree with each other (e.g., the estimate says 8 person-months but the schedule implies 20).

---

## 2. Learning outcomes

By completing this task you should be able to:

1. Define project scope and decompose it into a deliverable-oriented WBS with a WBS dictionary.
2. Estimate effort and cost using a recognised technique (COCOMO, function points / use case points, or story points), with explicit assumptions, and cross-check the result with an independent method.
3. Build a precedence-based schedule and Gantt chart, identify the critical path, and balance resources across a team.
4. Identify, analyse and plan responses to project risks using probability–impact assessment, and size a contingency reserve.
5. Communicate a coherent, professional project plan to a non-technical sponsor.

---

## 3. Project brief and baseline facts

Read `README.md` and skim `client/src` and `server/src` before you start. You do **not** need to run the application, but you must understand what it does and how big it is.

### 3.1 The prototype at a glance

| Item | Baseline |
| --- | --- |
| Product | Lumen — AI-augmented Web 2.0 creative community ("Sparks") |
| Stack | React 19, React Router 7, Vite 8, Tailwind CSS 4, lucide-react · Express 5, Mongoose 9, MongoDB Atlas, `@google/genai` (Gemini), JWT + bcrypt, express-rate-limit, SSE · npm workspaces |
| HTTP endpoints | **28** — auth 4, sparks 9, comments 3, users 2, AI 8, plus `GET /api/events` (SSE) and `GET /api/health` |
| Data model | 4 Mongoose models: User, Spark, Comment, Digest |
| Client | 6 pages (Explore, Studio, Pulse, Saved, Profile, SparkDetail), 9 components, 2 contexts (Auth, Toast) |
| Codebase size | 41 source files, **≈ 3,960 LOC** (server ≈ 1,340 over 19 files, including the seed dataset; client ≈ 2,620 over 22 files) |
| Seed data | 5 makers, 12 Sparks, 11 comments (`npm run seed`) |
| Gaps | No automated tests, no CI/CD or deployment configuration, no monitoring/operations runbook |
| Useful scripts | `npm run dev`, `npm run seed`, `npm run check` (client build + server syntax check), `npm run build`, `npm start` |

### 3.2 Scope of Lumen v1.0

**In scope** (the product baseline your plan must cover):

1. **Accounts & profiles** — register / login / one-click demo login, JWT sessions, profiles, stats and top-makers leaderboard.
2. **Sparks & discovery** — create, edit, delete; Explore feed with trending / newest / most-loved sorting; category, tag and full-text search; pagination; view counter; tags; saved collection.
3. **Social & remix** — likes, saves, threaded comments with delete-own, remix lineage ("Forked from…") and remix descendants.
4. **AI co-pilot (Gemini)** — draft, enhance, critique, remix, streaming chat, Community Pulse digest and status endpoints, including graceful degradation when no API key is configured.
5. **Real-time** — Server-Sent Events broadcasting newly published Sparks.
6. **UI/UX & accessibility** — responsive dark "midnight atelier" design, modals, toasts, keyboard and mobile usability, basic accessibility conformance.
7. **Platform, quality & operations** — test suite, CI pipeline, environment configuration, production build, hosting, monitoring and error reporting.
8. **Documentation & handover** — deployment runbook, user guide, admin/operations notes and handover session.

**Out of scope for v1.0** (do not plan work for these): native mobile apps, payments or subscriptions, image/video uploads, direct messaging, an admin/moderation console, multi-language support, offline mode.

### 3.3 Planning parameters and assumptions

Use the following defaults unless your lecturer announces otherwise. **You may change any parameter, but you must state it and justify it.**

| Parameter | Default for this task |
| --- | --- |
| Delivery window | 12 weeks (Weeks 1–12), starting Monday of Week 1 |
| Working calendar | 5-day week, 8 h/day (40 h); 1 **person-month (PM)** = 160 productive hours = 20 person-days |
| Team | 5 members: Project Manager / Scrum Master; Frontend Developer; Backend Developer; AI/Integration Developer; QA Engineer (you may rename or combine roles, but keep 5 people) |
| Team capacity | 30 productive hours per member per week (0.75 FTE) → 5 × 30 × 12 = **1,800 person-hours = 11.25 PM**; apply a personal-time allowance only if you justify it |
| Labour cost | Blended rate of **USD 4,000 per person-month** (or the local-currency rate given in class) |
| Overheads | 10% of labour cost (management, tools, facilities) |
| Contingency reserve | Justified in Task 4; at least 10% of base labour cost |
| Currency & rounding | One currency throughout; PM to 1 decimal place; costs to the nearest whole currency unit |

### 3.4 Assumed non-labour unit costs

These are **planning assumptions for this exercise** — you may also research current prices and cite your sources instead.

| Item | Assumed cost |
| --- | --- |
| MongoDB Atlas M0 (development) | Free |
| MongoDB Atlas M10 (production, 3 months) | USD 60 / month |
| Application hosting — API + static client (3 months) | USD 25 / month |
| Domain name | USD 15 / year |
| Google AI Studio (Gemini API) | Free tier for development; USD 100 one-off budget for the production pilot |
| Version control & planning tools (GitHub Free, GanttProject, spreadsheets) | USD 0 |

---

## 4. Tasks

> **Format note:** Present your answers in the order below, using the section numbers T1–T5. Keep all working (formulas, intermediate values) visible — in the report and in the supporting workbook. Marks are awarded for *correct reasoning and traceability*, not for pretty tables alone.

### Task 1 — Scope and Work Breakdown Structure (20 marks)

**Produce:**

**(a) Scope boundary (3 marks).** A short scope statement (3–5 sentences) plus your final in-scope / out-of-scope lists. Start from §3.2, and add **at least one additional exclusion** of your own that a real client might realistically request, with a one-line justification.

**(b) Work Breakdown Structure (11 marks).** A deliverable-oriented WBS that:
- has at least **3 levels** (Level 1 = project, Level 2 = major deliverable areas, Level 3 = work packages);
- contains at least **25 work packages** at the lowest level, each sized to roughly **1–10 person-days** (re-plan anything larger by decomposing it further);
- uses a consistent hierarchical code (1.0, 1.1, 1.1.1 …);
- satisfies the **100% rule** — every deliverable in §3.2 is covered, and nothing outside scope appears;
- is **deliverable-oriented**: lowest-level items are outcomes (deliverables), not vague ongoing activities such as "Testing" or "Development";
- is presented both as a **WBS tree diagram** (see Appendix D for tools) and as a numbered table with effort estimates per work package.

**(c) WBS dictionary (6 marks).** Complete a WBS dictionary entry for **at least 10 work packages**, covering **every Level-2 branch**. Use the template in Appendix A. Acceptance criteria must be testable (a reviewer must be able to say "done / not done").

**Marks guide:** scope boundary 3 · WBS structure, granularity, 100% rule and coding 11 · WBS dictionary 6.

---

### Task 2 — Effort and Cost Estimation (25 marks)

**(a) Primary estimation method (10 marks).** Choose **one** method and apply it completely, showing formulas, substituted values and units at every step. Cite the textbook or source for every constant, weight and factor you use.

| Option | What you must show |
| --- | --- |
| **A. COCOMO** (Basic or Intermediate COCOMO 81, or COCOMO II) | Size in KLOC (or FP) with derivation; project mode/scale factors and cost drivers (EAF) with justification; effort (PM) and schedule (months) calculations; how you treated the existing ~4.0 KLOC prototype (reused, adapted, or ignored) and why. |
| **B. Function Points or Use Case Points** | Transaction and data function counts derived from the brief/endpoints (EI, EO, EQ, ILF, EIF → UFP → AFP), **or** actors and use cases (UAW, UUCW, UUCP, TCF, ECF → UCP); complexity ratings; productivity factor / effort conversion; resulting effort in PM. |
| **C. Agile story points** | At least **20 user stories** with acceptance criteria; relative estimates (e.g., modified Fibonacci, planning-poker); stated velocity with its basis; sprint cadence (e.g., 6 × 2-week sprints) and capacity check; total effort in person-days/PM. |

Whichever option you choose: state every assumption; keep the arithmetic auditable; round only at the end.

**(b) Independent cross-check (5 marks).** Re-estimate the project with a **different** technique — e.g., bottom-up estimation from your WBS dictionary, analogous estimation, or planning poker — and compare the two results. If they differ by more than 20%, explain the cause of the gap and state which figure you adopt for the baseline and why.

**(c) Cost baseline (7 marks).** A complete cost summary:
- labour cost = adopted effort (PM) × blended rate;
- overheads;
- itemised non-labour costs (monthly items × number of months);
- contingency reserve (linked to Task 4);
- **total budget**, and optionally a cost-by-month or cost-by-sprint profile.

Use the template in Appendix B. Show your calculations.

**(d) Assumption log (3 marks).** At least **6 assumptions** that materially affect the estimate, each with: the assumption, why it is reasonable, and what happens to effort/cost if it proves wrong (one line each).

**Marks guide:** primary method 10 · cross-check 5 · cost baseline 7 · assumption log 3.

---

### Task 3 — Schedule, Resources and Gantt Chart (25 marks)

**(a) Activity list (6 marks).** At least **30 scheduled activities**, each traceable to a WBS ID from Task 1 (add short activities such as project management, reviews and milestone sign-offs if needed, and say where they sit in the WBS). For every activity give: ID, WBS ID, name, duration in working days, effort in person-days, predecessor(s) and dependency type (FS/SS/FF with lag where relevant), assigned role(s). Durations must be justified: **duration ≈ effort ÷ number of people assigned** (e.g., one person cannot do 20 person-days of work in 5 days).

**(b) Network and critical path (6 marks).** For each activity, compute ES, EF, LS, LF and total float (show the forward and backward pass). Identify the **critical path** and its length in working days. If the critical path exceeds the 12-week window (60 working days), revise sequence, parallelism or scope, and present the revised baseline. A network diagram is recommended.

**(c) Milestones (3 marks).** At least **5 zero-duration milestones** with dates and **acceptance criteria**, covering: project kick-off, design sign-off, core platform complete (auth + sparks + data model), feature complete (community + AI + real-time), system test complete / code freeze, UAT sign-off, and deployment + handover. *(You may merge or rename closely related milestones, but the plan must cover kick-off, design, feature-complete, test-complete, UAT and handover, and each milestone needs measurable acceptance criteria.)*

**(d) Resource plan and levelling (5 marks).** A weekly allocation table per role (or per person) and a **resource histogram**. Identify at least one overallocation or idle gap and show how you resolved it (e.g., shifting tasks, supporting testing, pairing, adjusting scope). No member may be scheduled above their weekly capacity; no role should sit idle for the first half of the project and be overloaded at the end.

**(e) Gantt chart (3 marks).** A clear, readable Gantt chart covering Weeks 1–12: calendar header, tasks grouped by WBS, bars, dependency arrows, milestone diamonds, and the critical path highlighted. Provide it full-page landscape (or as a separate file) at a legible size.

**(f) Consistency check (2 marks).** A short table reconciling the numbers: Σ work-package efforts (Task 1) ↔ base estimate (Task 2) ↔ Σ activity efforts (Task 3). Differences must be ≤ 10% or explicitly explained.

**Marks guide:** activity list and dependencies 6 · critical path and float 6 · milestones 3 · resource plan and levelling 5 · Gantt chart 3 · consistency check 2.

---

### Task 4 — Risk Management (20 marks)

**(a) Risk register (8 marks).** At least **10 risks**, written as **cause → risk event → effect** (a risk is something that *might* happen, not an issue that already has). Cover at least: technical, schedule, external/vendor, people, and quality/security categories; and include **at least 2 risks specific to this project's technology and context** (think about the stack, third-party dependencies, user-generated content, credentials, free-tier limits and team structure). For each risk record: ID, category, description, probability (1–5), impact (1–5), score (P × I), rating (L/M/H/E), response strategy (avoid / mitigate / transfer / accept — or exploit/share/enhance for opportunities), **specific response actions**, owner (role), trigger / warning sign, and **residual** probability, impact and score after the response. Use the scales, matrix and template in Appendix C.

**(b) Probability–impact matrix (3 marks).** Plot every risk (by ID) on the 5 × 5 heat map — before and after response if you prefer. Ratings must match the scores in the register.

**(c) Top-5 response plans (4 marks).** For the five highest-rated risks, give a short paragraph each: the response actions, who owns them, what the action costs in time/money, the trigger that activates the contingency plan, and what the contingency plan is.

**(d) Contingency reserve (3 marks).** State the time and money you hold in reserve, how you derived the figure (e.g., expected monetary value of the risks, or a justified percentage of labour), which risks it covers, and how it links to the budget in Task 2 and the schedule buffer in Task 3.

**(e) Quality of insight (2 marks).** Risks are concrete to Lumen rather than generic textbook filler; responses are actionable rather than "monitor closely".

**Marks guide:** register completeness and quality 8 · scales and matrix 3 · top-5 response plans 4 · contingency reserve 3 · project-specific insight 2.

---

### Task 5 — Executive Summary and Internal Consistency (10 marks)

**(a) Executive summary (5 marks).** A single page addressed to Lumen's founders (max ~400 words plus a summary table) that gives: scope in one sentence, duration (weeks and dates), total effort (PM and person-hours), total budget, key milestones/dates, critical-path length, the top 3 risks with one-line responses, and 3 key assumptions. A sponsor should be able to approve or reject the plan from this page alone.

**(b) Consistency self-check (3 marks).** Include the completed checklist from Appendix E (or an equivalent table) showing that the figures reconcile across Tasks 1–4.

**(c) Professional presentation (2 marks).** Clear structure, numbered sections and tables, consistent units, dates and currency, captions, page numbers, table of contents, and a reference list (IEEE or APA) for textbooks/sources used for estimation constants.

**Marks guide:** executive summary 5 · consistency self-check 3 · professional presentation and referencing 2.

---

## 5. Deliverables and submission

| # | Deliverable | Format | Notes |
| --- | --- | --- | --- |
| 1 | **Main report** — `SPM_Lab_<GroupID>.pdf` | PDF, A4, 12–18 pages excluding appendices | Sections T1–T5, references, appendices (dictionary, calculations, contribution statement). 11 pt body text, numbered pages, table of contents. |
| 2 | **Planning workbook** — `SPM_Lab_<GroupID>_Workbook.xlsx` | XLSX/Google Sheet (exported) | Tabs: `WBS`, `Estimate` (with live formulas visible), `Schedule` (ES/EF/LS/LF/float), `Resources` (weekly allocation + histogram), `RiskRegister`. Markers check formulas, not just values. |
| 3 | **Gantt chart** — `SPM_Lab_<GroupID>_Gantt.pdf` (and source file, e.g., `.gan`, `.pod`, `.mpp`) | PDF, landscape A3 or A4 | Also reproduced in the report at reduced size. |
| 4 | **Contribution statement** — Appendix F | In report | Signed/agreed percentages from all members. |

Name every file with your Group ID. Submit through the channel above by the due date. Late submission follows the course policy: ______________________.

---

## 6. Marking rubric (100 marks)

Band descriptors are guides; markers award marks within the band shown for each criterion.

| Criterion | Marks | Excellent | Good | Satisfactory | Needs improvement |
| --- | --- | --- | --- | --- | --- |
| **T1 — Scope & WBS** | 20 | **17–20:** Clear scope boundary with justified exclusion; WBS deliverable-oriented, ≥3 levels, ≥25 well-sized work packages, consistent coding, 100% rule visibly met; dictionary for ≥10 packages across all branches with testable acceptance criteria. | **14–16:** Minor gaps in scope or WBS granularity; dictionary mostly complete and testable. | **11–13:** WBS mixes activities/phases with deliverables or misses/duplicates a scope area; dictionary thin or covers too few packages. | **0–10:** WBS missing major scope, <3 levels, or dictionary absent. |
| **T2 — Effort & cost estimation** | 25 | **21–25:** Method correctly applied end-to-end with cited constants, explicit assumptions, visible calculations and sensible treatment of the prototype; cross-check uses a genuinely different method and explains variance; cost baseline complete and arithmetically correct; assumption log includes consequences. | **17–20:** Method mostly correct with minor slips; cross-check present but shallow; cost baseline complete; assumptions listed. | **13–16:** Method attempted with significant gaps (missing factors, unexplained conversions); weak cross-check; cost table incomplete or not linked to effort. | **0–12:** Method misapplied or numbers unsupported; no proper cost baseline. |
| **T3 — Schedule, resources & Gantt** | 25 | **21–25:** ≥30 activities traceable to WBS with logical dependencies and justified durations; critical path correct with ES/EF/LS/LF and float shown; ≥5 milestones with acceptance criteria; resource histogram identifies and resolves overallocation; Gantt clear with dependencies, milestones and critical path; effort reconciles with T2. | **17–20:** Minor dependency or float errors; resource plan present and mostly levelled; good Gantt; reconciliation within tolerance. | **13–16:** Durations arbitrary or critical path asserted without working; weak resource plan or no levelling; Gantt lacks dependencies or is illegible. | **0–12:** Task list with dates only; schedule exceeds 60 working days or team capacity; no usable Gantt. |
| **T4 — Risk management** | 20 | **17–20:** ≥10 well-formed cause→event→effect risks across all required categories, including ≥2 Lumen-specific technology/supplier risks; scales applied consistently; matrix plotted; top-5 plans concrete (actions, owner, trigger, cost); reserve derived and linked to baselines; residual risk assessed. | **14–16:** Solid register with minor weaknesses (some vague actions or missing triggers); matrix and reserve present. | **11–13:** Fewer than 10 or largely generic risks; responses mainly "monitor"; incomplete matrix; arbitrary reserve. | **0–10:** Trivial risk list or risks confused with issues; no matrix or reserve. |
| **T5 — Executive summary & consistency** | 10 | **9–10:** One-page summary a sponsor could act on; all figures reconcile across tasks and the self-check is complete; professional formatting, referencing and contribution statement. | **7–8:** Summary clear; one minor inconsistency or formatting lapse. | **5–6:** Summary missing required elements, or several figures disagree between tasks. | **0–4:** No summary, or the plan is internally contradictory. |
| **Total** | **100** | | | | |

**General deductions (at marker's discretion):** late submission per course policy · missing workbook or hidden formulas (up to −5) · missing contribution statement · unreferenced estimation constants.

---

## 7. Hints, pitfalls and the quality bar

- **WBS:** a WBS is a hierarchy of *deliverables* (nouns), not a process list (verbs). "Testing" is not a work package; "Automated API test suite for sparks endpoints (green in CI)" is.
- **100% rule:** every scope item in §3.2 must map to at least one branch, and no work outside scope should appear. Review your tree against the scope list line by line.
- **Estimate first, schedule second.** Never reverse-engineer the estimate to fit 12 weeks, and never "fill" the 12 weeks because they are available.
- **Effort ≠ duration.** Effort is person-days of work; duration is elapsed working days. A 6-person-day task split between two people takes about 3 days — if it can truly be split.
- **Critical path** is the longest path through the network, not the path with the most tasks. Use finish-to-start dependencies unless there is a real reason not to; if every task is critical, your logic is wrong.
- **Levelling:** check each person/role's weekly hours against the 30 h/week capacity. Watch for QA being idle until Week 10 — bring test planning, test design and CI setup forward.
- **Risk ≠ issue.** Risks are uncertain future events; write them as cause → event → effect. A response without an owner, trigger and action is not a response.
- **Contingency is not a slush fund.** Link the reserve to your analysed risks and say what it protects.
- **Consistency is marked.** Keep one set of numbers: effort, cost, duration, contingency, dates. Round consistently and check the arithmetic.
- **Use real dates** (Monday of Week 1 onward), skip weekends, and check that every predecessor finishes before its successor starts.
- **Cite your constants** — COCOMO coefficients, function-point weights, use-case weights, productivity factors and rates all need a source.

---

## 8. Academic integrity and use of AI

This is a group assessment; the plan you submit must be your team's own work. You may use AI assistants for brainstorming, structuring and language editing, but **all estimates, calculations, schedules and risk judgements must be produced and verified by your team**, and you must be able to explain any number in the report. Add a short declaration in your appendix listing any AI tools used and for what purpose. Groups may be asked to defend their plan in a 5-minute oral check; marks may be adjusted individually based on that check and on the contribution statement.

---

## Appendix A — WBS dictionary template

Complete one entry (one copy of this table) per work package — minimum 10, covering every Level-2 branch. *The hint in the "Work package" field uses an unrelated example and is not part of Lumen's scope.*

| Field | Content |
| --- | --- |
| WBS ID | 1.2.3 |
| Work package | *(outcome-oriented name, e.g., "Payment gateway integration" — unrelated example)* |
| Description | *(what the work produces, in 1–3 sentences)* |
| Deliverables | *(artefact(s) produced)* |
| Acceptance criteria | *(testable conditions a reviewer can check: "done when …")* |
| Effort estimate | ___ person-days (basis: __________) |
| Dependencies | WBS IDs / external prerequisites |
| Required role(s) | ______________________ |
| Assumptions | ______________________ |

**WBS table template**

| WBS ID | Work package (deliverable) | Effort (person-days) | Depends on |
| --- | --- | --- | --- |
| 1.1.1 | | | |
| … | | | |
| **Total** | | **∑** | |

---

## Appendix B — Estimation and cost summary templates

**Effort summary**

| Item | Value | Unit | Source / formula |
| --- | --- | --- | --- |
| Primary estimate | | PM | Method ____, see T2(a) |
| Cross-check estimate | | PM | Method ____, see T2(b) |
| Adopted base effort | | PM (person-days) | Why adopted: ____ |
| Overheads (10% of labour) | | currency | |
| Contingency reserve | | currency (PM) | See T4(d) |
| **Total effort incl. contingency** | | PM | |
| **Total cost** | | currency | |

**Cost breakdown**

| Cost item | Calculation | Amount (currency) |
| --- | --- | --- |
| Labour: base effort | ___ PM × ____ /PM | |
| Overheads | 10% × labour | |
| Contingency reserve | ____ | |
| Non-labour: hosting | ____ /month × __ months | |
| Non-labour: database | ____ /month × __ months | |
| Non-labour: domain | | |
| Non-labour: AI API budget | | |
| Non-labour: other | | |
| **Total budget** | | |

---

## Appendix C — Risk scales, matrix and register template

**Probability scale**

| Rating | Label | Likelihood of occurring during the 12-week project |
| --- | --- | --- |
| 5 | Almost certain | > 70% |
| 4 | Likely | 50–70% |
| 3 | Possible | 30–50% |
| 2 | Unlikely | 10–30% |
| 1 | Rare | < 10% |

**Impact scale** (assessed against the cost, schedule and quality baselines)

| Rating | Label | Impact on the project |
| --- | --- | --- |
| 5 | Severe | > 20% cost/schedule overrun, or project fails; serious security/privacy breach or reputational damage |
| 4 | Major | 10–20% overrun; milestone slips 1–3 weeks; a key feature is at risk |
| 3 | Moderate | 5–10% overrun; milestone slips up to 1 week; noticeable quality reduction |
| 2 | Minor | 2–5% overrun; one work package misses its target, milestone unaffected |
| 1 | Negligible | < 2% overrun; minor inconvenience only |

**Score = Probability × Impact.** Ratings: **L**ow 1–4 · **M**edium 5–9 · **H**igh 10–14 · **E**xtreme 15–25.

**5 × 5 probability–impact matrix** (replace cells with risk IDs from your register)

| Probability ↓ / Impact → | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| **5 Almost certain** | 5 M | 10 H | 15 E | 20 E | 25 E |
| **4 Likely** | 4 L | 8 M | 12 H | 16 E | 20 E |
| **3 Possible** | 3 L | 6 M | 9 M | 12 H | 15 E |
| **2 Unlikely** | 2 L | 4 L | 6 M | 8 M | 10 H |
| **1 Rare** | 1 L | 2 L | 3 L | 4 L | 5 M |

**Typical responses by rating:** Low — accept and monitor · Medium — mitigate, named owner · High — mitigate or avoid, escalated to PM, contingency plan ready · Extreme — avoid or redesign, sponsor decision, detailed response plan.

**Risk register template**

| ID | Category | Risk (cause → event → effect) | P | I | Score | Rating | Strategy | Response actions | Owner | Trigger | Residual P / I / score |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R01 | Technical | | | | | | | | | | |
| … | | | | | | | | | | | |

---

## Appendix D — Recommended tools

| Purpose | Suggested tools |
| --- | --- |
| WBS tree diagram | draw.io / diagrams.net, Lucidchart, MindMeister, Mermaid (`flowchart`), PowerPoint SmartArt |
| Gantt chart & scheduling | GanttProject (free, `.gan`), ProjectLibre (free, `.pod`), Microsoft Project, TeamGantt, Smartsheet, Excel / Google Sheets stacked-bar Gantt |
| Estimation | Excel / Google Sheets with visible formulas, planningpoker.com / Hatjitsu for story points |
| Risk matrix | Excel / Google Sheets conditional formatting, draw.io |
| Report | Word / Google Docs → PDF, or Markdown / LaTeX → PDF (Pandoc) |

---

## Appendix E — Consistency self-check (complete and submit with T5)

- [ ] Every in-scope feature in §3.2 maps to at least one WBS branch; no out-of-scope work appears.
- [ ] Every lowest-level work package is 1–10 person-days; WBS codes are consistent.
- [ ] Σ work-package efforts (T1) = base effort adopted in T2 (± 10%).
- [ ] Labour cost = adopted effort (PM) × rate; arithmetic in Appendix B is correct.
- [ ] Σ activity efforts (T3) = Σ work-package efforts (T1) (± 10%, differences explained).
- [ ] Every activity has a WBS ID, duration, predecessor(s) and assigned role(s).
- [ ] Critical path length ≤ 60 working days; project ends by Friday of Week 12.
- [ ] Critical path and float are correct for the dependency logic shown.
- [ ] At least 5 milestones, each with a date and acceptance criteria, inside Weeks 1–12.
- [ ] Weekly allocation for every person/role ≤ 30 h; overallocation or idle gaps addressed.
- [ ] Gantt chart matches the schedule table (dates, sequence, critical path).
- [ ] ≥ 10 risks in cause → event → effect form; each has P, I, score, rating, strategy, actions, owner, trigger and residual score.
- [ ] Risk IDs on the matrix match the register; ratings match the score bands.
- [ ] Contingency reserve is the same figure in T2, T4 and T5.
- [ ] Same currency, units, date format and rounding throughout; contribution statement attached.

---

## Appendix F — Contribution statement and peer evaluation

Group ID: __________ · Date: __________

| Member (name + ID) | Main contributions (tasks/sections) | Agreed contribution (%) | Signature |
| --- | --- | --- | --- |
| | | | |
| | | | |
| | | | |
| | | | |
| | | | |
| **Total** | | **100%** | |

All members confirm that the submitted plan is the group's own work and that the contribution percentages are accurate. *(Individual marks may be adjusted using this statement and the oral check, at the lecturer's discretion.)*

---

*End of task sheet.*
