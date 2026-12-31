# BRIEFREADY V1
## Product Requirements Document (PRD)

**Project:** BriefReady  
**Team:** Dr. Doom  
**Developer:** Anubhav Saini  
**Product Version:** 1.0  
**Platform:** Web application  
**Development Environment:** Google Antigravity on Windows  
**AI Provider:** Groq API  
**Document Type:** Product and Technical Implementation Specification

---

# 1. PROJECT OVERVIEW

## 1.1 Product Vision

BriefReady is an AI-powered project brief review website that transforms vague and incomplete project requests into structured, editable project briefs.

It helps freelancers and small development teams understand what a client has actually requested, identify what remains unclear, and determine what needs to be discussed before starting a project.

The application must never silently turn an assumption into a confirmed requirement.

## 1.2 Problem Being Solved

Freelancers and small teams frequently receive project requests through emails and messaging applications.

These requests often describe a general goal without defining important details such as:

- Required pages and features.
- Project deliverables.
- Content and asset responsibilities.
- Deadlines and constraints.
- Project completion criteria.

For example:

"Build a modern website quickly."

This does not establish what "modern" means, how many pages are required, what functionality is expected, or what deadline has been agreed upon.

BriefReady addresses this problem by identifying confirmed requirements, unclear wording and missing decisions before work begins.

## 1.3 Primary Users

- Freelancers receiving client project requests.
- Small software development teams.
- Independent designers and consultants.
- Individuals who need to clarify project scope before starting work.

## 1.4 Main Value Proposition

BriefReady helps users move from vague project requests to clearer project discussions by identifying uncertainty, providing evidence from the original request and generating useful clarification questions.

---

# 2. PRODUCT SCOPE

## 2.1 Features Included in V1

1. Project request input.
2. Original request visibility.
3. AI-powered requirement extraction.
4. Confirmed, Unclear and Missing classification.
5. Evidence quoting from the original request.
6. Vague wording detection.
7. Missing decision detection.
8. Explanations for unclear and missing items.
9. Prioritised client question generation.
10. Editable project brief.
11. Editable deliverables checklist.
12. Copy functionality.
13. Responsive user interface.
14. Error handling and input validation.

## 2.2 Features Excluded from V1

Do not implement the following in the first version:

- User registration and authentication.
- Database or persistent project history.
- PDF or DOCX upload.
- Email integrations.
- Messaging integrations.
- Project management integrations.
- Team collaboration.
- Multiple languages.
- Payment systems.
- Subscription plans.
- Complex analytics dashboards.
- Downloadable PDF export.

These may be considered for future versions.

**Important:** Do not add features just because they seem useful. Prioritise the official problem statement and a reliable end-to-end core workflow.

---

# 3. USER EXPERIENCE AND APPLICATION FLOW

The application should have a simple two-stage experience:

1. Project input screen.
2. Analysis and editable brief screen.

The results screen should contain all analysis and the generated brief. Do not create separate navigation pages for individual result categories.

## 3.1 Screen One: Home and Project Input

### Purpose

Allow the user to enter a project request and initiate analysis.

### Required elements

**A. Header**

- BriefReady logo or simple text-based wordmark.
- Product name.
- Short tagline: "Turn vague requests into clear project briefs."
- A minimal navigation area, without unnecessary links.

**B. Hero section**

Heading:

"Turn unclear project requests into clear project briefs."

Supporting text:

"Understand what's confirmed, discover what's missing and ask the right questions before work begins."

**C. Request input area**

- A large multiline text area.
- Placeholder example:

"Example: I need an ecommerce website for my clothing brand. Make it modern and mobile friendly. I want it done ASAP..."

- Character count.
- Clear input button.
- Analyse Request button.

**D. Input validation**

- Empty input must not be submitted.
- Very short input should trigger a helpful validation message.
- Set a sensible maximum request length, initially 10,000 characters.
- Trim unnecessary leading and trailing whitespace.
- Preserve the original request text for evidence comparison.

**E. Example request**

Provide an optional example button that inserts a sample project request into the text area.

