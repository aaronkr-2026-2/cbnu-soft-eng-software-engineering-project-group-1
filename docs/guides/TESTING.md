# Testing

Install the backend with `npm ci` and the frontend with
`corepack yarn install --immutable` in their respective directories.

| Working directory | Command | Coverage |
| --- | --- | --- |
| Repository root | `python3 -m unittest discover -s tests` | Final checklist paths and README links |
| `backend/` | `npm run lint` and `npm run build` | Lint and TypeScript compilation |
| `backend/` | `npm test -- --runInBand` | Unit tests |
| `backend/` | `npm run test:e2e -- --runInBand` | REST and GraphQL against test doubles |
| `backend/` | `npm run test:deployment` | Deployment configuration and target selection |
| `next/` | `corepack yarn typecheck` and `corepack yarn test` | TypeScript and frontend regression tests |

These are the checks in [CI](../../.github/workflows/ci.yml). For disposable real
MongoDB suites, browser checks, and test prerequisites, see [Development and
testing](../development/testing.md).
