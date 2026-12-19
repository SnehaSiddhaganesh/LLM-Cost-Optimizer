import { Router } from 'express'
import { extractWorkloadHandler } from '../controllers/workloadExtraction.controller.js'
import { aiRateLimit } from '../middleware/aiRateLimit.js'

export const workloadExtractionRouter = Router()
workloadExtractionRouter.post('/', aiRateLimit, extractWorkloadHandler)
