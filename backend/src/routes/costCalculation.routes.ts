import { Router } from 'express'
import { calculateCostsHandler } from '../controllers/costCalculation.controller.js'

export const costCalculationRouter = Router()
costCalculationRouter.post('/', calculateCostsHandler)
