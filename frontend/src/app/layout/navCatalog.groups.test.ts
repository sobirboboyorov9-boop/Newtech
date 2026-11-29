// DDC-CWICR-OE: DataDrivenConstruction · OpenConstructionERP
// Copyright (c) 2026 Artem Boiko / DataDrivenConstruction
//
// Road Construction ERP navigation tests: verifies that the default sidebar
// exposes ONLY the 7 primary Road Construction sections, excludes unrelated
// general ERP groups, keeps every route unique, and preserves admin separation.

import { describe, expect, it } from 'vitest';
import { NAV_GROUP_ALIASES, canonicalGroupId, navGroups } from './navCatalog';

const ids = navGroups.map((g) => g.id);

describe('Road Construction default navigation groups', () => {
  it('exposes exactly 7 primary user-facing sections in order', () => {
    expect(navGroups).toHaveLength(7);
    expect(ids).toEqual([
      'grp_road_dashboard',
      'grp_road_map',
      'grp_workforce',
      'grp_equipment',
      'grp_materials',
      'grp_quality',
      'grp_daily_reports',
    ]);
  });

  it('includes all required road construction routes in their appropriate sections without duplicates', () => {
    const byGroup = Object.fromEntries(navGroups.map((g) => [g.id, g.items.map((i) => i.to)]));

    expect(byGroup.grp_road_dashboard).toEqual(['/road-construction']);
    expect(byGroup.grp_road_map).toEqual(['/road-map']);
    expect(byGroup.grp_workforce).toEqual(['/smart-tabel', '/resources']);
    expect(byGroup.grp_equipment).toEqual(['/equipment']);
    expect(byGroup.grp_materials).toEqual(['/asphalt-materials', '/boq']);
    expect(byGroup.grp_quality).toEqual(['/inspections', '/construction-control', '/safety', '/issues']);
    expect(byGroup.grp_daily_reports).toEqual(['/daily-reports', '/files', '/reports']);

    const allRoutes = navGroups.flatMap((g) => g.items.map((i) => i.to));
    expect(new Set(allRoutes).size).toBe(allRoutes.length);
  });

  it('excludes unrelated general ERP groups from the default sidebar', () => {
    const excludedGeneralErpGroups = [
      'grp_learn',
      'grp_real_estate',
      'grp_procurement',
      'grp_finance',
      'grp_automation_ai',
      'grp_estimating_ai',
      'grp_scheduling',
      'grp_coordination',
      'grp_esg',
      'grp_rate_buildup',
      'grp_takeoff',
      'grp_cost_data',
      'grp_commercial',
      'grp_documents',
      'grp_controls_bi',
    ];
    for (const groupId of excludedGeneralErpGroups) {
      expect(ids).not.toContain(groupId);
    }
  });

  it('labels each group with its own translated key and English fallback', () => {
    const labels = Object.fromEntries(navGroups.map((g) => [g.id, [g.labelKey, g.defaultLabel]]));
    expect(labels.grp_road_dashboard).toEqual(['sidebar.group.road_dashboard', 'Dashboard']);
    expect(labels.grp_road_map).toEqual(['sidebar.group.road_map', 'Road Map']);
    expect(labels.grp_workforce).toEqual(['sidebar.group.road_workforce', 'Workforce & Attendance']);
    expect(labels.grp_equipment).toEqual(['sidebar.group.road_equipment', 'Equipment']);
    expect(labels.grp_materials).toEqual(['sidebar.group.road_materials', 'Materials & Asphalt']);
    expect(labels.grp_quality).toEqual(['sidebar.group.road_quality', 'Quality Control']);
    expect(labels.grp_daily_reports).toEqual(['sidebar.group.road_daily_reports', 'Daily Reports']);
    expect(new Set(navGroups.map((g) => g.labelKey)).size).toBe(7);
  });

  it('maps legacy group aliases to valid Road Construction sections', () => {
    for (const [old, now] of Object.entries(NAV_GROUP_ALIASES)) {
      expect(ids, old).not.toContain(old);
      expect(ids, `${old} -> ${now}`).toContain(now);
      expect(canonicalGroupId(old)).toBe(now);
    }
  });

  it('keeps all 7 sections visible in both Simple and Advanced modes', () => {
    const simple = navGroups
      .filter((g) => !g.hideInSimple)
      .flatMap((g) => g.items.filter((i) => !i.advancedOnly).map((i) => i.to));
    const all = navGroups.flatMap((g) => g.items.map((i) => i.to));
    expect(simple).toEqual(all);
    expect(simple).toHaveLength(14);
  });
});
