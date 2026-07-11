
# Production AGENTS.md

> Repository-wide engineering standards for AI coding agents and human contributors.

## Purpose

This document defines the expected engineering practices for this repository.

Goals:

- Produce maintainable, testable code.
- Make small, reviewable changes.
- Follow existing architecture.
- Use Test-Driven Development by default.
- Prioritize accessibility, type safety, and consistency.

---

# Technology Stack

Unless the repository specifies otherwise:

- React 19+
- TypeScript (strict)
- Vite
- React Router
- TanStack Query
- React Hook Form
- Zod
- Vitest
- React Testing Library
- MSW
- ESLint
- Prettier

Always inspect the existing repository before introducing new libraries.

---

# SDLC

Every change follows:

1. Understand the requirement.
2. Inspect existing implementation.
3. Inspect nearby tests.
4. Define expected behavior.
5. Follow TDD (Red → Green → Blue).
6. Validate.
7. Review the diff.

---

# TDD (Required)

## 🔴 Red

Write a failing test first.

- Reproduce bugs with regression tests.
- Test observable behavior.
- Confirm the test fails for the correct reason.

## 🟢 Green

Implement the smallest possible change.

- Make the failing test pass.
- Avoid premature abstraction.
- Keep scope narrow.

## 🔵 Blue

Refactor with tests remaining green.

- Remove duplication.
- Improve naming.
- Simplify code.
- Strengthen types.
- Improve accessibility.
- Extract reusable abstractions only when justified.

Repeat continuously:

```text
Red → Green → Blue
```

---

# React

- Functional components only.
- Composition over inheritance.
- Single responsibility.
- Keep components focused.
- Business logic belongs in hooks/services.
- Avoid unnecessary prop drilling.
- Co-locate tests.

---

# State Management

- useState → local UI state
- useReducer → complex local state
- TanStack Query → server state
- Context → cross-cutting concerns only

---

# useEffect

Treat `useEffect` as synchronization with external systems.

Avoid deriving state from props inside effects.

---

# TypeScript

- Strict mode enabled.
- Avoid `any`.
- Prefer `unknown`.
- Use discriminated unions.
- Validate external data with Zod.

---

# Testing

Test behavior rather than implementation.

Preferred stack:

- Vitest
- React Testing Library
- MSW

Cover:

- Loading
- Success
- Error
- Empty states
- Accessibility
- Edge cases

---

# Accessibility

- Semantic HTML first.
- Keyboard accessible.
- Labels for every input.
- Use ARIA only when necessary.

---

# Performance

- Measure before optimizing.
- Memoize only when justified.
- Lazy load large routes and components.

---

# Folder Structure

```text
src/
  app/
  features/
    feature/
      api/
      components/
      hooks/
      schemas/
      tests/
      types/
  shared/
  pages/
```

---

# Pull Requests

Include:

- Problem
- Solution
- Test evidence
- Risks
- Follow-up work
- Screenshots if UI changes

---

# Validation

Run the repository equivalent of:

```bash
npm run test
npm run typecheck
npm run lint
npm run build
```

Use the configured package manager.

---

# Agent Workflow

Before coding:

- Read AGENTS.md
- Inspect nearby code
- Inspect nearby tests

During coding:

- Follow Red → Green → Blue
- Reuse patterns
- Avoid unrelated edits

After coding:

- Run validation
- Review diff
- Summarize changes

---

# Anti-patterns

Never:

- Skip tests.
- Use `any` to silence errors.
- Disable lint without justification.
- Introduce unnecessary dependencies.
- Rewrite unrelated files.
- Mix unrelated refactors with feature work.
- Claim validation passed if it was not executed.

---

# Decision Order

When multiple implementations are valid, prefer the solution that is:

1. Correct
2. Simple
3. Testable
4. Consistent
5. Accessible
6. Type-safe
7. Easy to maintain

# Design Documentation

For any UI, styling, component, accessibility, or user-facing copy change:

1. Read `docs/design/DESIGN_SYSTEM.md`.
2. Read `docs/design/DESIGN_RULES.md`.
3. Read only the additional documents relevant to the change.

Relevant references:

- Colors and themes: `docs/design/COLORS.md`
- Design tokens: `docs/design/TOKENS.md`
- Typography: `docs/design/TYPOGRAPHY.md`
- Spacing and layout:
  - `docs/design/SPACING.md`
  - `docs/design/LAYOUT.md`
- Components and UI states:
  - `docs/design/COMPONENTS.md`
  - `docs/design/STATES.md`
- Forms: `docs/design/FORMS.md`
- Accessibility: `docs/design/ACCESSIBILITY.md`
- Motion: `docs/design/MOTION.md`
- Icons: `docs/design/ICONOGRAPHY.md`
- Shadows and depth: `docs/design/ELEVATION.md`
- Brand and voice:
  - `docs/design/BRAND.md`
  - `docs/design/VOICE.md`

Treat these documents as the source of truth. Follow existing implementation
when documentation is silent. If documentation conflicts with the code,
identify the conflict before introducing a new pattern.

## graphify

This project has a graphify knowledge graph at graphify-out/.

Rules:
- Before answering architecture or codebase questions, read graphify-out/GRAPH_REPORT.md for god nodes and community structure
- If graphify-out/wiki/index.md exists, navigate it instead of reading raw files
- After modifying code files in this session, run `graphify update .` to keep the graph current (AST-only, no API cost)
