import { env } from '../config/env.js'

const RESEND_API_URL = 'https://api.resend.com/emails'

export async function sendReportEmail(to: string, reportUrl: string): Promise<boolean> {
  if (!env.RESEND_API_KEY || !env.RESEND_FROM_EMAIL) {
    console.error('Report email is not configured. Set RESEND_API_KEY and RESEND_FROM_EMAIL.')
    return false
  }

  try {
    const response = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.RESEND_FROM_EMAIL,
        to: [to],
        subject: 'Your LLM cost report',
        html: `<p>Your LLM cost report is ready.</p><p><a href="${reportUrl}">View your saved report</a></p>`,
        text: `Your LLM cost report is ready: ${reportUrl}`,
      }),
      signal: AbortSignal.timeout(10_000),
    })

    if (!response.ok) {
      console.error(`Resend failed to deliver a report email (HTTP ${response.status}).`)
      return false
    }
    return true
  } catch (error) {
    console.error(
      JSON.stringify({
        level: 'error',
        event: 'report_email_request_failed',
        errorType: error instanceof Error ? error.name : 'UnknownError',
      }),
    )
    return false
  }
}
