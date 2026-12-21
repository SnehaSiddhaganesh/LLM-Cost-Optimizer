/** Resolve the public backend origin, allowing the Vite proxy only outside production. */
export function resolveApiUrl(value: string | undefined, isProduction: boolean): string {
  const apiUrl = value?.trim() ?? ''
  if (!isProduction) return apiUrl

  let url: URL
  try {
    url = new URL(apiUrl)
  } catch {
    throw new Error('VITE_API_URL must be set to the HTTPS backend origin in production.')
  }
  if (url.protocol !== 'https:' || url.origin !== apiUrl) {
    throw new Error('VITE_API_URL must be an HTTPS origin without a path or trailing slash.')
  }
  return apiUrl
}

export const env = {
  apiUrl: resolveApiUrl(import.meta.env.VITE_API_URL, import.meta.env.PROD),
} as const
