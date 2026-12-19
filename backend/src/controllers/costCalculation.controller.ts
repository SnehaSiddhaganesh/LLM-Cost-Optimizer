import type { RequestHandler } from 'express'
import { z } from 'zod'
import { AppError } from '../utils/AppError.js'
import { calculateWorkloadCost } from '../services/costCalculation.service.js'
import { workloadCalculationSchema } from '../types/costCalculation.js'

const batchSchema = z.object({
  workloads: z.array(workloadCalculationSchema).min(1).max(100),
})

export const calculateCostsHandler: RequestHandler = (req, res, next) => {
  const parsed = batchSchema.safeParse(req.body)
  if (!parsed.success) {
    next(new AppError('Invalid workload calculation data.', 400))
    return
  }

  res.json({
    pricingVersion: '2026-12-18',
    results: parsed.data.workloads.map((workload) => calculateWorkloadCost(workload)),
  })
}
