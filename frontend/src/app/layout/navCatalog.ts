// DDC-CWICR-OE: DataDrivenConstruction · OpenConstructionERP
// Copyright (c) 2026 Artem Boiko / DataDrivenConstruction
//
// Road Construction ERP navigation catalogue.
//
// Exposes ONLY the 7 primary sections required for the Road Construction
// Management System (A-380 km 673-698), keeping administrator settings
// separate in Sidebar.tsx's adminGridItems. Unrelated general ERP groups
// (Real Estate, general Finance/Procurement, AI Automation, generic
// Scheduling, BIM/CAD, etc.) are intentionally excluded from visible
// navigation while their routes and backend modules remain intact.

import type { LucideIcon } from 'lucide-react';

import {
  LayoutDashboard,
  Table2,
  CalendarDays,
  BookOpen,
  ClipboardCheck,
  ClipboardList,
  HardDrive,
  HardHat,
  Users,
  Route,
  CircleDot,
  Truck,
  Factory,
  FileBarChart,
} from 'lucide-react';

export interface NavItem {
  labelKey: string;
  /** Human English fallback shown until the `labelKey` locale string is
   *  added, passed to i18next as `defaultValue` so the row never renders a
   *  raw key (mirrors `NavGroup.defaultLabel`). */
  defaultLabel?: string;
  to: string;
  icon: LucideIcon;
  badge?: string;
  highlight?: boolean;
  moduleKey?: string;
  advancedOnly?: boolean; // Hidden in simple mode
  tourId?: string; // data-tour attribute for onboarding
  helpKey?: string;
  defaultHelp?: string;
  /** Optional role gate — hide the entry unless the JWT role matches. */
  roleGate?: ('admin' | 'manager' | 'editor' | 'viewer')[];
  /** Hide entirely unless the current JWT role is `admin`. */
  adminOnly?: boolean;
}

export interface NavGroup {
  id: string;
  labelKey: string;
  defaultLabel?: string;
  descriptionKey?: string;
  defaultDescription?: string;
  items: NavItem[];
  defaultOpen: boolean;
  hideInSimple?: boolean;
  brand?: 'design';
  keepInView?: boolean;
  separator?: boolean;
  dynamicGroupKey?: string;
  emptyItem?: NavItem;
}

/** Retained for Sidebar.tsx compatibility; not included in `navGroups`. */
export const LEARN_GROUP_ID = 'grp_learn';

/**
 * The 7 primary Road Construction ERP navigation sections.
 * Every route appears in at most one section; no unrelated general ERP
 * groups are included.
 */
