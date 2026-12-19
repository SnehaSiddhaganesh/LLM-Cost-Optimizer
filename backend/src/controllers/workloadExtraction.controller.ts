import type { RequestHandler } from 'express'
import { env } from '../config/env.js'
import { AppError } from '../utils/AppError.js'
import { extractWorkload } from '../services/workloadExtraction.service.js'
import { extractionRequestSchema } from '../types/workloadExtraction.js'

export const extractWorkloadHandler: RequestHandler = async (req, res, next) => {
  const parsed = extractionRequestSchema.safeParse({
    ...req.body,
    description: typeof req.body?.description === 'string'
      ? req.body.description.slice(0, env.AI_DESCRIPTION_MAX_LENGTH)
      : req.body?.description,
  })
  if (!parsed.success) {
    next(new AppError('Enter a workload description between 10 and 4000 characters.', 400))
    return
  }
  try {
    const result = await extractWorkload(parsed.data.description)
    res.json(result)
  } catch (error) {
    next(error)
  }
}
