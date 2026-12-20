/** Typed, centralised access to Vite environment variables. */
export const env = {
  apiUrl: import.meta.env.VITE_API_URL ?? '',
} as const