The example should help first-time users understand what to enter.

### Interaction

When the user clicks Analyse Request:

1. Validate the input.
2. Disable repeated submissions.
3. Display a loading state.
4. Send the request to the backend.
5. Display the analysis screen after successful processing.

Do not navigate away or clear the original request while analysis is running.

---

# 4. SCREEN TWO: ANALYSIS AND RESULTS

This is the most important part of BriefReady.

All generated analysis and the editable brief must appear on one results page.

The page should use a clear hierarchy and should not overwhelm the user.

## 4.1 Original Request Panel

Display the complete original project request.

Requirements:

- Preserve the original wording.
- Make it visually distinguishable from generated content.
- Allow the user to refer to it while reviewing the analysis.

## 4.2 Confirmed Requirements

### Definition

Information explicitly stated in the original project request.

### Display

Each confirmed item should show:

- Requirement title.
- Short description.
- Exact supporting phrase from the original request.
- Category, where applicable.

Example:

Original request:

"I need an ecommerce website for my clothing brand. It must be mobile friendly."

Confirmed requirements:

1. Ecommerce website.
   - Evidence: "ecommerce website"

2. Mobile-friendly experience.
   - Evidence: "mobile friendly"

### Rules

- Only explicitly stated information may be classified as Confirmed.
- Do not infer requirements.
- Do not expand a statement into features the client did not request.
- Every confirmed item must have supporting evidence.
- Evidence must be copied from the original request, not paraphrased.
- If an exact supporting phrase cannot be identified, do not label the item Confirmed.

## 4.3 Unclear Requirements

### Definition

Information mentioned in the request that lacks sufficient detail, has multiple interpretations or uses vague wording.

Examples:

- "Modern design."
- "Make it simple."
- "Complete it ASAP."
- "Make it user friendly."
- "Help me get more customers."

Each unclear item must contain:

1. The unclear requirement.
2. Exact supporting phrase.
3. Explanation of why it is unclear.
4. A suggested clarification question.

Example:

Requirement: Modern design.

Evidence: "Make it modern."

Explanation: The client has not defined the preferred visual style or provided a design reference.

Suggested question:

"Do you have a preferred design style or any reference websites?"

Important:

An unclear item must not be presented as a confirmed requirement.

## 4.4 Missing Information

### Definition

Important project decisions that have not been addressed in the original request.

Examples:

- Number of website pages.
- Expected budget.
- Specific project deadline.
- Content and image responsibilities.
- Acceptance criteria.
- Required integrations, where relevant.

Each missing item must contain:

1. Missing information title.
2. Why this information matters.
3. A relevant clarification question.

Missing information does not have an original supporting phrase. Do not fabricate an evidence quote for it.

Important:

Only identify missing information relevant to the particular project. Do not produce a generic checklist of every possible project decision.

## 4.5 Deliverables Checklist

Generate an actionable checklist from the request.

Requirements:

- Include deliverables explicitly supported by confirmed information.
- Mark unresolved deliverables or decisions as "To be confirmed".
- Do not invent deliverables.
- Each item should be editable.
- Each item should have a checkbox.
- Users should be able to mark items as complete.

Example:

[ ] Ecommerce website — Confirmed

[ ] Mobile-friendly layout — Confirmed

[ ] Number of pages — To be confirmed

[ ] Payment gateway — To be confirmed

The final two items must only appear if the context makes them relevant. Their presence must not imply that the client has requested them.

## 4.6 Client Questions

Generate a short, prioritised list of questions.

### Question count

Aim for 3–7 questions, depending on the request.

Do not force a minimum if fewer questions are genuinely needed.

### Priority levels

**High priority:**

Questions that materially affect project scope, cost, deadlines or the ability to begin work.

**Medium priority:**

Questions that improve clarity but may not prevent initial planning.

### Question requirements

- Questions must relate to the actual request.
- Avoid duplicates.
- Avoid generic questions that do not resolve a specific uncertainty.
- Prioritise the most important unresolved decisions.
- Keep wording clear and concise.
- Each question should be editable.
- Each question should be individually copyable.
- Provide a Copy All Questions action.

