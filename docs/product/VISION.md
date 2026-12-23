# MedConnect product vision

MedConnect helps people in South Korea discover clinics and doctors and book
appointments online. It gives patients a clear view of available times and lets
clinic staff manage schedules and booked visits in one workspace.

## MVP

- Patients can find a clinic or doctor, sign in, choose an available slot, and
  review or cancel their appointment.
- Clinic staff can manage doctor availability and see scheduled appointments.
- Doctors can see their upcoming visits.

Waitlist promotion, notifications, and clinic statistics extend the core
booking flow. See the [feature inventory](features.md) and [user stories](USER_STORIES.md)
for scope and limitations.

## Stack and team

CBNU Software Engineering Group 1 built MedConnect with Next.js, React, and
TypeScript on the frontend, NestJS with REST and GraphQL on the backend, and
MongoDB for persistence. See the [team section](../../README.md#team),
[architecture](../architecture/ARCHITECTURE.md), and [live app](https://medconnect-cbnu.vercel.app/).