export const navGroups: NavGroup[] = [
  // ── 1. DASHBOARD ───────────────────────────────────────────────────
  {
    id: 'grp_road_dashboard',
    labelKey: 'sidebar.group.road_dashboard',
    defaultLabel: 'Dashboard',
    defaultOpen: true,
    items: [
      {
        labelKey: 'road.nav_overview',
        defaultLabel: 'Dashboard',
        to: '/road-construction',
        icon: LayoutDashboard,
        tourId: 'road-dashboard',
      },
    ],
  },
  // ── 2. ROAD MAP ────────────────────────────────────────────────────
  {
    id: 'grp_road_map',
    labelKey: 'sidebar.group.road_map',
    defaultLabel: 'Road Map',
    defaultOpen: true,
    items: [
      {
        labelKey: 'road.nav_road_map',
        defaultLabel: 'Road Map (PK)',
        to: '/road-map',
        icon: Route,
        helpKey: 'road.nav_road_map_help',
        defaultHelp: 'Chainage-based progress and dual-direction PK map',
      },
    ],
  },
  // ── 3. WORKFORCE & ATTENDANCE ──────────────────────────────────────
  {
    id: 'grp_workforce',
    labelKey: 'sidebar.group.road_workforce',
    defaultLabel: 'Workforce & Attendance',
    defaultOpen: true,
    items: [
      {
        labelKey: 'road.nav_smart_tabel',
        defaultLabel: 'Smart Tabel',
        to: '/smart-tabel',
        icon: CalendarDays,
        helpKey: 'road.nav_smart_tabel_help',
        defaultHelp: 'Six-column attendance grid with approval workflow',
      },
      {
        labelKey: 'road.nav_workforce',
        defaultLabel: 'Workforce',
        to: '/resources',
        icon: Users,
        helpKey: 'road.nav_workforce_help',
        defaultHelp: 'Personnel register and daily attendance',
      },
    ],
  },
  // ── 4. EQUIPMENT ───────────────────────────────────────────────────
  {
    id: 'grp_equipment',
    labelKey: 'sidebar.group.road_equipment',
    defaultLabel: 'Equipment',
    defaultOpen: true,
    items: [
      {
        labelKey: 'road.nav_equipment',
        defaultLabel: 'Equipment',
        to: '/equipment',
        icon: Truck,
        helpKey: 'road.nav_equipment_help',
        defaultHelp: '111-machine register with utilisation tracking',
      },
    ],
  },
  // ── 5. MATERIALS & ASPHALT ─────────────────────────────────────────
  {
    id: 'grp_materials',
    labelKey: 'sidebar.group.road_materials',
    defaultLabel: 'Materials & Asphalt',
    defaultOpen: true,
    items: [
      {
        labelKey: 'road.nav_asphalt_materials',
        defaultLabel: 'Asphalt & Materials',
        to: '/asphalt-materials',
        icon: Factory,
        helpKey: 'road.nav_asphalt_materials_help',
        defaultHelp: 'Asphalt tonnage, mix types and material logistics',
      },
      {
        labelKey: 'road.nav_boq_progress',
        defaultLabel: 'BOQ & Progress',
        to: '/boq',
        icon: Table2,
        tourId: 'boq',
        helpKey: 'road.nav_boq_progress_help',
        defaultHelp: 'Bill of quantities with 77 road-construction items',
      },
    ],
  },
  // ── 6. QUALITY CONTROL ─────────────────────────────────────────────
  {
    id: 'grp_quality',
    labelKey: 'sidebar.group.road_quality',
    defaultLabel: 'Quality Control',
    defaultOpen: true,
    items: [
      {
        labelKey: 'road.nav_inspections',
        defaultLabel: 'Inspections & RFI',
        to: '/inspections',
        icon: ClipboardCheck,
        helpKey: 'road.nav_inspections_help',
        defaultHelp: '84 inspection points + RFI tracking',
      },
      {
        labelKey: 'road.nav_quality',
        defaultLabel: 'Quality Control',
        to: '/construction-control',
        icon: ClipboardList,
        helpKey: 'road.nav_quality_help',
        defaultHelp: 'Lab tests, tolerances and construction control journal',
      },
      {
        labelKey: 'road.nav_safety',
        defaultLabel: 'Safety',
        to: '/safety',
        icon: HardHat,
        helpKey: 'road.nav_safety_help',
        defaultHelp: 'HSE incidents, toolbox talks and safety checklists',
      },
      {
        labelKey: 'road.nav_issues',
        defaultLabel: 'Issues',
        to: '/issues',
        icon: CircleDot,
        helpKey: 'road.nav_issues_help',
        defaultHelp: 'Open site issues with priority and assignment',
      },
    ],
  },
  // ── 7. DAILY REPORTS ───────────────────────────────────────────────
  {
    id: 'grp_daily_reports',
    labelKey: 'sidebar.group.road_daily_reports',
    defaultLabel: 'Daily Reports',
    defaultOpen: true,
    items: [
      {
        labelKey: 'road.nav_daily_reports',
        defaultLabel: 'Daily Reports',
        to: '/daily-reports',
        icon: BookOpen,
        helpKey: 'road.nav_daily_reports_help',
        defaultHelp: 'Site diary, weather log and shift production summary',
      },
      {
        labelKey: 'road.nav_documents',
        defaultLabel: 'Documents',
        to: '/files',
        icon: HardDrive,
        helpKey: 'road.nav_documents_help',
        defaultHelp: 'Project drawings, specifications and correspondence',
      },
      {
        labelKey: 'road.nav_reports',
        defaultLabel: 'Reports',
        to: '/reports',
        icon: FileBarChart,
        helpKey: 'road.nav_reports_help',
        defaultHelp: 'Excel report generator and analytics dashboards',
      },
    ],
  },
];

/** Legacy group id aliases mapped to the 7 Road Construction sections. */
export const NAV_GROUP_ALIASES: Readonly<Record<string, string>> = {
  grp_overview: 'grp_road_dashboard',
  grp_road_construction: 'grp_road_dashboard',
  grp_resources: 'grp_workforce',
  grp_estimating: 'grp_materials',
  grp_field: 'grp_daily_reports',
};

/** The current group id for any id a caller holds, old or new. */
export function canonicalGroupId(id: string): string {
  return NAV_GROUP_ALIASES[id] ?? id;
}
