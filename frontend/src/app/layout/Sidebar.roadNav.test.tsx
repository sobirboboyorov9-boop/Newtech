// DDC-CWICR-OE: DataDrivenConstruction · OpenConstructionERP
// Copyright (c) 2026 Artem Boiko / DataDrivenConstruction
//
// End-to-end rendered Sidebar verification for the Road Construction ERP:
// 1. Default sidebar renders ONLY the 7 primary Road Construction sections.
// 2. All required Road Construction routes are accessible in the sidebar.
// 3. Unrelated general ERP routes/groups are excluded from the default sidebar.
// 4. Administrator settings remain separate in the bottom grid & AdminOnly RBAC works.

import type { ReactNode } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within, cleanup, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

const api = vi.hoisted(() => ({
  apiGet: vi.fn().mockResolvedValue([]),
  apiPost: vi.fn(),
  apiPatch: vi.fn(),
  apiDelete: vi.fn(),
}));

vi.mock('@/shared/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/shared/lib/api')>('@/shared/lib/api');
  return { ...actual, ...api };
});

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: unknown }) =>
      typeof opts?.defaultValue === 'string' ? opts.defaultValue : key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
  Trans: ({ children }: { children: ReactNode }) => children,
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('@/shared/lib/useI18nReady', () => ({ useI18nReady: () => 0 }));
vi.mock('./CustomBranding', () => ({ CustomBranding: () => null }));
vi.mock('@/shared/ui/UpdateChecker', () => ({ UpdateNotification: () => null, UpdateBadge: () => null }));
vi.mock('@/features/modules/RequestCustomModuleDialog', () => ({
  RequestCustomModuleDialog: () => null,
}));
vi.mock('@/shared/hooks/useSidebarBadges', () => ({
  useSidebarBadges: () => ({ tasks: 0, rfi: 0, safety: 0 }),
}));
vi.mock('@/shared/hooks/useHiddenModules', () => ({
  useHiddenModules: () => ({ hiddenModules: [], setHiddenModules: vi.fn(), isLoading: false }),
}));
vi.mock('@/features/projects/useProjectProfile', () => ({
  useActiveProjectProfile: () => ({ projectId: null, profile: undefined, isLoading: false }),
  buildModuleGate: () => ({ active: false, byRoute: () => null }),
}));

import { Sidebar } from './Sidebar';
import { AdminOnly } from '@/shared/auth/AdminOnly';
import { useAuthStore } from '@/stores/useAuthStore';
import { useModuleStore } from '@/stores/useModuleStore';
import { useViewModeStore } from '@/stores/useViewModeStore';
import { useMenuLayoutStore } from './useMenuLayoutStore';

function renderSidebar(role: 'admin' | 'viewer' = 'viewer') {
  useAuthStore.setState({ isAuthenticated: true, userRole: role } as never);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/road-construction']}>
        <Sidebar />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Road Construction default Sidebar', () => {
  beforeEach(() => {
    localStorage.clear();
    useModuleStore.setState({ hiddenGroups: [] } as never);
    useViewModeStore.setState({ mode: 'simple' } as never);
    act(() => useMenuLayoutStore.getState().dispatch({ type: 'reset' }));
    act(() => useMenuLayoutStore.getState().dispatch({ type: 'setMode', mode: 'all' }));
  });

  afterEach(() => cleanup());

  it('renders ONLY the 7 primary Road Construction sections and excludes general ERP sections', () => {
    renderSidebar('viewer');
    const nav = screen.getByRole('navigation', { name: 'Main navigation' });
    const hrefs = within(nav)
      .getAllByRole('link')
      .map((a) => a.getAttribute('href'));

    // All 14 routes across the 7 sections are rendered in order
    const roadRoutes = [
      '/road-construction',
      '/road-map',
      '/smart-tabel',
      '/resources',
      '/equipment',
      '/asphalt-materials',
      '/boq',
      '/inspections',
      '/construction-control',
      '/safety',
      '/issues',
      '/daily-reports',
      '/files',
      '/reports',
    ];
    for (const route of roadRoutes) {
      expect(hrefs).toContain(route);
    }
    // No general ERP routes appear in the main navigation
    expect(hrefs.filter((h) => !h?.startsWith('/modules'))).toEqual(roadRoutes);

    // Unrelated general ERP routes are absent
    for (const excluded of ['/property-dev', '/finance', '/procurement', '/ai-agents', '/schedule', '/submittals']) {
      expect(hrefs).not.toContain(excluded);
    }

    // All 7 section headings are rendered
    for (const heading of [
      'Dashboard',
      'Road Map',
      'Workforce & Attendance',
      'Equipment',
      'Materials & Asphalt',
      'Quality Control',
      'Daily Reports',
    ]) {
      expect(within(nav).getAllByText(heading).length).toBeGreaterThanOrEqual(1);
    }
  });

  it('keeps administrator settings separate from the main 7 sections and preserves AdminOnly RBAC', () => {
    renderSidebar('admin');
    const nav = screen.getByRole('navigation', { name: 'Main navigation' });
    const navHrefs = within(nav)
      .getAllByRole('link')
      .map((a) => a.getAttribute('href'));

    expect(navHrefs).not.toContain('/settings');
    expect(navHrefs).not.toContain('/users');

    // Admin tiles live in the separate footer grid (outside <nav>)
    const adminButtons = Array.from(document.querySelectorAll('ul.grid-cols-2 button')).map((b) =>
      b.getAttribute('aria-label'),
    );
    expect(adminButtons).toContain('sidebar.admin_grid.settings');
    expect(adminButtons).toContain('sidebar.admin_grid.users');

    cleanup();

    // AdminOnly blocks non-admin users and allows admin users
    useAuthStore.setState({ isAuthenticated: true, userRole: 'viewer' } as never);
    render(
      <MemoryRouter initialEntries={['/admin-only']}>
        <Routes>
          <Route
            path="/admin-only"
            element={
              <AdminOnly>
                <div>Admin Secret</div>
              </AdminOnly>
            }
          />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.queryByText('Admin Secret')).toBeNull();

    cleanup();
    useAuthStore.setState({ isAuthenticated: true, userRole: 'admin' } as never);
    render(
      <MemoryRouter initialEntries={['/admin-only']}>
        <Routes>
          <Route
            path="/admin-only"
            element={
              <AdminOnly>
                <div>Admin Secret</div>
              </AdminOnly>
            }
          />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText('Admin Secret')).toBeTruthy();
  });
});
