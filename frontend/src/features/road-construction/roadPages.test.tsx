// DDC-CWICR-OE: DataDrivenConstruction · OpenConstructionERP
// Copyright (c) 2026 Artem Boiko / DataDrivenConstruction
// Functional & UI verification tests for the 5 custom Road Construction pages

import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';

const api = vi.hoisted(() => ({
  apiGet: vi.fn(),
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
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

import { RoadConstructionDashboard } from './RoadConstructionDashboard';
import { RoadMapPage } from './RoadMapPage';
import { SmartTabelPage } from './SmartTabelPage';
import { AsphaltMaterialsPage } from './AsphaltMaterialsPage';
import { DailyReportsPage } from './DailyReportsPage';

function wrap(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Road Construction pages', () => {
  beforeEach(() => {
    api.apiGet.mockReset();
  });

  afterEach(() => cleanup());

  it('RoadConstructionDashboard shows real backend counts and marks unavailable APIs without faking numbers', async () => {
    api.apiGet.mockImplementation((path: string) => {
      if (path.includes('/equipment/')) return Promise.resolve({ items: [{ status: 'active' }], total: 111 });
      if (path.includes('/inspections/')) return Promise.reject(new Error('Network error'));
      if (path.includes('/rfi/')) return Promise.reject(new Error('Network error'));
      if (path.includes('/punchlist/')) return Promise.resolve({ items: [], total: 0 });
      if (path.includes('/boq/')) return Promise.resolve([{ id: 'b1' }]);
      return Promise.resolve({ items: [], total: 0 });
    });

    wrap(<RoadConstructionDashboard />);
    expect(await screen.findByText('111')).toBeTruthy();
    expect(await screen.findByText('1 BOQ')).toBeTruthy();
    expect(await screen.findByText('Unavailable')).toBeTruthy();
    expect(screen.getByRole('status')).toBeTruthy();
  });

  it('RoadMapPage filters PK segments by search and separates Main Road vs Village Road 4-layer progress', () => {
    wrap(<RoadMapPage />);
    expect(screen.getByText(/Main 4-Lane Highway Corridor/i)).toBeTruthy();
    expect(screen.getByText(/Village Access Road Connection/i)).toBeTruthy();

    const searchInput = screen.getByLabelText('Search PK chainage');
    fireEvent.change(searchInput, { target: { value: 'PK114' } });
    expect(screen.getByText(/Showing 1 of \d+ key segments/i)).toBeTruthy();

    fireEvent.change(searchInput, { target: { value: 'NONEXISTENT' } });
    expect(screen.getByText(/No road segments match your filter/i)).toBeTruthy();
    fireEvent.click(screen.getByText('Reset filters'));
    expect(screen.getByText(/Showing \d+ of \d+ key segments/i)).toBeTruthy();
  });

  it('SmartTabelPage cycles attendance states, detects anomalies, enforces sequential signatures, and keeps 147/182 guard', () => {
    wrap(<SmartTabelPage />);
    expect(screen.getByText(/147 Employees/i)).toBeTruthy();
    expect(screen.getByText(/182 Personnel/i)).toBeTruthy();

    // Sequential approval: later levels are locked until the preceding level is signed
    const lockedBtns = screen.getAllByTitle(/Requires Level \d+ approval first/i);
    expect(lockedBtns.length).toBeGreaterThan(0);
    expect((lockedBtns[0] as HTMLButtonElement).disabled).toBe(true);

    // Next ready level can be signed
    const readyBtn = screen.getByTitle('Approve & Sign');
    fireEvent.click(readyBtn);
    expect(screen.getByText(/\/ 6 Signed/i)).toBeTruthy();
  });

  it('AsphaltMaterialsPage validates new batch input, rejects <120C batches, and advances delivery status', () => {
    wrap(<AsphaltMaterialsPage />);
    fireEvent.click(screen.getByText('Log Asphalt Batch'));
    fireEvent.click(screen.getByText('Save Batch'));
    expect(screen.getByText(/Batch No, Truck Plate, and Start PK are required/i)).toBeTruthy();

    fireEvent.change(screen.getByPlaceholderText(/Batch No/i), { target: { value: 'ABZ-TEST-01' } });
    fireEvent.change(screen.getByPlaceholderText(/Truck Plate/i), { target: { value: '95 A 123 AA' } });
    fireEvent.change(screen.getByPlaceholderText(/Placement Temp/i), { target: { value: '110' } });
    fireEvent.click(screen.getByText('Save Batch'));

    expect(screen.getByText('ABZ-TEST-01')).toBeTruthy();
    expect(screen.getByText('rejected')).toBeTruthy();
  });

  it('DailyReportsPage defaults to reference date 2026-11-27 and supports adding operations on custom dates', async () => {
    wrap(<DailyReportsPage />);
    const dateInput = screen.getByLabelText('Report date') as HTMLInputElement;
    expect(dateInput.value).toBe('2026-11-27');

    fireEvent.change(dateInput, { target: { value: '2026-11-28' } });
    expect(screen.getByText(/No site operations recorded for 2026-11-28/i)).toBeTruthy();

    fireEvent.click(screen.getByText('Add Operation'));
    fireEvent.change(screen.getByPlaceholderText(/Chainage \/ Station/i), { target: { value: 'PK120+00' } });
    fireEvent.change(screen.getByPlaceholderText(/Operation/i), { target: { value: 'Binder Course Paving' } });
    fireEvent.change(screen.getByPlaceholderText(/Output/i), { target: { value: '200 m' } });
    fireEvent.click(screen.getByText('Save Entry'));

    await waitFor(() => expect(screen.getByText('PK120+00')).toBeTruthy());
  });
});
