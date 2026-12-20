import { Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { HomePage } from '@/pages/HomePage'
import { LandingPage } from '@/pages/LandingPage'
import { WorkloadsPage } from '@/pages/WorkloadsPage'
import { ResultsPage } from '@/pages/ResultsPage'
import { SavedReportPage } from '@/pages/SavedReportPage'

export default function App() {
  return (
    <Routes>
      <Route index element={<LandingPage />} />
      <Route path="workloads" element={<WorkloadsPage />} />
      <Route path="results" element={<ResultsPage />} />
      <Route path="reports/:publicId" element={<SavedReportPage />} />
      <Route element={<AppLayout />}>
        <Route path="status" element={<HomePage />} />
      </Route>
    </Routes>
  )
}
