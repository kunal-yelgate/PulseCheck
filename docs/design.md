# PulseCheck — Product & UX Design

## 1. Experience principles
The interface should quickly answer: Are APIs healthy? What changed and when? Which monitor is affected? Is the incident acknowledged? What evidence exists? What should I investigate next? Prioritize clarity and trust over decoration. Separate measured telemetry from AI-generated hypotheses.

## 2. Information architecture

~~~text
Application
├── Public: Landing, Login, Register
└── Authenticated
    ├── Workspace Overview
    ├── Monitors
    │   ├── Monitor List
    │   ├── Create/Edit Monitor
    │   └── Monitor Detail (health, latency, check history)
    ├── Incidents
    │   ├── Incident List
    │   └── Incident Detail (timeline, evidence, AI analysis)
    ├── Notifications
    ├── Workspace Settings
    └── Account Settings
~~~

## 3. Layout and navigation
Persistent left navigation: Overview, Monitors, Incidents, Notifications, Settings. Workspace selector near the top. Main content has page title, contextual actions and breadcrumbs on detail pages. Desktop-first data density with tablet adaptation and mobile read/acknowledge workflows.

## 4. Required screens

### Overview
Summary cards for total/healthy/degraded/unhealthy monitors and open incidents; availability/latency trends; recent incidents; monitor status table. Include a first-monitor empty state.

### Monitor list
Search/filter by status and enabled/paused; create action; name, host, method, status, interval, latency and last-check columns. Actions: view, edit, pause/resume, delete with confirmation.

### Create/edit monitor
Name, URL, method, interval, timeout, expected status codes, failure/recovery thresholds. Optional custom headers must be masked and protected. Explain public-endpoint restriction. Include configuration test through the same SSRF-safe probe adapter. Start with GET/HEAD; add request bodies only after safe handling is designed.

### Monitor detail
Current status, last check, latency/availability graph, recent check table with typed outcomes, related incidents, pause/resume and manual check.

### Incident list
Filter open/acknowledged/resolved, time range and monitor; sort by time; state conveyed by text/icon as well as color.

### Incident detail
Affected monitor, timestamps, lifecycle timeline, raw evidence (status, timeout, latency, check references), and separate AI panel with summary, observations, possible causes, recommendations and limitations. Label AI causes as hypotheses. Acknowledge/resolve/regenerate actions require server permission checks.

### Settings
Workspace name, members/roles when enabled, notification preferences, account and session management.

## 5. Visual system
Use restrained observability-oriented styling: neutral surfaces, strong data contrast, one primary accent, semantic status tokens, clear typography and tabular numerals. Centralize design tokens; do not hard-code colors per component. Charts need labels, units, time range and accessible text summary. Meet WCAG AA contrast and visible keyboard focus.

## 6. Component inventory
AppShell, Sidebar, Topbar, WorkspaceSwitcher, PageHeader, EmptyState, ErrorState, LoadingSkeleton, StatusBadge, MetricCard, TimeRangePicker, MonitorTable, MonitorForm, LatencyChart, UptimeChart, CheckResultTable, IncidentTable, IncidentTimeline, EvidenceList, AIAnalysisCard, ConfirmDialog, Toast, Pagination and FilterBar.

Components receive typed data/callbacks. Keep fetching and business rules in hooks/services, not presentational components.

## 7. UX states and interactions
Every data screen supports loading, empty, error/retry, partial-data, permission-denied and stale/live-disconnected states. Use optimistic updates only for low-risk reversible actions. Reconcile pause/delete/resolve against server response. Confirm destructive actions and prevent duplicate submissions. Socket events are hints; REST is authoritative. Reconnect triggers refetch.

## 8. Accessibility and responsive behavior
Keyboard accessible; semantic headings/labels/tables; no color-only status; reduced-motion support; accessible chart summaries; usable touch targets; mobile list/card adaptation or controlled horizontal scroll.

## 9. Design acceptance checklist
- New user can create a monitor without reading docs.
- Open incidents are easy to identify.
- Current monitor status and last check are visible.
- Incident view clearly separates telemetry from AI hypotheses.
- Forms explain constraints and field errors.
- Loading/empty/error/stale/permission states exist.
- Desktop/tablet/mobile layouts remain usable.
- Keyboard navigation, focus and contrast are verified.
