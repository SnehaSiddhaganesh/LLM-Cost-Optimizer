import { Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { HomePage } from '@/pages/HomePage'
import { LandingPage } from '@/pages/LandingPage'

export default function App() {
  return (
    <Routes>
      <Route index element={<LandingPage />} />
      <Route element={<AppLayout />}>
        <Route path="status" element={<HomePage />} />
      </Route>
    </Routes>
  )
}