Example:

1. What is your expected project completion date? — High
2. Do you require online payment functionality? — High, only if relevant to the project.
3. Do you have a preferred design reference? — Medium

Questions should be generated from the actual findings, not from an unrelated generic template.

---

# 5. EDITABLE PROJECT BRIEF

The results screen must contain an editable project brief.

This is a central V1 feature.

## 5.1 Brief Structure

Generate the following sections:

### A. Project Overview

A short description of the project based only on confirmed information.

### B. Confirmed Scope

A structured list of explicitly confirmed requirements.

### C. Deliverables

A list of confirmed deliverables and unresolved items clearly marked "To be confirmed".

### D. Constraints and Responsibilities

Include deadlines, budget, responsibilities or other constraints only when they are explicitly established.

Unresolved fields should be marked "To be confirmed".

### E. Open Decisions

A summary of important unclear and missing information.

### F. Client Clarification Questions

Include the prioritised questions generated by the analysis.

## 5.2 Editing Behaviour

Users must be able to:

- Edit the project overview.
- Edit confirmed scope descriptions.
- Edit checklist item text.
- Add new checklist items manually.
- Remove checklist items.
- Mark checklist items as completed.
- Edit clarification questions.
- Add or remove questions.

Use straightforward inline editing or editable text fields.

Do not build a complex document editor.

## 5.3 Copy Functionality

Provide:

- Copy Entire Brief.
- Copy All Questions.
- Copy Individual Question.

Copy actions should provide visible feedback when successful.

The copied brief should be cleanly formatted as plain text, with headings and checklist items preserved.

## 5.4 Important Data Integrity Rule

Editing the generated brief must not silently change the original AI analysis.

Keep the original request and generated analysis available separately from the user's editable brief.

If the user edits the brief, those changes should remain in the editable version and should not be presented as new client-confirmed facts.

---

# 6. AI ANALYSIS ENGINE

## 6.1 AI Provider

Use Groq API.

The backend must communicate with Groq. The API key must never be exposed in frontend JavaScript or committed to the GitHub repository.

Use an environment variable:

GROQ_API_KEY

The model identifier must be configurable through an environment variable:

GROQ_MODEL

Select a suitable model available in the Groq account at implementation time. Do not hardcode an assumed model availability.

## 6.2 AI Analysis Responsibilities

The AI should:

1. Read the original request.
2. Extract explicitly stated requirements.
3. Identify vague and ambiguous wording.
4. Identify important missing decisions.
5. Produce exact source evidence for confirmed and unclear findings.
6. Explain why an item needs clarification.
7. Generate relevant client questions.
8. Assign question priorities.
9. Generate an editable draft brief.
10. Generate a deliverables checklist.

## 6.3 Most Important AI Rule

**NEVER PRESENT AN ASSUMPTION AS A CONFIRMED REQUIREMENT.**

Examples:

Original:

"I need a clothing website."

Correct:

Confirmed: A clothing website is required.

Incorrect:

Confirmed: Online payment, shopping cart, product filters and user registration are required.

Those features were not explicitly requested.

They may be relevant questions or possible future decisions, but they must not be represented as confirmed requirements.

## 6.4 Classification Rules

Use these rules consistently:

**Confirmed**

A fact or requirement explicitly stated in the request.

**Unclear**

Something mentioned, but without enough detail to understand or implement confidently.

**Missing**

An important decision that is not mentioned in the request.

The AI must not force every possible detail into one of these categories. Only surface meaningful, project-relevant findings.

## 6.5 Evidence Verification

For every Confirmed and Unclear finding:

- Return an exact phrase from the original request.
- Do not rewrite the phrase.
- Ensure the returned phrase actually appears in the original text.
- Validate evidence on the backend.
- If evidence cannot be verified, reject or downgrade the finding rather than display fabricated evidence.

The backend should perform a substring check against the original request, with appropriate whitespace normalisation if necessary.

## 6.6 Structured AI Output

Require the model to return structured JSON.

