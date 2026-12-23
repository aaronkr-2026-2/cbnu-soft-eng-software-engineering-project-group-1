# Deployment

- [Live MedConnect frontend](https://medconnect-cbnu.vercel.app/)
- [Classroom demo with fictional data](https://medconnect-cbnu.vercel.app/demo)
- [Deployment runbook](../operations/deployment.md)
- [Deployment workflow](../../.github/workflows/deploy-medconnect.yml)

Vercel serves the Next.js frontend. The NestJS backend runs on a VPS using
Docker Compose, with MongoDB Atlas for application data and a persistent upload
volume for profile images. The runbook covers environment settings, release
ordering, readiness checks, and manual deployment.
