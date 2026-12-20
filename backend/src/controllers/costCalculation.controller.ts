import type { RequestHandler } from 'express'
import { z } from 'zod'
import { AppError } from '../utils/AppError.js'
import { createPublicReport } from '../services/reports.service.js'
import { workloadCalculationSchema } from '../types/costCalculation.js'
import { PRICING_VERSION } from '../pricing/pricingConfig.js'

const batchSchema = z.object({
  workloads: z
    .array(workloadCalculationSchema.extend({ id: z.string().trim().min(1).max(100) }))
    .min(1)
    .max(100),
})

export const calculateCostsHandler: RequestHandler = async (req, res, next) => {
  const parsed = batchSchema.safeParse(req.body)
  if (!parsed.success) {
    next(new AppError('Invalid workload calculation data.', 400))
    return
  }

  if (
    new Set(parsed.data.workloads.map((workload) => workload.id)).size !==
    parsed.data.workloads.length
  ) {
    next(new AppError('Workload identifiers must be unique.', 400))
    return
  }

  try {
    const { report } = await createPublicReport(parsed.data.workloads)
    res.status(201).json({
      pricingVersion: PRICING_VERSION,
      results: report.calculation.results,
      reportId: report.calculation.reportId,
      shareUrl: report.calculation.shareUrl,
      workloads: report.workloads,
    })
  } catch (error) {
    next(error)
  }
}
