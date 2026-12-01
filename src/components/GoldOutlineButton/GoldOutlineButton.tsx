import type { ReactNode } from 'react'
import { Link } from 'react-router'
import downloadUrl from '../../assets/images/work/download-light.svg'
import arrowUpRightUrl from '../../assets/images/work/arrow-up-right-light.svg'
import styles from './GoldOutlineButton.module.css'

type GoldOutlineButtonProps = {
  children: ReactNode
  className?: string
  /** Show the download icon instead of the up-right arrow (and download `href`). */
  download?: boolean
  /** Tooltip / extra hint. */
  title?: string
} & (
  | { /** In-app route. */ to: string; href?: never }
  | { /** File or external URL. */ href: string; to?: never }
  | { /** No destination yet: rendered as a plain button. */ to?: never; href?: never }
)

/**
 * The design system's gold outline button (for example "MORE ABOUT ME",
 * "EXPLORE MY WORK", "DOWNLOAD RESUME"): 1.5px #FADE85 border with a soft
 * gold glow, light label and an icon — the up-right arrow for links, a
 * download icon for files. Lengths are in `em` of the 20px label, so it
 * scales with its font.
 */
export function GoldOutlineButton(props: GoldOutlineButtonProps) {
  const { children, className, download = false, title } = props
  const shared = {
    className: [styles.button, className].filter(Boolean).join(' '),
    title,
  }
  const content = (
    <>
      <span>{children}</span>
      <img
        className={styles.icon}
        src={download ? downloadUrl : arrowUpRightUrl}
        alt=""
        width={24}
        height={24}
      />
    </>
  )

  if (props.href !== undefined) {
    return (
      <a {...shared} href={props.href} download={download ? '' : undefined}>
        {content}
      </a>
    )
  }
  if (props.to !== undefined) {
    return (
      <Link {...shared} to={props.to}>
        {content}
      </Link>
    )
  }
  return (
    <button {...shared} type="button">
      {content}
    </button>
  )
}
