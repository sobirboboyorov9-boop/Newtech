# PROJECT_AUDIT.md — OpenConstructionERP → Road Construction Management System

**Repository:** `https://github.com/datadrivenconstruction/OpenConstructionERP` (v20.5.0)  
**Target Project:** `KRP/OCB/IQCBS-01` — Road `A-380` (approx. km 673–698, 25 km main road + ~4 km village road, 796-day contract, reference date 27 Nov 2026, target completion 21 Dec 2026)  
**Development Branch:** `feat/road-construction-erp`  
**License:** `AGPL-3.0-or-later` (`LICENSE`, `backend/LICENSE`, `NOTICE`)

---

## 1. Current Architecture

### Backend (`backend/`)
- **Framework:** FastAPI (`>=0.121.1`) + Uvicorn + Pydantic v2 (`>=2.10.0`), Python `>=3.12` (verified local runtime: Python 3.13.15).
- **Database & ORM:** SQLAlchemy 2.0 async (`sqlalchemy[asyncio]>=2.0.36`, `asyncpg`, `psycopg2-binary`), **PostgreSQL 16** (either external via `DATABASE_URL` or zero-config embedded PostgreSQL 16 via `pixeltable-pgserver>=0.5.1,<0.6` — **no Docker required** for local development).
- **Migrations:** Alembic (`backend/alembic/versions/` — 547 migration files).
- **Module System (`backend/app/core/module_loader.py`):** Auto-discovers packages under `backend/app/modules/<name>/` that contain a `manifest.py`. Loads `router`, `models`, `hooks`, `events`, `validators`, `pipeline_nodes` in dependency order and mounts routers under `/api/v1/<kebab-case-name>` (with underscore legacy aliases).
- **RBAC & Auth (`backend/app/core/permissions.py`):** Hierarchical `Role` enum (`ADMIN > MANAGER > EDITOR > VIEWER`, plus field roles `SITE_INSPECTOR`, `SITE_FOREMAN`, `FIELD_WORKER` with negative/zero ranks) and `ROLE_ALIASES` (e.g., `estimator`, `quantity_surveyor`, `qs`, `surveyor` → `EDITOR`). Modules register `{module}.{action}` permissions at startup.
- **Validation Engine (`backend/app/core/validation/`):** Modules register `ValidationRule` instances in `<module>/validators.py`. Backend validation messages live in `backend/app/core/validation/messages/` (`en.json`, `de.json`, `es.json`, `ru.json`).
- **Background Jobs & Storage:** Optional Celery + Redis + MinIO + Qdrant (`docker-compose.yml`), with local filesystem fallback via `data_paths.py`.

### Frontend (`frontend/`)
- **Framework:** React `18.3.1`, TypeScript `5.9.3`, Vite `6.4.4`, Tailwind CSS `3.4.19`.
- **State & Data:** `@tanstack/react-query` v5, `zustand` v5, `react-router-dom` v7, `ag-grid-react` / `ag-grid-community`, `recharts`, `maplibre-gl` / `react-map-gl`, `cesium`, `exceljs`, `jspdf`.
- **Dual Feature/Module Architecture:**
  1. `frontend/src/features/<name>/`: Core screens (~180 directories) wired explicitly in `frontend/src/app/App.tsx` and `frontend/src/app/layout/Sidebar.tsx`.
  2. `frontend/src/modules/<name>/`: Opt-in lazy-loaded plugin modules (`manifest.ts` registered in `frontend/src/modules/_registry.ts`), auto-mounted by `ModuleRoutes.tsx` and `Sidebar.tsx`.
- **Internationalization (`frontend/src/app/i18n.ts`):** `i18next` + `react-i18next` with 45 supported UI languages **already including Uzbek (`uz` — `Oʻzbekcha`) and Russian (`ru` — `Русский`)**, managed via `scripts/i18n.py`.
- **Authoritative Build Gate:** `npm run build` (`tsc -b` + `vite build`), not `tsc --noEmit` alone.

---

## 2. How to Run the Existing Application

### Option A: Local Development (No Docker Required — Embedded PostgreSQL 16)
1. **Backend:**
   ```powershell
   uv venv backend/.venv --python 3.13
   uv pip install --python backend/.venv/Scripts/python.exe -e "./backend[dev]"
   cd backend
   .\.venv\Scripts\uvicorn.exe app.main:create_app --factory --reload --port 8000
   ```
   *(Embedded `pixeltable-pgserver` starts PostgreSQL 16 automatically on first boot and seeds demo data.)*
2. **Frontend:**
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
   *(Serves on `http://localhost:5173` and proxies `/api` to `http://localhost:8000`.)*

### Option B: Docker Infrastructure + Local App
`make infra` starts PostgreSQL (`pgduckdb/pgduckdb:16-main`), Redis, and MinIO via `docker-compose.yml` (Docker is not installed in the current Windows environment, so Option A is the primary local path).

---

## 3. Existing Modules That Can Be Reused Directly

