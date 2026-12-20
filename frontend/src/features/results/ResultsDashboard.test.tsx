import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, vi } from 'vitest'
import { ResultsDashboard } from './ResultsDashboard'
import * as costCalculationService from '@/services/costCalculationService'
import type { CostCalculationResponse } from '@/services/costCalculationService'
import type { WorkloadInput } from '@/features/workloads/types'

const workloads: WorkloadInput[] = [
  {
    id: 'support',
    provider: 'openai',
    modelId: 'gpt-6.3-astra',
    taskType: 'chat',
    quality: 'good-enough',
    monthlyRequests: 100_000,
    inputTokens: 1_000,
    outputTokens: 300,
    cachePct: 40,
    batchPct: 20,
  },
]

const calculation: CostCalculationResponse = {
  pricingVersion: '2026-12-19',
  reportId: '123e4567-e89b-42d3-a456-426614174000',
  shareUrl: 'https://api.example.test/api/reports/123e4567-e89b-42d3-a456-426614174000/share',
  results: [
    {
      workloadId: 'support',
      currentMonthlyCost: 2_000,
      recommendedModelMonthlyCost: 500,
      optimizedMonthlyCost: 400,
      monthlySavings: 1_600,
      annualSavings: 19_200,
      leverSavings: {
        modelDowngrade: 1_000,
        promptCaching: 200,
        batchPricing: 100,
        intelligentRouting: 100,
        meterlineCapacity: 200,
      },
      recommendedModel: {
        provider: 'openai',
        modelId: 'gpt-6.2-sol',
        label: 'GPT-6.2 Sol',
        tier: 'mid',
        explanation: 'Good-enough chat uses a mid-tier quality floor.',
      },
      comparisonModels: [
        {
          modelId: 'gpt-6-luna',
          label: 'GPT-6 Luna',
          provider: 'openai',
          monthlyCost: 25,
          inputPerMillion: 0.1,
          outputPerMillion: 0.5,
          tier: 'small',
          meetsQualityFloor: false,
          tradeoff: 'Below the mid tier floor.',
        },
        {
          modelId: 'gpt-6.2-sol',
          label: 'GPT-6.2 Sol',
          provider: 'openai',
          monthlyCost: 500,
          inputPerMillion: 2,
          outputPerMillion: 10,
          tier: 'mid',
          meetsQualityFloor: true,
          tradeoff: 'Meets the mid tier floor.',
        },
        {
          modelId: 'gpt-6.3-astra',
          label: 'GPT-6.3 Astra',
          provider: 'openai',
          monthlyCost: 2_000,
          inputPerMillion: 8,
          outputPerMillion: 40,
          tier: 'flagship',
          meetsQualityFloor: true,
          tradeoff: 'Higher tier than required.',
        },
      ],
      routing: {
        enabled: true,
        recommendedModelSharePct: 80,
        smallestModelSharePct: 20,
        explanation: '80/20 split',
      },
      meterline: {
        enabled: true,
        discountPct: 20,
        explanation: '20% discount',
      },
      warnings: [],
    },
  ],
}

describe('ResultsDashboard', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.restoreAllMocks())

  it('shows headline totals, Meterline opportunity, and model comparison', () => {
    render(
      <MemoryRouter>
        <ResultsDashboard workloads={workloads} calculation={calculation} />
      </MemoryRouter>,
    )

    expect(screen.getByText('Meet Meterline')).toBeInTheDocument()
    expect(screen.getAllByText('$2,000.00').length).toBeGreaterThan(1)
    expect(screen.getByText('$19,200.00')).toBeInTheDocument()
    expect(screen.getAllByText('GPT-6.2 Sol').length).toBeGreaterThan(1)
    expect(screen.getByText('GPT-6 Luna')).toBeInTheDocument()
    expect(screen.getByText(/Model downgrade \$1,000.00/)).toBeInTheDocument()
  })

  it('offers local price watching for an efficient setup without claiming email alerts', () => {
    const efficient: CostCalculationResponse = {
      ...calculation,
      results: [
        {
          ...calculation.results[0],
          monthlySavings: 20,
          annualSavings: 240,
          optimizedMonthlyCost: 1_980,
          leverSavings: {
            modelDowngrade: 0,
            promptCaching: 10,
            batchPricing: 0,
            intelligentRouting: 0,
            meterlineCapacity: 10,
          },
        },
      ],
    }

    render(
      <MemoryRouter>
        <ResultsDashboard workloads={workloads} calculation={efficient} />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Watch for price drops' }))
    expect(screen.getByText(/does not send email or push notifications/)).toBeInTheDocument()
  })

  it('saves the report with lead fields and shows its link after success', async () => {
    const saveReport = vi
      .spyOn(costCalculationService, 'saveReport')
      .mockResolvedValue({ reportUrl: 'https://example.test/reports/a-token', emailSent: true })

    render(
      <MemoryRouter>
        <ResultsDashboard workloads={workloads} calculation={calculation} />
      </MemoryRouter>,
    )

    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: 'person@example.com' } })
    fireEvent.change(screen.getByLabelText(/Company name/), {
      target: { value: 'Example Inc.' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Email me this report' }))

    await waitFor(() => expect(saveReport).toHaveBeenCalled())
    expect(saveReport).toHaveBeenCalledWith(
      expect.objectContaining({
        publicId: calculation.reportId,
        email: 'person@example.com',
        companyName: 'Example Inc.',
      }),
    )
    expect(await screen.findByText(/Report saved\. Check your inbox/)).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'https://example.test/reports/a-token' }),
    ).toHaveAttribute('href', 'https://example.test/reports/a-token')
  })

  it('copies the public link and displays usage volumes in the report', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })

    render(
      <MemoryRouter>
        <ResultsDashboard workloads={workloads} calculation={calculation} />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Copy link' }))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(calculation.shareUrl))
    expect(await screen.findByText('Link copied.')).toBeInTheDocument()
    expect(screen.getByText('Monthly requests')).toBeInTheDocument()
    expect(screen.getByText('100,000')).toBeInTheDocument()
  })
})
