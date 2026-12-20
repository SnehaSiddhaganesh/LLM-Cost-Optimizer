import { randomUUID } from 'node:crypto'
import { env } from '../config/env.js'
import { getSupabase } from '../lib/supabase.js'
import { PRICING_VERSION } from '../pricing/pricingConfig.js'
import { calculateWorkloadCosts } from './costCalculation.service.js'
import type { WorkloadCalculationInput } from '../types/costCalculation.js'

export interface ReportSnapshot {
  workloads: WorkloadCalculationInput[]
  calculation: {
    pricingVersion: string
    results: ReturnType<typeof calculateWorkloadCosts>
    reportId: string
    shareUrl: string
  }
}

export function getReportShareUrl(reportId: string): string {
  return `${env.API_PUBLIC_URL.replace(/\/$/, '')}/api/reports/${reportId}/share`
}

export function getReportPageUrl(reportId: string): string {
  return `${env.FRONTEND_URL.replace(/\/$/, '')}/reports/${reportId}`
}

export async function createPublicReport(
  workloads: WorkloadCalculationInput[],
): Promise<{ report: ReportSnapshot; shareUrl: string }> {
  const reportId = randomUUID()
  const shareUrl = getReportShareUrl(reportId)
  const publicWorkloads = workloads.map((workload, index) => ({
    ...workload,
    id: `workload-${index + 1}`,
  }))
  const report: ReportSnapshot = {
    workloads: publicWorkloads,
    calculation: {
      pricingVersion: PRICING_VERSION,
      results: calculateWorkloadCosts(publicWorkloads),
      reportId,
      shareUrl,
    },
  }

  const { error } = await getSupabase().rpc('create_public_report', {
    p_public_id: reportId,
    p_report: report,
  })
  if (error) throw error
  return { report, shareUrl }
}

export async function attachLeadToReport(input: {
  publicId: string
  email: string
  companyName?: string
  jobRole?: string
  spendingBand?: string
}): Promise<void> {
  const { error } = await getSupabase().rpc('save_lead_report', {
    p_email: input.email.toLowerCase(),
    p_company_name: input.companyName ?? null,
    p_job_role: input.jobRole ?? null,
    p_spending_band: input.spendingBand ?? null,
    p_public_id: input.publicId,
  })
  if (error) throw error
}

export async function getPublicReport(publicId: string) {
  const { data, error } = await getSupabase()
    .from('saved_reports')
    .select('report, created_at')
    .eq('public_id', publicId)
    .maybeSingle()
  if (error) throw error
  return data
}