| Module | Backend Path | Frontend Path | Key Models / Capabilities | Reuse Assessment |
|---|---|---|---|---|
| **Projects** | `backend/app/modules/projects/` (63 endpoints) | `frontend/src/features/projects/` | `Project`, `ProjectWBS`, `ProjectMilestone`, `ProjectProfile`, `ProjectModule` | **Reuse directly** — stores project metadata, WBS, milestones, and per-project module activation. |
| **Auth & Users** | `backend/app/modules/users/`, `backend/app/core/permissions.py` | `frontend/src/features/auth/` | JWT auth, `Role` hierarchy, `ROLE_ALIASES`, `PermissionRegistry` | **Reuse & map roles** — add road project role aliases (HSE Officer, Storekeeper, Equipment Manager, etc.) to `ROLE_ALIASES` / `PermissionRegistry`. |
| **RFI** | `backend/app/modules/rfi/` (18 endpoints) | `frontend/src/features/rfi/` | `RFI`, `RFIRequestType`, attachments, `ball_in_court`, cost/schedule impact, PDF/register export | **Reuse** — extend metadata/fields for PK/chainage & BOQ item link. |
| **Quality Inspections** | `backend/app/modules/inspections/` (11 endpoints) | `frontend/src/features/inspections/` | `QualityInspection`, JSON checklists, `geo_lat`/`geo_lon`, status/result | **Reuse** — add PK/chainage & BOQ item reference; verify 84-point inspection workbook structure before mapping. |
| **Safety / HSE** | `backend/app/modules/safety/`, `hse_advanced/` | `frontend/src/features/safety/` | Incidents, inspections, toolbox talks, HSE metrics | **Reuse** — feed safety section of Daily Report. |
| **Punchlist / Issues** | `backend/app/modules/punchlist/`, `defects_liability/` | `frontend/src/features/punchlist/` | Defects, issues, geo-pins, status tracking | **Reuse** — map to Issues & Defects on Road PK Map. |
| **Supplier Catalogs & Procurement** | `backend/app/modules/supplier_catalogs/` (63 endpoints), `procurement/` (28 endpoints) | `frontend/src/features/supplier-catalogs/`, `procurement/` | `Vendor`, `CatalogItem`, `PurchaseOrder`, `GoodsReceipt`, `Warehouse`, `StockBalance`, `StockMovement` | **Reuse** for vendor master, POs, and base stock ledger; supplement with road-specific asphalt/material lifecycle. |

---

## 4. Partially Implemented Modules That Need Extension

| Module | Backend Path | Frontend Path | What Exists | What Is Missing for Road Construction |
|---|---|---|---|---|
| **BOQ & Progress** | `backend/app/modules/boq/` (129 endpoints), `progress/` (9 endpoints) | `frontend/src/features/boq/`, `progress/` | Hierarchical `BOQ` & `Position`, snapshots, branches, Excel/PDF/GAEB export, append-only `ProgressEntry` with `percent_complete` | Explicit **contract qty / previous / today / cumulative / remaining / %** daily progress matrix; strict **blank ≠ 0** preservation; **PK/chainage** location per position; supporting inspection link. |
| **Field Time → Smart Tabel** | `backend/app/modules/field_time/` (20 endpoints), `staffing/` | `frontend/src/features/field-time/` | Daily foreman `FieldTimesheet` (labour XOR plant), `FieldSiteGeofence`, `FieldClockEvent`, payroll export | Monthly **31-day attendance grid** (147 employees, 39 professions), exact states (`0`, `Blank`, `П`, `А`, `У`), **6-person signatory workflow**, separate **182-person daily roster** import & reconciliation, anomaly checks, original Excel timesheet export. |
| **Equipment & Fleet** | `backend/app/modules/equipment/` (49 endpoints) | `frontend/src/features/equipment/` | `EquipmentType`, `Equipment`, `FuelLog`, `MaintenanceSchedule`, `MaintenanceWorkOrder`, `Inspection`, `UtilisationDay` (worked/idle/off hours) | **PK/chainage** current location, **operator assignment**, registered vs active daily KPIs, bulk import for ~111 machines/vehicles with missing-field flagging. |
| **Daily Site Diary** | `backend/app/modules/daily_diary/` (59 endpoints), `fieldreports/` | `frontend/src/features/daily-diary/`, `fieldreports/` | `DailyDiary`, `WeatherRecord`, `DiaryEntry`, `DiaryPhoto`, `DiaryArchiveSignature`, PDF export | Aggregation across Workforce, Equipment, Asphalt/Materials, BOQ Progress, RFI/Inspections, Safety, and Issues into the **exact Excel template** (`DAILY REPORT FORMAT 27.11.2026.xlsx`). |
| **Geo Hub → Road PK Map** | `backend/app/modules/geo_hub/` (66 endpoints) | `frontend/src/features/geo-hub/` | `GeoAnchor`, `GeoOverlay`, GeoJSON/KML I/O, `maplibre-gl` / `react-map-gl` | **Linear referencing / chainage (`PK0+00`–`PK250+00` & `km 673–698`)** axis, chainage-to-coordinate interpolation (marking approximate locations when GPS is absent), filtering by date/category/status/PK. |
| **Site Logistics & Inventory** | `backend/app/modules/site_logistics/` (91 endpoints), `site_inventory/` (14 endpoints) | `frontend/src/features/site-logistics/`, `site-inventory/` | `DeliveryBooking`, `Transport`, `StockLocation`, `StockItem`, `StockMovement` | **5-stage road material tracking** (dispatched → received → accepted after inspection → used → remaining stock) and **Asphalt batch fields** (type, tonnes, production/dispatch/arrival times, temperature, plant, vehicle/driver, placement PK, daily report link) + ЩПС/Щебень support. |
| **Reporting** | `backend/app/modules/reporting/` (21 endpoints) | `frontend/src/features/reporting/` | `KPISnapshot`, `ReportTemplate`, `GeneratedReport`, exporters | Template-preserving `.xlsx` export engine (preserving merged cells, styles, formulas, layout) + preview UI. |

