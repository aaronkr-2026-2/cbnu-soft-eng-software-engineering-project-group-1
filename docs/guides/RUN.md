# Run MedConnect

Use the [README quick start](../../README.md#quick-start) for a fresh local
installation. The [setup guide](../getting-started.md) lists environment
settings, database requirements, and optional Google sign-in and recovery setup.

Once configured, start the apps in separate terminals:

```bash
npm --prefix backend run start:dev
```

```bash
cd next
corepack yarn dev
```

Open [MedConnect](http://localhost:3000), the [backend status page](http://localhost:3333/status),
or [Swagger](http://localhost:3333/docs). For a browser-only walkthrough with
fictional data, use the [classroom demo](https://medconnect-cbnu.vercel.app/demo).
