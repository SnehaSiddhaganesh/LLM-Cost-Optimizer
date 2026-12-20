import { Router } from 'express'
import {
  getReportHandler,
  getReportImageHandler,
  getReportSharePageHandler,
  saveReportHandler,
} from '../controllers/reports.controller.js'
import { leadRateLimit } from '../middleware/leadRateLimit.js'

export const reportsRouter = Router()
reportsRouter.post('/', leadRateLimit, saveReportHandler)
reportsRouter.get('/:publicId/share', getReportSharePageHandler)
reportsRouter.get('/:publicId/og-image.png', getReportImageHandler)
reportsRouter.get('/:publicId', getReportHandler)
