---
title: Property Explorer — Sales Gallery Platform for Real-Estate Builders
company: 2 Dude Studios
role: Systems architect and lead engineer
timeframe: Nov 2026 - Present
stack: [TypeScript, Node.js, Hono, PostgreSQL, Supabase, Drizzle ORM, Next.js, React, Zod, OpenAPI, WebSockets, pg-boss, Google Cloud Run, Cloudflare R2, OpenTofu, Vertex AI, Unreal Engine 5]
summary: The cloud platform behind an Unreal Engine 5 property sales gallery - inventory and pricing, a kiosk and VR device fleet, and sales-partner journeys, with tenancy enforced by PostgreSQL itself.
outcome: Seven delivery phases complete, from foundations to CRM and WhatsApp integrations. 336 automated tests plus Playwright and accessibility journeys across four web apps and a device simulator.
availability: Client platform in pre-launch. Not publicly available.
kind: Multi-tenant platform
coverText: Tenancy enforced by PostgreSQL
order: 2
---

A real-estate builder sells apartments from a sales lounge. The 3D walkthrough on the kiosk, the touch table, the iPad and the VR headset has to show tonight's price and availability, not last week's. A dozen agencies sell the same towers and must never see each other's buyers. And when the builder sends a new price sheet on Friday evening, someone has to know exactly which units it changes before anything goes live.

The Unreal Engine 5 app was the easy part to picture. Property Explorer is the platform that turns it from a standalone demo into a managed sales gallery.

## What I built

One API and four web front ends over PostgreSQL, plus the contract the Unreal app talks to:

- an **admin console** for the builder's team: inventory, pricing, imports, devices, analytics and audit
- a **requirements portal** where a new client uploads brochures and price lists, and AI-assisted extraction turns them into a signed requirement pack
- an installable **agent app** for salespeople, with kiosk sign-in, leads, shortlists and holds
- public **buyer share pages**
- a **device API and realtime gateway** for the kiosk, iPad and VR fleet

<figure class="shot-figure">
  <picture>
    <source type="image/avif" srcset="/images/projects/property-explorer-card-800.avif 800w, /images/projects/property-explorer-card-1600.avif 1600w" sizes="(max-width: 900px) 100vw, 760px" />
    <source type="image/webp" srcset="/images/projects/property-explorer-card-800.webp 800w, /images/projects/property-explorer-card-1600.webp 1600w" sizes="(max-width: 900px) 100vw, 760px" />
    <img src="/images/projects/property-explorer-card-800.webp" alt="System diagram: three tenant organisations on the left feeding one central API, which fans out to six devices on the right" loading="lazy" width="1600" height="900" />
  </picture>
  <figcaption>Client platform in pre-launch. This shows the architecture rather than the product UI.</figcaption>
</figure>

## The database enforces tenancy, not the code

Every table with an `org_id` gets the same row-level security policies. A step that runs after every migration applies them again, and a test fails the build if any tenant table ships without them. The API connects as a role that cannot bypass RLS. Each request runs in one transaction with the organisation set transaction-locally, so a pooled connection cannot carry one tenant's context into the next request. With no context set, the API sees zero rows: it fails closed.

Two refinements matter in practice. Buyer phone numbers and emails sit behind a column-level grant and a security-barrier view that only opens for callers holding the PII permission, and each read is audit-logged. Studio support staff can open any client's workspace, but read-only: the transaction itself is marked `READ ONLY` and an audit row is written into the client's own log.

## Agencies are tenants too

Sales partners — an agency, or a solo agent as an organisation of one — are separate tenants. A builder connects a project to a partner with a listing, which opens three narrow read paths and nothing else. Writes across organisations go only through database functions that check the listing.

Lead ownership needed the same care. Two agencies can bring in the same buyer, and the builder needs to know who was first without either agency seeing the other's contacts. Leads are registered under a keyed hash of the phone number, so a conflict is detected across partners without the number ever being shared.

## A price sheet is a diff, not an upload

Builders send inventory as spreadsheets in whatever shape their office uses. The import guesses the column mapping from synonyms, similarity and the shape of the values, and remembers it per organisation so next week's sheet maps itself. It normalises Indian price formats ("1.25 Cr", "85 L"), areas, facings, statuses and unit codes, then shows a preview such as "12 units changed, 3 new, 1 removed" before anything is written.

Applying the import locks the project and recomputes the diff. If the inventory moved since the preview, the hash no longer matches and the import is refused rather than applied on top of a change nobody reviewed. Prices never go straight live: they land in a new draft price list that has to be approved and then published, which reprices every unit in one transaction and tells the devices.

## Devices never hold database credentials

A kiosk pairs with a 6-digit code and gets a rotating refresh token with reuse detection, plus 15-minute access tokens scoped to one organisation. Price and inventory changes reach devices over WebSockets fed by Postgres `LISTEN/NOTIFY`. Each heartbeat response also carries any queued commands, and a device that missed messages catches up from a change sequence, so a dropped socket loses nothing. Offline, low-FPS and low-disk alerts respect each location's opening hours.

Content releases and media go to object storage through presigned URLs only. Buyer-session telemetry lands in monthly partitions with fixed retention, and dashboards read only from incremental rollups.

## The contract comes first

Zod schemas are the single source of truth. They generate the OpenAPI spec and a typed client, and CI fails if the two drift apart. Device endpoints for later phases were in the spec from day one, returning `501` until built, so the Unreal plugin could be written against the final contract while the backend caught up.

## Status

Seven phases complete: foundations, sales partners, devices and fleet, the requirements portal, analytics, the agent journey, and integrations with CRM, WhatsApp verification, calendar booking and signed webhooks. Infrastructure is defined in OpenTofu on Google Cloud Run, with a billing guard. The platform is in pre-launch.
