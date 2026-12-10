import type { Metadata } from 'next'
import { DetailNav } from '@/components/recipe-detail/detail-nav'
import { SiteFooter } from '@/components/site-footer'
import { SITE_NAME, SITE_URL } from '@/lib/schema'

const url = `${SITE_URL}/terms`

export const metadata: Metadata = {
  title: 'Terms of use',
  description: 'Terms of use for The Maghreb Culinary Codex.',
  alternates: { canonical: url },
  openGraph: {
    title: 'Terms of use',
    description: 'Terms of use for The Maghreb Culinary Codex.',
    type: 'website',
    url,
    siteName: SITE_NAME,
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Terms of use',
    description: 'Terms of use for The Maghreb Culinary Codex.',
  },
}

export default function TermsPage() {
  return (
    <>
      <DetailNav />
      <main id="main-content" className="relative min-h-screen">
        <article className="mx-auto max-w-3xl px-5 pb-24 pt-36 md:px-8">
          <p className="text-xs uppercase tracking-[0.4em] text-primary">Updated December 10, 2026</p>
          <h1 className="mt-3 font-serif text-4xl tracking-tight text-balance sm:text-5xl">
            Terms of use
          </h1>

          <div className="mt-8 space-y-8 text-sm leading-relaxed text-foreground/90">
            <section>
              <h2 className="font-serif text-2xl tracking-tight">Who operates this site</h2>
              <p className="mt-3">
                The Maghreb Culinary Codex is operated by Oak and Main Developers LLC, a
                California limited liability company. By using this site you agree to these terms.
                If you do not agree, please do not use the site.
              </p>
              <address className="mt-3 not-italic text-muted-foreground">
                Oak and Main Developers LLC<br />
                1223 Cleveland Ave, Suite 200<br />
                San Diego, CA 92103<br />
                United States
              </address>
            </section>

            <section>
              <h2 className="font-serif text-2xl tracking-tight">Using the site</h2>
              <p className="mt-3">
                This is a public, read-only recipe archive. It has no accounts, comments, contact
                form, or email subscription. You may read the site and use the recipes for personal,
                non-commercial cooking. Please do not misuse the site: do not try to disrupt or
                overload it, gain unauthorized access to it, or use it for anything unlawful.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl tracking-tight">Recipes are for information only</h2>
              <p className="mt-3">
                Recipes, cooking notes, and food-safety references are provided for general
                information. They are not professional, medical, nutritional, or dietary advice.
                Check ingredient labels for allergens, follow current food-safety guidance from
                your local authorities, and use your own judgment when handling, cooking, and
                storing food. Results depend on your ingredients, equipment, and technique.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl tracking-tight">Affiliate and external links</h2>
              <p className="mt-3">
                Some recipe pages show optional product links, and some book references link to
                Amazon. These may be affiliate links, and Oak and Main Developers LLC may earn a
                commission on qualifying purchases at no additional cost to you. See the{' '}
                <a href="/affiliate-disclosure" className="underline underline-offset-2 hover:text-primary">
                  affiliate disclosure
                </a>{' '}
                for details. External sites are run by others under their own terms and privacy
                policies, and we are not responsible for their content, products, or prices.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl tracking-tight">Content and intellectual property</h2>
              <p className="mt-3">
                The site&apos;s text, design, photographs, and compilation are owned by Oak and Main
                Developers LLC or used with permission. You may share links to pages and quote
                brief excerpts with attribution. Please do not republish substantial portions of
                the site without written permission. Cited books and sources remain the property
                of their respective authors and publishers.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl tracking-tight">No warranty</h2>
              <p className="mt-3">
                The site is provided &ldquo;as is&rdquo; and &ldquo;as available.&rdquo; To the
                extent permitted by law, we make no warranties of any kind, express or implied,
                including that the content is accurate, complete, or current, or that the site will
                be uninterrupted or error-free.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl tracking-tight">Limitation of liability</h2>
              <p className="mt-3">
                To the extent permitted by law, Oak and Main Developers LLC is not liable for any
                indirect, incidental, special, or consequential damages, or for any loss arising
                from your use of the site or reliance on its content.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl tracking-tight">Governing law</h2>
              <p className="mt-3">
                These terms are governed by the laws of the State of California, USA, without
                regard to its conflict-of-law rules.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl tracking-tight">Changes to these terms</h2>
              <p className="mt-3">
                We may update these terms from time to time. The date above shows when they were
                last revised. Continued use of the site after a change means you accept the
                updated terms.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl tracking-tight">Contact</h2>
              <p className="mt-3">
                Questions about these terms can be sent to{' '}
                <a href="mailto:admin@oakandmain.dev" className="underline underline-offset-2 hover:text-primary">
                  admin@oakandmain.dev
                </a>{' '}
                or mailed to the address above. Our{' '}
                <a href="/privacy" className="underline underline-offset-2 hover:text-primary">
                  privacy notice
                </a>{' '}
                explains how the site handles information.
              </p>
            </section>
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  )
}
