import { Router } from 'express'
import { healthRouter } from './health.routes.js'
import { workloadExtractionRouter } from './workloadExtraction.routes.js'
import { costCalculationRouter } from './costCalculation.routes.js'
import { reportsRouter } from './reports.routes.js'

export const apiRouter = Router()
apiRouter.use('/health', healthRouter)
apiRouter.use('/workloads/extract', workloadExtractionRouter)
apiRouter.use('/workloads/calculate', costCalculationRouter)
apiRouter.use('/reports', reportsRouter)
