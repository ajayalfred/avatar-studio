# Omnigent feature reference

Reviewed the public [release notes](https://omnigent.ai/releases) and their linked documentation on 2026-11-27, through v0.23.0. These notes support future illustration briefs; they do not change the gallery's sections or drawings.

## Automations

Recurring agent jobs arrived in v0.7.0 with schedules, manual runs, model/effort selection, next-run information, and run history. v0.22.0 added integration triggers for Jira, Slack, GitHub, Linear, and PagerDuty. v0.23.0 added per-run MCP selection, read-only sharing, cheaper polling models, and longer instructions.

The linked documentation explains that trigger templates poll a source and start worker sessions for matching items. They are not incoming webhooks. Availability and cadence depend on server capabilities and configuration. Automation failures can also appear in Inbox.

Sources: [v0.7.0](https://omnigent.ai/releases/0.7.0), [v0.22.0](https://omnigent.ai/releases/0.22.0), [v0.23.0](https://omnigent.ai/releases/0.23.0), [Automations and trigger templates](https://omnigent.ai/docs/interact/web-ui#trigger-templates).

Illustration direction (interpretation): a clock or an external event begins work; a small manager routes individual tasks to workers. Emphasize unattended execution and purposeful tool access.

## Workflows

The release notes discuss workflows as work people carry out across sessions and tools, including converting a manual process into an automation. They do not establish a separate named Workflows feature or document its behavior. A node editor, branching engine, approval stages, and retry controls are therefore unverified as product capabilities.

Source: [v0.22.0](https://omnigent.ai/releases/0.22.0).

Illustration brief: obtain the product-specific definition before depicting a particular workflow mechanism. Existing gallery metaphors are not evidence of shipped functionality.

## Inbox

v0.18.0 describes an agent catch-up surface with All, Unread, and Awaiting response filters and expandable cards grouped by recency. Linked documentation also covers answering approvals, previewing replies, marking items read, opening sessions, and replying directly when permitted.

Sources: [v0.18.0](https://omnigent.ai/releases/0.18.0), [Inbox](https://omnigent.ai/docs/interact/web-ui#inbox).

Illustration direction (interpretation): agent messages converge on one attention tray, with a distinction between unread results and requests needing a response.

## Agent Factory

User clarification (2026-11-27): Agent Factory spins up teams of agents to resolve one software-engineering task. Team formation, parallel coding, debugging, testing, review, integration, and shipping are appropriate editorial subjects. This definition comes from the user rather than a named feature entry in the public release notes.

No Factory feature description was found in the public release index or linked Web UI guide. The public notes alone do not establish its behavior; use the explicit user definition above for this gallery. The preserved original Idea Factory remains a requested artistic exception.

Sources checked: [release index](https://omnigent.ai/releases), [Web UI](https://omnigent.ai/docs/interact/web-ui).

## Custom Agents

Reusable agents can be installed across hosts (v0.18.0), and owners can edit configuration in Settings (v0.19.0). The guide describes configurable instructions, model, harness, tools, and policies; agents can be created through natural-language requests and reused from the session picker.

Sources: [v0.18.0](https://omnigent.ai/releases/0.18.0), [v0.19.0](https://omnigent.ai/releases/0.19.0), [Custom Agents](https://omnigent.ai/docs/use/custom-agents).

Illustration direction (interpretation): assemble a reusable specialist from instructions and tools, then reuse that specialist across workspaces.
