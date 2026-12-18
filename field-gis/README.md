# AWASR Field GIS — Connected Field Operations

**AWASR Field GIS** is the mobile field operations companion to the **AWASR Enterprise GIS** platform (`D:\Awasr web`), purpose-built for telecommunications field engineers, surveyors, infrastructure verification teams, and operations personnel working across the Sultanate of Oman.

## 1. Architecture & Shared Web–Mobile Contracts

- **Framework**: React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide Icons, Zustand
- **GIS Engine**: ArcGIS Maps SDK for JavaScript (`@arcgis/core`) configured for Oman basemaps, vector/graphic overlays, clustering/scale-aware rendering, and GPS accuracy halos
- **Offline Persistence**: IndexedDB (`awasr-field-gis-offline-v1`) + PWA Service Worker (`public/sw.js` & `public/manifest.webmanifest`)
- **Mobile Packaging**: Capacitor-ready (`capacitor.config.ts`, `appId: "om.awasr.fieldgis"`) for Android and iOS deployment
- **Shared Data Contract**: [`src/contracts/sharedApiContract.ts`](src/contracts/sharedApiContract.ts) aligns asset IDs (`POP-MCT-001`, `OLT-MCT-012`, `FDH-SEE-024`, `NAP-SEE-0186`, `SPL-SEE-0082`, `FBR-SEE-0081`, `DCT-SEE-0032`, `CHM-SEE-0048`), project IDs (`PRJ-2026-024`), workflow/work-order IDs (`WF-2026-0148`, `WO-2026-0148`, `SRV-2026-0068`), and keeps synchronization state (`Synced` / `Pending Sync` / `Sync Failed`) strictly separate from business QA approval (`Assigned` / `In Progress` / `Submitted` / `Under QA Review` / `Returned for Correction` / `Approved`).

> **Security & Accuracy Disclosures**
> - Browser `IndexedDB` is used for interactive offline demonstration only; production iOS/Android deployments require Capacitor native SQLCipher encryption, OS Keychain/Keystore secrets, and mutual TLS 1.3 corporate identity integration.
> - Consumer device GPS fixes are never falsely promoted to survey-grade positioning, and unavailable GPS coordinates are never silently fabricated on photographs.

## 2. Running Locally

From `D:\Awasr web\field-gis` (reuses the workspace `D:\Awasr web\node_modules` dependencies):

```bash
npm run dev
```

For production verification:

```bash
npm run build
```

### Capacitor Android & iOS Packaging (Optional)

```bash
npm run build
npx cap add android
npx cap add ios
npx cap sync
```

## 3. Mobile Screen Navigation Inventory (M01–M10 + Nested Views)

| Code | Screen Name | Route | Primary Capabilities |
| :--- | :--- | :--- | :--- |
| **M01** | Enterprise SSO Login | `/login` | AWASR SSO & MFA sign-in, loading/error/expired states, authorized offline continuation |
| **M02** | Field Operations Home | `/home` | Greeting, sync/online status, active task resume, nearby Oman map, quick actions |
| **M03** | Assigned Tasks & Work Orders | `/tasks` | Search, priority/type/region/status filters, detail sheet, `Assigned -> In Progress` |
| **M04** | Mobile GIS Map Viewer | `/map` | Full-viewport ArcGIS map, GPS halo, basemaps, layers, legend, draggable asset bottom sheet |
| **M05** | Asset Details & Verification | `/assets/:id` | Existing vs captured GPS comparison, discrepancy reporting, photos, QA submission |
| **M06** | GPS-Enabled Asset Capture | `/capture/asset` | 5-step guided point capture, dynamic asset attributes, offline temporary ID assignment |
| **M07** | Field Survey & Inspection | `/surveys/:id` | Configurable conditional survey questions, auto-save draft, returned-for-correction loop |
| **M08** | As-Built Network Collection | `/capture/as-built` | GPS-tracked or map-tapped Point/Line/Polygon geometry, planned vs as-built route comparison |
| **M09** | Geotagged Photo & Evidence | `/capture/evidence` | Live camera stream, file upload, simulated field camera, explicit GPS source tags |
| **M10** | Offline Maps & Sync Centre | `/sync` | Oman offline map bundles, storage meter, sync queue, retry, local-vs-server conflict resolver |
| — | Profile & Security Settings | `/profile` | Engineer role, GPS threshold slider, outdoor high-contrast mode, audit trail, reset data |
| — | Field Directory & Simulator | `/directory` | M01–M10 screen launcher, 7 field journeys, interactive error/offline/GPS condition toggles |

## 4. RFP Functional Traceability Matrix

| RFP Scope Area | Mobile Implementation | Key Screen(s) |
| :--- | :--- | :--- |
| Enterprise SSO, MFA & Authorized Offline Session | Mock SSO/MFA + offline continuation only when pre-authorized session exists | M01 `/login` |
| Work Order & Assignment Lifecycle | `WO-2026-0148` & `WF-2026-0148` linked to `PRJ-2026-024`, supervisor return notes | M03 `/tasks`, M02 `/home` |
| Mobile GIS Visualization (Oman, FTTH, Transport) | Native ArcGIS MapView, Esri basemaps, asset clustering, upstream/parent hierarchy | M04 `/map` |
| Field Asset Verification & QA Governance | Side-by-side coordinate diff, discrepancy flags, never auto-publishing unapproved edits | M05 `/assets/:id` |
| GPS-Enabled New Asset Collection & Temp IDs | Offline `TMP-*` ID generation reconciled during enterprise sync | M06 `/capture/asset`, M10 `/sync` |
| Configurable Field Surveys & Site Inspections | Conditional fields, auto-save offline drafts, returned inspection correction | M07 `/surveys/:id` |
| As-Built Route & Geometry Collection | Point/Line/Polygon collection + planned route overlay comparison & length calc | M08 `/capture/as-built` |
| Geotagged Photography & Evidence Management | Multi-photo capture, timestamp, asset/task/survey link, honest GPS metadata tags | M09 `/capture/evidence` |
| Offline Operations, Sync Queue & Conflict Handling | IndexedDB queue, storage warnings, partial sync retry, non-destructive conflict diffing | M10 `/sync`, `/directory` |
| Mobile Viewport & Outdoor Ergonomics | 390×844 mobile layout (44×44 px touch targets), 5-item bottom nav, high-contrast option | Global Shell |
