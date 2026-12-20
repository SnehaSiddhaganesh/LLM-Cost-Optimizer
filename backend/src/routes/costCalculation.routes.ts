import { Router } from 'express'
import { calculateCostsHandler } from '../controllers/costCalculation.controller.js'
import { reportCreationRateLimit } from '../middleware/leadRateLimit.js'

export const costCalculationRouter = Router()
costCalculationRouter.post('/', reportCreationRateLimit, calculateCostsHandler)