Use a response structure similar to:

{
  "project_summary": "Short project summary",
  "confirmed_requirements": [
    {
      "title": "Mobile-friendly website",
      "description": "The website must support mobile devices.",
      "evidence": "mobile friendly",
      "category": "constraint"
    }
  ],
  "unclear_requirements": [
    {
      "title": "Modern design",
      "evidence": "modern",
      "reason": "The preferred visual style is not defined.",
      "question": "Do you have a preferred design style?"
    }
  ],
  "missing_information": [
    {
      "title": "Project deadline",
      "reason": "No specific completion date is provided.",
      "question": "What is your expected completion date?"
    }
  ],
  "deliverables": [
    {
      "title": "Mobile-friendly website",
      "status": "confirmed"
    },
    {
      "title": "Number of pages",
      "status": "to_be_confirmed"
    }
  ],
  "client_questions": [
    {
      "question": "What is your expected completion date?",
      "priority": "high",
      "related_to": "Project deadline"
    }
  ],
  "brief": {
    "overview": "Project overview",
    "confirmed_scope": [],
    "constraints_and_responsibilities": [],
    "open_decisions": []
  }
}

This is an illustrative schema. Adjust field names and validation as needed, but preserve the information and distinctions.

## 6.7 Backend Validation

Do not trust the AI response blindly.

The backend must:

- Parse the JSON safely.
- Validate required fields.
- Check that evidence phrases appear in the original request.
- Validate priority values.
- Validate deliverable status values.
- Handle missing or malformed fields.
- Prevent malformed AI output from crashing the application.

If the model returns invalid output, handle it gracefully and show a useful error or perform a limited retry.

Do not silently replace invalid analysis with invented content.

---

# 7. TECHNICAL ARCHITECTURE

Use the following architecture.

Frontend:
React + Tailwind CSS

Backend:
Python + FastAPI

AI:
Groq API

Communication:
HTTP REST API with JSON request and response bodies.

### Main request flow

1. User pastes a request in React.
2. React sends a POST request to the FastAPI backend.
3. FastAPI validates the text.
4. FastAPI constructs the AI analysis prompt.
5. Backend sends the prompt to Groq.
6. Groq returns structured analysis.
7. Backend validates the JSON and evidence.
8. Backend returns validated results.
9. React displays the results.
10. User edits and copies the brief.

### Suggested API endpoint

POST /api/analyze

Request:

{
  "project_request": "Original project description"
}

Response:

The validated structured analysis JSON.

Also provide a simple GET /api/health endpoint to verify backend availability.

## 7.1 Suggested Project Structure

Keep the frontend and backend organised separately.

briefready/
  frontend/
    src/
      components/
      pages/
      hooks/
      services/
      styles/
      App.jsx
      main.jsx
    public/
    package.json
    .env.example

  backend/
    app/
      main.py
      routes/
      services/
      schemas/
      prompts/
      utils/
    requirements.txt
    .env.example

  README.md
  .gitignore

The exact structure may be improved if there is a good reason, but maintain clear separation of responsibilities.

---

# 8. UI/UX DESIGN REQUIREMENTS

## 8.1 Overall Design Direction

Professional SaaS dashboard.

The interface should feel:

- Clean.
- Modern.
- Trustworthy.
- Minimal.
- Professional.
- Easy to understand.

Avoid unnecessary gradients, excessive animation, decorative graphics and crowded layouts.

## 8.2 Colour and Typography

Use a restrained professional colour palette.

Recommended direction:

- Neutral white or light background.
- Dark text.
- Subtle borders.
- One primary accent colour.
- Green for Confirmed.
- Amber for Unclear.
- Neutral or muted red/orange for Missing.

Use consistent typography and spacing.

Do not rely on colour alone to communicate status. Always show text labels.

## 8.3 Results Layout

Recommended structure:

Top:
- BriefReady logo.
- Back or New Analysis action.
- Results heading.

Main content:
- Original request.
- Analysis overview.
- Confirmed requirements.
- Unclear requirements.
- Missing information.
- Deliverables checklist.
- Client questions.
- Editable project brief.

