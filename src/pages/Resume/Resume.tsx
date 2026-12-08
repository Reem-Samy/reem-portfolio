import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { ContactCta } from '../../components/ContactCta/ContactCta'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useScrollReveal } from '../../hooks/useScrollReveal'
import { buildResume, fetchResumeRemote } from '../../services/resume'
import { ResumeEntries, type EntryRow } from './ResumeEntries/ResumeEntries'
import { ResumeHero } from './ResumeHero/ResumeHero'
import { ResumeIntro } from './ResumeIntro/ResumeIntro'
import { ResumeMarquee } from './ResumeMarquee/ResumeMarquee'
import styles from './Resume.module.css'
import { ResumeSideStar } from './ResumeSideStar/ResumeSideStar'
import { ResumeSkills } from './ResumeSkills/ResumeSkills'
import { ResumeStats } from './ResumeStats/ResumeStats'
import { BrandLogo } from './ResumeTools/BrandLogo'
import { ResumeTools } from './ResumeTools/ResumeTools'

gsap.registerPlugin(ScrollTrigger)

const number = (index: number) => String(index + 1).padStart(2, '0')

export function ResumePage() {
  const pageRef = useRef<HTMLElement>(null)
  const remote = useAsyncData(fetchResumeRemote, 'resume-remote')
  const resume = useMemo(() => buildResume(remote.status === 'ready' ? remote.data : null), [remote.status, remote.data])

  const contentKey = `${remote.status}|${resume.tools.length}`
  useScrollReveal(pageRef, contentKey)

  useEffect(() => {
    ScrollTrigger.refresh()
  }, [contentKey])

  useLayoutEffect(() => {
    const page = pageRef.current
    if (!page) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('[data-spin]', page).forEach((star) => {
        gsap.fromTo(
          star,
          { rotate: -90 },
          { rotate: 180, ease: 'none', scrollTrigger: { trigger: star, start: 'top bottom', end: 'bottom top', scrub: true } },
        )
      })

      gsap.utils.toArray<HTMLElement>('[data-entry]', page).forEach((row) => {
        const marker = row.querySelector('[data-entry-marker]')
        gsap
          .timeline({
            scrollTrigger: { trigger: row, start: 'top 88%', toggleActions: 'play none none reverse' },
          })
          .fromTo(
            row,
            { clipPath: 'inset(0% 100% 0% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut' },
          )
          .fromTo(
            marker,
            { scale: 0, rotate: -90 },
            { scale: 1, rotate: 0, duration: 0.8, ease: 'back.out(1.8)', clearProps: 'rotate' },
            0.35,
          )
          .fromTo(
            row.children[1],
            { autoAlpha: 0, x: -16 },
            { autoAlpha: 1, x: 0, duration: 0.7, ease: 'power3.out', clearProps: 'transform' },
            0.45,
          )
      })
    })
    return () => mm.revert()
  }, [contentKey])

  const experience: EntryRow[] = resume.experience.map((entry, index) => ({
    key: `${entry.title}-${entry.period}`,
    marker: number(index),
    title: entry.title,
    meta: entry.organization,
    description: entry.description,
    aside: entry.period,
  }))
  const education: EntryRow[] = resume.education.map((entry, index) => ({
    key: `${entry.title}-${entry.period}`,
    marker: number(index),
    title: entry.organization,
    meta: entry.title,
    description: entry.description,
    aside: entry.period,
  }))
  const certifications: EntryRow[] = resume.certifications.map((certificate) => ({
    key: certificate.title + certificate.issuer,
    marker: <BrandLogo brand={certificate.logo} />,
    title: certificate.title,
    meta: certificate.issuer,
    aside: certificate.date,
    action: certificate.url ? { label: 'View certificate', href: certificate.url } : null,
  }))

  return (
    <main ref={pageRef} className={styles.page}>
      <title>Resume — Reem Samy</title>
      <ResumeHero resume={resume} />
      <ResumeMarquee items={resume.marquee} />
      <div className={styles.body}>
        <ResumeSideStar />
        <ResumeIntro resume={resume} />
        <ResumeStats stats={resume.stats} />
        <ResumeEntries id="resume-experience-title" title="Experience" subtitle="Where I’ve worked" rows={experience} />
        <ResumeEntries id="resume-education-title" title="Education" subtitle="Where I study" rows={education} />
        <ResumeSkills skills={resume.skills} />
        <ResumeTools tools={resume.tools} />
        <ResumeEntries
          id="resume-certifications-title"
          title="Certifications"
          subtitle="Courses & internships"
          rows={certifications}
          markerStyle="logo"
        />
      </div>
      <ContactCta />
    </main>
  )
}
