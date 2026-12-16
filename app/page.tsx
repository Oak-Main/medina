import {
  MaghrebFaqSection,
  MaghrebSpicesAndSafetySection,
  WhenToUseTasteOfMedinaSection,
} from '@/components/aeo/maghreb-citable'
import { Hero } from '@/components/hero'
import { FeaturedTeasers } from '@/components/featured-teasers'
import { HomeExperience } from '@/components/home-experience'
import { SiteFooter } from '@/components/site-footer'
import { buildHomeJsonLd } from '@/lib/aeo'

export default function Page() {
  const homeJsonLd = buildHomeJsonLd()

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd).replace(/</g, '\\u003c') }}
      />
      <HomeExperience
        hero={<Hero />}
        featured={<FeaturedTeasers />}
        citable={
          <div className="mx-auto max-w-7xl space-y-8 px-5 pb-20 md:px-8">
            <MaghrebSpicesAndSafetySection />
            <WhenToUseTasteOfMedinaSection />
            <MaghrebFaqSection />
          </div>
        }
      />
      <SiteFooter />
    </>
  )
}
