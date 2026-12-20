import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { ApiError } from '@/services/apiClient'
import * as workloadExtractionService from '@/services/workloadExtractionService'
import { WorkloadForm } from './WorkloadForm'

afterEach(() => vi.restoreAllMocks())

it('falls back to the manual workload form when AI output is invalid', async () => {
  vi.spyOn(workloadExtractionService, 'extractWorkload').mockRejectedValue(
    new ApiError('Gemini returned an invalid workload structure.', 502),
  )

  render(
    <MemoryRouter>
      <WorkloadForm />
    </MemoryRouter>,
  )

  fireEvent.change(screen.getByLabelText('Workload description'), {
    target: { value: 'Customer support chat workload with regular usage' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Extract workload' }))

  expect(await screen.findByText(/You can continue with the manual form/i)).toBeInTheDocument()
  expect(screen.getByLabelText('Monthly requests')).toBeInTheDocument()
})
