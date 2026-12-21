import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { SavedReportPage } from './SavedReportPage'

afterEach(() => vi.unstubAllGlobals())

it('opens a saved public report directly without an authenticated session', async () => {
  const reportId = '123e4567-e89b-42d3-a456-426614174000'
  const shareUrl = `https://api.example.test/api/reports/${reportId}/share`
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      report: {
        workloads: [],
        calculation: { pricingVersion: '2026-12-21', reportId, shareUrl, results: [] },
      },
      createdAt: '2026-12-20T00:00:00.000Z',
      shareUrl,
    }),
  })
  vi.stubGlobal('fetch', fetchMock)

  render(
    <MemoryRouter initialEntries={[`/reports/${reportId}`]}>
      <Routes>
        <Route path="/reports/:publicId" element={<SavedReportPage />} />
      </Routes>
    </MemoryRouter>,
  )

  expect(await screen.findByRole('heading', { name: 'Share this report' })).toBeInTheDocument()
  expect(fetchMock).toHaveBeenCalledWith(
    `/api/reports/${reportId}`,
    expect.objectContaining({ headers: { 'Content-Type': 'application/json' } }),
  )
})
