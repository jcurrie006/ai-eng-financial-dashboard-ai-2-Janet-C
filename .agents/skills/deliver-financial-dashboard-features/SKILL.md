---
name: deliver-financial-dashboard-features
description: Deliver contract-aligned features for this React, TypeScript, and FastAPI financial dashboard. Use when implementing or changing dashboard filters, KPIs, charts, tables, analytics endpoints, API contracts, or cross-stack financial behavior that must preserve type safety, accessibility, deterministic tests, and resilient UI states.
---

# Deliver Financial Dashboard Features

## Objective

Implement financial dashboard changes as complete vertical slices while keeping the
FastAPI contract, TypeScript wire types, financial calculations, user experience,
and automated tests aligned.

## Inputs

Collect or derive these inputs before editing:

- The requested user behavior and explicit non-goals.
- The affected feature specification under `frontend/specs/`, when one exists.
- The current backend models, query constraints, and route behavior in
  `backend/app/routes.py`.
- The current frontend wire types, utilities, components, and data-fetching path.
- Applicable rules under `.agents/rules/` and current context under `memory-bank/`.
- Required states and constraints: valid inputs, defaults, loading, error, empty,
  partial-success, and success behavior.
- The validation commands supported by the affected workspace.

If a contract or behavior is ambiguous and the answer would materially change the
public interface, ask the user before implementation.

## Workflow

1. Read `AGENTS.md`, `.agents/rules/`, and the memory-bank index and routed files.
2. Trace existing behavior from FastAPI route and Pydantic model through the
   frontend request, TypeScript type, pure calculation, and rendered component.
3. Define the public seam and observable behavior before changing code.
4. Reconcile requested behavior with the live backend contract. Preserve snake_case
   wire names and closed unions; document unresolved mismatches instead of hiding
   them with casts.
5. Implement the smallest complete vertical slice:
   - Keep route handlers and React components thin.
   - Put reusable filtering and financial calculations in pure helpers.
   - Route frontend HTTP access through the shared typed API client.
   - Validate individual parameters and cross-field semantics at boundaries.
6. Preserve deterministic seeded data and test behavior through public interfaces.
7. Render accessible loading, error, empty, and success states. Ensure controls are
   labeled, keyboard reachable, focus-visible, and usable without color alone.
8. Verify focused tests first, then run relevant full tests, lint, typecheck, and
   build commands.
9. Update the memory bank when the product, API, architecture, stack, or status
   changes.
10. Review the final diff for scope, dead code, generated artifacts, secrets, and
    unrelated changes.

## Expected Outputs

- Production code limited to the requested feature.
- Matching Pydantic and TypeScript contracts for every changed API field.
- Boundary validation and clear user-facing feedback for invalid inputs.
- Deterministic backend tests plus frontend utility, component, or integration
  tests appropriate to the changed public seams.
- Accessible UI states for every data-driven view touched by the change.
- Updated memory-bank files when project facts changed.
- A completion report listing changed behavior, validation run, and any remaining
  contract gap or risk.

## Acceptance Criteria

- Requested behavior and non-goals are satisfied with no unrelated implementation.
- Backend response models and frontend wire types agree on names, enum values,
  nullability, and collection shape; TypeScript contains no `any` or broad
  `object` escape hatch.
- Date ranges are inclusive `YYYY-MM-DD` values and reject reversed bounds wherever
  an affected endpoint accepts both dates.
- Financial calculations are pure, deterministic, and covered with independently
  derived expected values.
- Data-driven UI covers loading, error, empty, and success states; parallel requests
  also define partial-failure behavior.
- Every interactive element works by keyboard and exposes an accessible name,
  state, and focus indicator. Text and meaningful graphics meet WCAG 2.2 AA
  contrast requirements.
- Tests verify behavior through agreed public seams rather than private
  implementation details.
- Relevant backend tests, frontend tests, lint, typecheck, and production build
  pass, or the completion report names each command that could not run and why.
- The final diff contains no credentials, debug artifacts, dead modules, or
  unintended files.
