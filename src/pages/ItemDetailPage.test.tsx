import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { UNREACHABLE_MESSAGE } from '../api/client';
import { item, jsonResponse } from '../test/fakeApi';
import { ITEM_NOT_LOADED_MESSAGE, ItemDetailPage } from './ItemDetailPage';

const DETAIL = item({
  result_id: 'r-9',
  patient_id: 'SYN-0009',
  patient_name: 'Test Patient I',
  test_type: 'Chest CT scan',
  value: 'Suspicious',
  unit: null,
  lab: 'Synthetic Lab',
  lab_range: null,
  ordering_clinician: 'Dr Example',
  date_ordered: '2026-12-02',
  days_overdue: 6,
  score: 24,
  score_parts: [
    { part: 'Test weight', points: 10 },
    { part: 'Band', points: 4 },
    { part: 'Days overdue', points: 6 },
    { part: 'Unanswered contacts', points: 4 },
  ],
  reason: 'Abnormal result, no follow-up recorded; Patient not reached 2 times',
  next_step: 'Call patient again',
});

function renderDetail(id = 'r-9') {
  return render(
    <MemoryRouter initialEntries={[`/worklist/${id}`]}>
      <Routes>
        <Route path="/worklist/:resultId" element={<ItemDetailPage />} />
        <Route path="/worklist" element={<p>list</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ItemDetailPage', () => {
  it('shows the item, why it is here, the next step and why this rank', async () => {
    const fetchMock = vi.fn(async () => jsonResponse(DETAIL));
    vi.stubGlobal('fetch', fetchMock);
    renderDetail();
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Chest CT scan');
    expect(screen.getByTestId('detail-patient')).toHaveTextContent('SYN-0009 · Test Patient I');
    expect(String((fetchMock.mock.calls as unknown as string[][])[0]?.[0])).toMatch(
      /\/results\/r-9$/,
    );
    expect(screen.getByTestId('detail-reason')).toHaveTextContent('Patient not reached 2 times');
    expect(screen.getByTestId('detail-next-step')).toHaveTextContent('Call patient again');
    expect(screen.getByText('6 days overdue')).toBeInTheDocument();
    const parts = within(screen.getByTestId('score-parts')).getAllByRole('listitem');
    expect(parts.map((p) => p.textContent)).toEqual([
      'Test weight+10',
      'Band+4',
      'Days overdue+6',
      'Unanswered contacts+4',
      'Total24',
    ]);
    expect(screen.getByTestId('score-total')).toHaveTextContent('24');
  });

  it('reads Not recorded for a missing field, never blank', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse(DETAIL)),
    );
    renderDetail();
    await screen.findByTestId('score-parts');
    const labRange = screen.getByText('Lab range').nextElementSibling;
    expect(labRange).toHaveTextContent('Not recorded');
  });

  it('says the item could not be loaded and links back', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({ message: 'No result with id nope.' }, 404)),
    );
    renderDetail('nope');
    expect(await screen.findByRole('alert')).toHaveTextContent(ITEM_NOT_LOADED_MESSAGE);
    expect(screen.getByTestId('back-to-worklist')).toHaveAttribute('href', '/worklist');
    expect(screen.queryByTestId('score-parts')).not.toBeInTheDocument();
  });

  it('shows the same message when the server cannot be reached', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    renderDetail();
    expect(await screen.findByRole('alert')).toHaveTextContent(ITEM_NOT_LOADED_MESSAGE);
    expect(screen.queryByText(UNREACHABLE_MESSAGE)).not.toBeInTheDocument();
  });

  it('renders markup in a field as literal text', async () => {
    const hostile = '<img src=x onerror="alert(1)">';
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse(item({ lab: hostile, reason: hostile }))),
    );
    const { container } = renderDetail();
    await screen.findByTestId('score-parts');
    expect(screen.getAllByText(hostile).length).toBeGreaterThan(0);
    expect(container.querySelector('img')).toBeNull();
  });
});
