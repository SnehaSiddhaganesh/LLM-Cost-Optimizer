import { GoogleGenAI } from '@google/genai'
import { env } from '../config/env.js'

let client: GoogleGenAI | null = null

/** Lazily creates the Gemini client so the server can boot without a key. */
export function getGemini(): GoogleGenAI {
  if (!env.GEMINI_API_KEY) {
    throw new Error('Gemini is not configured. Set GEMINI_API_KEY.')
  }
  client ??= new GoogleGenAI({ apiKey: env.GEMINI_API_KEY })
  return client
}
