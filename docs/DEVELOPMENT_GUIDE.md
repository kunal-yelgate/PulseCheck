I chose a monorepo because PulseCheck has multiple closely related applications: a Next.js frontend, Express backend, background worker and shared contracts.

Keeping them in one repository simplifies coordinated changes, dependency management and code reuse.

I use npm workspaces to manage the applications independently. Although they share one repository, the frontend, API and worker can be built and deployed separately.

I considered a polyrepo approach, but for the current project size and development team, a monorepo provides a simpler development workflow.


I designed PulseCheck using a modular monorepo architecture with three main applications: a Next.js frontend, an Express backend and a separate background worker.

I chose Next.js because the platform has public-facing pages that benefit from server-side rendering and SEO, alongside an interactive monitoring dashboard.

The Express backend handles authentication, authorization, monitor management, incidents and analytics APIs.

I separated background processing because API monitoring involves recurring HTTP requests, timeouts, retries and potentially long-running operations. I use Redis and BullMQ to manage scheduled jobs and a separate worker to execute them.

I chose a modular monolith instead of microservices to maintain clear separation of responsibilities without introducing unnecessary distributed-system complexity.

I also use a shared package for common types and validation contracts, so the frontend and backend can maintain consistent API interfaces.

The architecture is designed to allow independent scaling of the frontend, API and worker as monitoring workloads increase.