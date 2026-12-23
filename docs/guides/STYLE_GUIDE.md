# Code style guide

- Use TypeScript. Keep backend code in its feature module and put request
  validation in DTOs. Keep controllers and resolvers thin and business rules in
  services.
- Keep Next.js page entry points small. Put feature views in `components/`,
  API calls in `libs/api/`, and shared styling in the existing SCSS sections.
- Follow the [backend Prettier settings](../../backend/.prettierrc) for quotes and
  trailing commas. Run `npm run lint` from `backend/` to apply
  [Oxlint rules](../../backend/oxlint.json). Run `corepack yarn typecheck` from
  `next/` for frontend TypeScript checks.
- Follow the existing test conventions. Backend unit tests sit beside the code,
  backend end-to-end tests live in `backend/test/`, and frontend Node tests live
  in `next/tests/`.
