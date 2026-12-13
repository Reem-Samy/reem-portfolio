import { Link } from 'react-router'
import { ROUTES } from '../../../config/navigation'
import type { ShowroomStation } from '../../../data/gallery/showroom'
import styles from './GalleryFallback.module.css'

interface GalleryFallbackProps {
  stations: ShowroomStation[]
}

const pad = (value: number) => String(value).padStart(2, '0')

export function GalleryFallback({ stations }: GalleryFallbackProps) {
  return (
    <div className={styles.fallback}>
      <header className={`container ${styles.head}`}>
        <p className={styles.eyebrow}>Private showroom</p>
        <h1 className={styles.heading}>Digital Art Gallery</h1>
      </header>
      <ol className={styles.wall} aria-label="Projects">
        {stations.map((station, index) => {
          const images = station.screens.length > 0 ? station.screens.slice(0, 4).map((screen) => ({ label: screen.label, image: screen.image })) : station.thumb ? [{ label: station.title, image: station.thumb }] : []
          return (
            <li key={station.slug} className={styles.stop}>
              {images.length > 0 && (
                <div className={styles.frames}>
                  {images.map(({ label, image }) => (
                    <figure key={`${label}-${image.src}`} className={styles.frame}>
                      <img
                        src={image.src}
                        srcSet={image.srcSet}
                        sizes="(max-width: 767px) 80vw, 40vw"
                        width={image.width}
                        height={image.height}
                        alt={`${station.title}, ${label}`}
                        loading="lazy"
                        decoding="async"
                      />
                      <figcaption>{label}</figcaption>
                    </figure>
                  ))}
                </div>
              )}
              <div className={styles.info}>
                <p className={styles.number}>
                  {pad(index + 1)} <span>/ {pad(stations.length)}</span>
                </p>
                <h2 className={styles.title}>{station.title}</h2>
                <p className={styles.meta}>
                  {station.category} · {station.deviceName}
                </p>
                <p className={styles.description}>{station.description}</p>
                <Link to={ROUTES.project(station.slug)} className={styles.link}>
                  View project details
                </Link>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
