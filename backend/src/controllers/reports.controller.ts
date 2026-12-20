import type { RequestHandler } from 'express'
import { z } from 'zod'
import { env } from '../config/env.js'
import { AppError } from '../utils/AppError.js'
import {
  getReportPageUrl,
  getReportShareUrl,
  getPublicReport,
} from '../services/reports.service.js'
import { sendReportEmail } from '../services/reportEmail.service.js'
import { renderSavingsPng } from '../services/reportImage.service.js'
import { attachLeadToReport } from '../services/reports.service.js'

const optionalText = (max: number) =>
  z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    z.string().trim().max(max).optional(),
  )

const saveReportSchema = z.object({
  publicId: z.string().uuid(),
  email: z.string().trim().email().max(254),
  companyName: optionalText(120),
  jobRole: optionalText(120),
  spendingBand: z.enum(['under-1k', '1k-10k', '10k-50k', '50k-100k', 'over-100k']).optional(),
  website: z.string().max(0).optional(),
})

const publicIdSchema = z.string().uuid()

function getPublicId(value: unknown): string | null {
  const parsed = publicIdSchema.safeParse(value)
  return parsed.success ? parsed.data : null
}

function monthlySavings(report: unknown): number | null {
  if (!report || typeof report !== 'object' || !('calculation' in report)) return null
  const calculation = report.calculation
  if (!calculation || typeof calculation !== 'object' || !('results' in calculation)) return null
  const results = calculation.results
  if (!Array.isArray(results) || results.length === 0) return null

  let total = 0
  for (const result of results) {
    if (
      !result ||
      typeof result !== 'object' ||
      !('monthlySavings' in result) ||
      typeof result.monthlySavings !== 'number' ||
      !Number.isFinite(result.monthlySavings)
    ) {
      return null
    }
    total += result.monthlySavings
  }
  return total
}

const formatSavings = (value: number | null) =>
  value === null
    ? 'Savings unavailable'
    : new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(value)

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }
    return entities[character]!
  })

export const saveReportHandler: RequestHandler = async (req, res, next) => {
  const parsed = saveReportSchema.safeParse(req.body)
  if (!parsed.success) {
    next(new AppError('Enter a valid email address and report details.', 400))
    return
  }

  const { publicId, email, companyName, jobRole, spendingBand } = parsed.data
  try {
    const report = await getPublicReport(publicId)
    if (!report) {
      next(new AppError('Report not found.', 404))
      return
    }

    await attachLeadToReport({ publicId, email, companyName, jobRole, spendingBand })
    const shareUrl = getReportShareUrl(publicId)
    const emailSent = await sendReportEmail(email, shareUrl)
    res.status(200).json({ reportUrl: shareUrl, emailSent })
  } catch (error) {
    next(error)
  }
}

export const getReportHandler: RequestHandler = async (req, res, next) => {
  const publicId = getPublicId(req.params.publicId)
  if (!publicId) {
    next(new AppError('Report not found.', 404))
    return
  }

  try {
    const data = await getPublicReport(publicId)
    if (!data) {
      next(new AppError('Report not found.', 404))
      return
    }
    res.json({
      report: data.report,
      createdAt: data.created_at,
      shareUrl: getReportShareUrl(publicId),
    })
  } catch (error) {
    next(error)
  }
}

export const getReportSharePageHandler: RequestHandler = async (req, res, next) => {
  const publicId = getPublicId(req.params.publicId)
  if (!publicId) {
    next(new AppError('Report not found.', 404))
    return
  }

  try {
    const data = await getPublicReport(publicId)
    if (!data) {
      next(new AppError('Report not found.', 404))
      return
    }

    const savings = formatSavings(monthlySavings(data.report))
    const shareUrl = getReportShareUrl(publicId)
    const reportPageUrl = getReportPageUrl(publicId)
    const imageUrl = `${env.API_PUBLIC_URL.replace(/\/$/, '')}/api/reports/${publicId}/og-image.png`
    const title = 'LLM Cost Optimizer Report'
    const description = `Estimated monthly savings: ${savings}. View this LLM cost analysis.`
    const escapedShareUrl = escapeHtml(shareUrl)
    const escapedImageUrl = escapeHtml(imageUrl)
    const escapedDescription = escapeHtml(description)
    const escapedPageUrl = escapeHtml(reportPageUrl)

    res.set({
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=3600',
    }).send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${escapedDescription}">
  <link rel="canonical" href="${escapedShareUrl}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${escapedDescription}">
  <meta property="og:url" content="${escapedShareUrl}">
  <meta property="og:image" content="${escapedImageUrl}">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Estimated monthly savings: ${escapeHtml(savings)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${escapedDescription}">
  <meta name="twitter:image" content="${escapedImageUrl}">
  <meta http-equiv="refresh" content="0;url=${escapedPageUrl}">
</head>
<body>
  <p><a href="${escapedPageUrl}">Open your LLM Cost Optimizer report</a></p>
</body>
</html>`)
  } catch (error) {
    next(error)
  }
}

export const getReportImageHandler: RequestHandler = async (req, res, next) => {
  const publicId = getPublicId(req.params.publicId)
  if (!publicId) {
    next(new AppError('Report not found.', 404))
    return
  }

  try {
    const data = await getPublicReport(publicId)
    if (!data) {
      next(new AppError('Report not found.', 404))
      return
    }

    res
      .set({
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      })
      .send(renderSavingsPng(monthlySavings(data.report)))
  } catch (error) {
    next(error)
  }
}
