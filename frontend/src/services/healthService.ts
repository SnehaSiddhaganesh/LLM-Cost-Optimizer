import type { HealthResponse } from '@/types/api'
import { apiRequest } from './apiClient'

export const getHealth = () => apiRequest<HealthResponse>('/api/health')