---

## 5. Missing Features Requiring Custom Development

1. **Road Chainage & Reference System (`road_chainage` / `geo_hub` extension):** Dual-reference model mapping highway kilometers (`km 673–698`) and project chainage (`PK0+00`, `PK111+30`, main 25 km + ~4 km village road) without conflating them.
2. **Smart Tabel Module (`smart_tabel`):** Monthly attendance register, 5-state cell model (`0`, `Blank`, `П`, `А`, `У`), 6-level signatory approval, 147 vs 182 roster validation/matching, data-quality anomaly detector, and original-format Excel export.
3. **Asphalt & Road Material Logistics (`road_materials`):** Separate Dispatched / Received / Accepted / Used / Remaining Stock records with full asphalt batch telemetry and ЩПС / Щебень support.
4. **Safe Excel Import & Validation Pipeline:** Multi-step upload → sheet/column detection → preview → mapping → validation warnings/errors → user confirmation → import history + rollback.
5. **Daily Report Generator (`DAILY REPORT FORMAT 27.11.2026.xlsx`):** Template-driven preview and `.xlsx` export aggregating all 8 operational domains.
6. **Road Construction Unified UI & Navigation:** Redesigned sidebar (15 domain sections), top bar (project selector, global search, notifications, date, `uz`/`ru`/`en` language switcher, profile), and live-data executive dashboard.

---

## 6. Important Technical Risks & Dependencies

1. **Missing Source Excel Workbooks:** `DAILY REPORT FORMAT 27.11.2026.xlsx` and `каракалпок_обекти_май_ойи_табел_последн_.xlsx` are **not currently present** in the workspace (`c:\Users\SOBIR\OneDrive\Desktop\Newtech`). Their exact sheet structures, merged cells, formulas, and 84 inspection points must be inspected once provided before finalizing template mapping.
2. **AGPL-3.0-or-Later License:** Any network-accessible deployment of a modified version requires making the corresponding source code available to users under AGPL-3.0, and `LICENSE` / `NOTICE` / copyright headers must be preserved.
3. **Dual Reference System Integrity:** `km 673–698` and `PK0+00` are distinct coordinate systems; conflating them or fabricating GPS coordinates would corrupt spatial and progress reporting.
4. **Blank vs. Zero Semantics:** Both Smart Tabel (`0` vs `Blank`) and BOQ Daily Progress (4 of 77 items populated) require nullable/tri-state handling so missing data is never silently coerced to `0`.
5. **Frontend Build & i18n Gates:** Always validate with `npm run build` (not just `tsc --noEmit`) and update `uz` / `ru` / `en` locale keys via `scripts/i18n.py`.

---

## 7. Recommended Implementation Order

1. **Milestone 1 (Done):** Repository clone, audit (`PROJECT_AUDIT.md`), module mapping.
2. **Milestone 2 (In Progress):** Development branch (`feat/road-construction-erp`), local Python `.venv` + Node setup, verify backend startup (embedded PG16), Alembic migrations, auth/RBAC, and test suite.
3. **Milestone 3 — UI Redesign:** Unified road-construction navigation shell, top bar, live-data dashboard, `uz`/`ru`/`en` parity.
4. **Milestone 4 — Workforce & Equipment:** Smart Tabel monthly attendance + Excel import/validation + Equipment PK/operator/status extensions.
5. **Milestone 5 — Road Construction Workflow:** Chainage system + Road PK Map + BOQ daily progress + Asphalt/Materials 5-stage logistics + RFI/Inspections linking.
6. **Milestone 6 — Daily Reports:** Map `DAILY REPORT FORMAT 27.11.2026.xlsx` template, preview, and `.xlsx` export.
7. **Milestone 7 — Testing & Documentation:** Unit/integration tests for calculations, imports, permissions, responsive UI, and operations docs.
