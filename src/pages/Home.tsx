import { useEffect } from 'react'
import Hero from '../components/Hero'
import ImpactBar from '../components/ImpactBar'
import ProgramCards from '../components/ProgramCards'
import TestimonialCarousel from '../components/TestimonialCarousel'
import LatestNews from '../components/news/LatestNews'
import CTASection from '../components/CTASection'
import { useSite } from '../site/useSite'

export default function Home() {
  const { home } = useSite()
  useEffect(() => {
    document.title = home.title
  }, [home.title])

  return (
    <>
      <Hero />
      <ImpactBar />
      <ProgramCards />
      <TestimonialCarousel />
      <LatestNews />
      <CTASection />
    </>
  )
}
