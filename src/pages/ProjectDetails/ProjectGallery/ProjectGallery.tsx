import { useState } from 'react'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import type { ProjectMedia } from '../../../services/projectDetails'
import { GalleryPlates } from '../GalleryPlates/GalleryPlates'
import { GalleryRenders } from '../GalleryRenders/GalleryRenders'
import { GalleryTrack } from '../GalleryTrack/GalleryTrack'
import type { Presentation } from '../presentation'
import { ProjectLightbox } from '../ProjectLightbox/ProjectLightbox'
import { padIndex } from '../projectFormat'
import styles from './ProjectGallery.module.css'

export interface GalleryItem {
  media: ProjectMedia
  label: string
}

export interface GalleryLayoutProps {
  items: GalleryItem[]
  onOpen: (index: number) => void
}

interface ProjectGalleryProps {
  media: ProjectMedia[]
  presentation: Presentation
  title: string
}

export function ProjectGallery({ media, presentation, title }: ProjectGalleryProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const items = media.map((item, index) => ({ media: item, label: `${presentation.itemLabel} ${padIndex(index + 1)}` }))
  const Layout = { interface: GalleryTrack, identity: GalleryPlates, render: GalleryRenders }[presentation.kind]
  const [lead, accent] = presentation.galleryTitle

  return (
    <section className={styles.gallery} data-kind={presentation.kind} aria-labelledby="project-gallery">
      <header className={`container ${styles.header}`}>
        <div className={styles.heading}>
          <div data-reveal="fade">
            <SectionLabel className={styles.label}>{presentation.galleryLabel}</SectionLabel>
          </div>
          <h2 id="project-gallery" className={styles.title}>
            <span className={styles.mask}>
              <span className={styles.line} data-reveal="line">
                {lead}
              </span>
            </span>{' '}
            <span className={styles.mask}>
              <span className={`${styles.line} ${styles.accent}`} data-reveal="line">
                {accent}
              </span>
            </span>
          </h2>
        </div>
        <p className={styles.count} data-reveal="fade">
          {padIndex(items.length)} {items.length === 1 ? 'visual' : 'visuals'} · {title}
        </p>
      </header>

      <Layout items={items} onOpen={setOpenIndex} />

      <ProjectLightbox
        items={items}
        index={openIndex}
        onIndexChange={setOpenIndex}
        onClose={() => setOpenIndex(null)}
      />
    </section>
  )
}
