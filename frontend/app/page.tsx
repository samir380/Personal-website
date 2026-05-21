import { Navbar } from '@/components/shared/navbar'
import { Footer } from '@/components/shared/footer'
import { HeroSection } from '@/components/sections/hero'
import { StatsSection } from '@/components/sections/stats'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />
      <main>
        <HeroSection />
        <StatsSection />
      </main>
      <Footer />
    </div>
  )
}