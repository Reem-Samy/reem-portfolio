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

export function ContactPage() {
  const pageRef = useRef<HTMLElement>(null)
  const servicesResult = useAsyncData(fetchServicesContent, 'services-content')
  const detailsResult = useAsyncData(fetchContactDetails, 'contact-details')

  const serviceTitles = useMemo(
    () => servicesResult.data?.services.map((service) => service.title) ?? [],
    [servicesResult.data],
  )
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
