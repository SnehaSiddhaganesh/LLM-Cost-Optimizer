import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { env } from '../src/config/env.js'
import { sendReportEmail } from '../src/services/reportEmail.service.js'

const originalApiKey = env.RESEND_API_KEY
const originalFromEmail = env.RESEND_FROM_EMAIL

describe('report email service', () => {
  beforeEach(() => {
    env.RESEND_API_KEY = 'test-resend-key'
    env.RESEND_FROM_EMAIL = 'Reports <reports@example.com>'
  })

  afterEach(() => {
    env.RESEND_API_KEY = originalApiKey
    env.RESEND_FROM_EMAIL = originalFromEmail
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('does not log provider error details when delivery fails', async () => {
    const logError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('sensitive provider response')))

    await expect(
      sendReportEmail('customer@example.com', 'https://api.example.com/report'),
    ).resolves.toBe(false)

    expect(logError).toHaveBeenCalledWith(
      JSON.stringify({
        level: 'error',
        event: 'report_email_request_failed',
        errorType: 'Error',
      }),
    )
    expect(logError.mock.calls.flat().join(' ')).not.toContain('sensitive provider response')
  })
})
