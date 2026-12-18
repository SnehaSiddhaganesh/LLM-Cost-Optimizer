import { Benefits } from '@/features/landing/Benefits'
import { Faq } from '@/features/landing/Faq'
import { Features } from '@/features/landing/Features'
import { Footer } from '@/features/landing/Footer'
import { Hero } from '@/features/landing/Hero'
import { HowItWorks } from '@/features/landing/HowItWorks'
import { Navbar } from '@/features/landing/Navbar'

export function LandingPage() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Hero />
        <Features />
        <HowItWorks />
        <Benefits />
        <Faq />
      </main>
      <Footer />
    </>
  )
}
