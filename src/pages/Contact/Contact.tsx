import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useAsyncData } from '../../hooks/useAsyncData'
import { fetchContactDetails } from '../../services/profile'
import { fetchServicesContent } from '../../services/services'
import styles from './Contact.module.css'
import { ContactBackdrop } from './ContactBackdrop/ContactBackdrop'
import { ContactCard } from './ContactCard/ContactCard'
import { ContactFaq } from './ContactFaq/ContactFaq'
import { ContactForm } from './ContactForm/ContactForm'
import { ContactHero } from './ContactHero/ContactHero'

gsap.registerPlugin(ScrollTrigger)

/**
 * Contact page (`/contact`; layout and motion reference:
 * laboiteaslides.fr/contact), with Reem's content from Supabase:
 * 1. Hero — GET IN TOUCH, LET'S CREATE SOMETHING TOGETHER. and a line of text.
 * 2. The form (stored in `public.contact_messages`) and, beside it, a card
 *    with Reem's details and profiles, which stays in view (sticky).
 * 3. FAQ — answers drawn from the services and the workflow.
 * The footer follows from the layout. There's no closing call to action:
 * it would only lead back to this page.
 *
 * Behind everything, a slowly drifting dark silk (ContactBackdrop).
 *
 * Scroll wipe (from the reference): the form, the card and the FAQ list are
 * uncovered from the top down as they come up the screen, through a mask
 * with a soft 200px edge that follows the scroll (and reverses). A field
 * being used is never masked, and the mask is dropped once an element is
 * fully uncovered. With reduced motion nothing is masked.
 */
export function ContactPage() {
  const pageRef = useRef<HTMLElement>(null)
  const servicesResult = useAsyncData(fetchServicesContent, 'services-content')
  const detailsResult = useAsyncData(fetchContactDetails, 'contact-details')

  const serviceTitles = useMemo(
    () => servicesResult.data?.services.map((service) => service.title) ?? [],
    [servicesResult.data],
  )
  // The form waits for the services (null), and offers "Something else" alone if they can't be loaded.
  const formServices = servicesResult.status === 'loading' ? null : serviceTitles

  useLayoutEffect(() => {
    const page = pageRef.current
    if (!page) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('[data-wipe]', page).forEach((element) => {
        gsap.fromTo(
          element,
          { '--wipe': '100%' },
          {
            '--wipe': '0%',
            ease: 'none',
            scrollTrigger: {
              trigger: element,
              start: 'top bottom',
              end: 'bottom bottom',
              scrub: true,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                element.toggleAttribute('data-wiping', self.progress < 0.999)
              },
              onRefresh: (self) => {
                element.toggleAttribute('data-wiping', self.progress < 0.999)
              },
            },
          },
        )
      })
      return () => {
        page.querySelectorAll('[data-wiping]').forEach((element) => element.removeAttribute('data-wiping'))
      }
    })
    return () => mm.revert()
  }, [])

  // Loaded content changes the page's length: re-measure every scroll trigger.
  const contentKey = `${servicesResult.status}|${detailsResult.status}`
  useEffect(() => {
    ScrollTrigger.refresh()
  }, [contentKey])

  return (
    <main ref={pageRef} className={styles.page}>
      <title>Contact — Reem Samy</title>
      <ContactBackdrop />
      <div className={styles.content}>
        <ContactHero />
        <section className={`container ${styles.grid}`} aria-label="Contact form">
          <div className={styles.formColumn} data-wipe>
            <ContactForm services={formServices} />
          </div>
          <div className={styles.aside} data-wipe>
            <ContactCard
              details={detailsResult.status === 'ready' ? detailsResult.data : null}
              loading={detailsResult.status === 'loading'}
            />
          </div>
        </section>
        <ContactFaq services={serviceTitles} />
      </div>
    </main>
  )
}