Use clear cards or grouped sections.

Keep the page readable on laptop and mobile screens.

## 8.4 Responsive Design

The application must work on:

- Desktop.
- Laptop.
- Tablet.
- Mobile.

Prioritise desktop because the primary audience will often review project briefs while working, but mobile usability must not be neglected.

---

# 9. PRIVACY AND SECURITY

Implement these safeguards:

1. Store the Groq API key in the backend environment.
2. Never expose secrets in frontend code.
3. Include `.env` in `.gitignore`.
4. Provide `.env.example` with placeholder values only.
5. Do not commit real API keys.
6. Avoid permanent storage of submitted project requests in V1.
7. Send only the text required for AI analysis.
8. Handle errors without exposing API keys or sensitive internal details.
9. Validate and limit request size.
10. Use HTTPS in deployment.
11. Display an appropriate notice that AI-generated results need human review.

No user authentication or database is required for V1.

---

# 10. ERROR HANDLING

The application must handle:

- Empty input.
- Input exceeding the configured limit.
- Backend unavailable.
- Invalid Groq API key.
- Groq rate limits.
- AI provider errors.
- Invalid JSON returned by the model.
- Missing response fields.
- Invalid evidence phrases.
- Network interruptions.
- Clipboard permission errors.

Display helpful messages instead of technical stack traces.

If analysis fails, preserve the user's original input so they can retry.

Never show fabricated analysis as a fallback.

---

# 11. TESTING AND ACCEPTANCE CRITERIA

The prototype is considered functionally complete when all the following conditions are met.

## Test 1 — Normal request

Input:

"Build an ecommerce website for my clothing brand. It must be mobile friendly."

Expected:

- Ecommerce website is confirmed.
- Clothing brand context is retained.
- Mobile-friendly requirement is confirmed.
- Each confirmed item has valid source evidence.
- Missing decisions are identified where relevant.

## Test 2 — Vague request

Input:

"Build a modern website quickly."

Expected:

- Website request is identified.
- "Modern" is marked Unclear.
- "Quickly" is marked Unclear.
- The system explains why these terms need clarification.
- Questions are generated for both.
- The deadline is identified as unresolved.

## Test 3 — Missing details

Input:

"I need a portfolio website to showcase my photography."

Expected:

- Portfolio website is confirmed.
- Photography showcase is confirmed.
- Relevant missing decisions are identified.
- The system does not invent pages, payment systems or booking features.

## Test 4 — Detailed request

Input:

"Create a three-page portfolio website with Home, About and Contact pages. Use a blue and white colour scheme. I will provide all text and images. Complete it by 20 February."

Expected:

- Three-page requirement is confirmed.
- Page names are confirmed.
- Colour scheme is confirmed.
- Content responsibility is confirmed.
- Deadline is extracted accurately.
- The system does not unnecessarily classify already specified details as missing.

## Test 5 — Conflicting request

Input:

"Build a one-page website with five separate pages."

Expected:

- The contradiction is identified.
- It is not silently resolved by choosing one interpretation.
- A clarification question is generated.

## Test 6 — Editing

Expected:

- User can edit brief content.
- User can add and remove checklist items.
- User can mark checklist items complete.
- User can edit questions.
- Original request remains unchanged.

## Test 7 — Copying

Expected:

- Entire brief can be copied.
- Individual questions can be copied.
- All questions can be copied.
- User receives success or failure feedback.

## Test 8 — Failure handling

Expected:

- Empty request is rejected.
- Invalid API key produces a useful error.
- Network errors do not crash the application.
- Invalid AI responses are not displayed as valid analysis.
- Original user input is preserved.

---

# 12. DEPLOYMENT AND REPOSITORY

The final V1 prototype should include:

- Working frontend.
- Working backend.
- Groq integration.
- Environment variable configuration.
- `.env.example` files.
- `.gitignore`.
- Clear README.
- Setup instructions for Windows.
- API documentation.
- Architecture explanation.
- Testing instructions.

Planned deployment:

Frontend: Vercel.

Backend: Render.

Repository: GitHub.

The repository must not contain API keys or other secrets.

The deployed application should be accessible to judges without requiring them to install the project locally.

---

# 13. README REQUIREMENTS

The README should explain:

1. What BriefReady does.
2. The problem it solves.
3. Main features.
4. Technology stack.
5. Architecture and workflow.
6. How to run the frontend.
7. How to run the backend on Windows.
8. How to configure the Groq API key.
9. How to run tests.
10. Known limitations.
11. Future scope.
12. AI and external service disclosures.

---

# 14. IMPLEMENTATION PRIORITIES

Build in the following order.

### Phase 1 — Project Foundation

- Set up frontend and backend.
- Configure dependencies.
- Create initial application structure.
- Verify frontend and backend run locally.

### Phase 2 — Frontend Experience

- Build home and input screen.
- Build results screen.
- Create reusable result components.
- Implement editable brief and checklist.
- Implement copy functionality.
- Add responsive styling.

### Phase 3 — Backend and Groq

- Build FastAPI endpoints.
- Configure Groq.
- Create the structured analysis prompt.
- Implement response schemas.
- Add evidence validation.
- Add error handling.

### Phase 4 — Full Integration

- Connect React to FastAPI.
- Test the complete request-to-results workflow.
- Ensure all result sections render correctly.
- Implement editing and copying.

### Phase 5 — Quality and Delivery

- Test the eight scenarios listed above.
- Fix classification and evidence issues.
- Improve responsive behaviour.
- Prepare GitHub repository.
- Write README.
- Deploy the application.
- Prepare the final product explanation PDF.

---

# 15. FINAL PRODUCT SUCCESS DEFINITION

BriefReady V1 succeeds when a user can:

1. Open the website.
2. Paste an informal project request.
3. Receive an analysis of confirmed, unclear and missing information.
4. Verify confirmed and unclear items against original wording.
5. Understand why details need clarification.
6. Receive relevant and prioritised client questions.
7. Review a structured project brief.
8. Edit the brief and checklist.
9. Copy the final output.

The most important quality requirement is classification reliability.

A visually attractive interface is not enough. BriefReady must demonstrate that it understands the difference between what a client explicitly said, what remains unclear and what has not been specified.

**Core product principle:**

"Do not invent requirements. Identify uncertainty, explain it and help the user resolve it."

---

# 16. INSTRUCTIONS FOR THE ANTIGRAVITY CODING AGENT

You are implementing BriefReady V1 based on the attached official problem statement PDF, submitted Round 1 proposal PDF and this PRD.

Before writing code:

1. Read all three documents carefully.
2. Treat the official problem statement as the source of required product capabilities and competition constraints.
3. Treat the Round 1 submission as the team's committed product proposal.
4. Treat this PRD as the detailed V1 implementation specification.
5. Identify any genuine conflicts between the documents and report them before making major product changes.
6. Do not invent additional product requirements.

Development instructions:

- The development environment is Windows.
- Guide the developer through commands that work in Windows PowerShell.
- Use React, Tailwind CSS, FastAPI and Groq.
- Keep the project structure maintainable.
- Build a functional application, not just a static mockup.
- Connect the frontend to the actual backend.
- Connect the backend to Groq.
- Keep secrets out of the frontend and Git repository.
- Do not hardcode fake AI results as if they were real analysis.
- Do not use mock data in the final functional workflow.
- Do not add authentication, databases or integrations.
- Do not add document upload or PDF export to V1.
- Do not claim a feature works until it has been implemented and tested.

Work incrementally:

- First inspect the workspace and report what is present.
- Propose the initial project structure and dependency choices.
- Implement one phase at a time.
- Explain important implementation decisions.
- Run the application and test each major phase.
- Fix errors before proceeding.
- Keep the developer informed about files created and commands executed.
- Ask before performing destructive operations or overwriting existing work.

The final result must be a working, judge-demonstrable BriefReady V1 that fulfils the official problem statement and the acceptance criteria in this PRD.