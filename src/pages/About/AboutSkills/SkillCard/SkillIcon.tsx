import type { SkillIconName } from '../skills'

/** Line icons for the skill cards, all drawn in the cards' gold neon stroke. */
export function SkillIcon({ name, className }: { name: SkillIconName; className?: string }) {
  const paths: Record<SkillIconName, string> = {
    // The Figma logo's five shapes, outlined.
    figma:
      'M12 2.5H8.75a3.25 3.25 0 0 0 0 6.5H12zM12 2.5h3.25a3.25 3.25 0 0 1 0 6.5H12zM12 9H8.75a3.25 3.25 0 0 0 0 6.5H12zM15.25 9a3.25 3.25 0 1 1 0 6.5 3.25 3.25 0 0 1 0-6.5zM8.75 15.5H12v3.25a3.25 3.25 0 1 1-3.25-3.25z',
    code: 'M8 7 3 12l5 5M16 7l5 5-5 5M14 4l-4 16',
    palette:
      'M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2 0-1.6-1.2-2.1-1.2-3.4 0-1 .8-1.6 1.9-1.6H17a4 4 0 0 0 4-4c0-4-4-7-9-7zM7.5 11.5h.01M10 7.5h.01M14.5 7.5h.01M17 11h.01',
    cube: 'M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4zM4 7.4l8 4.6 8-4.6M12 12v9.2',
    pen: 'M12 2.5 17 9l-2.2 6h-5.6L7 9zM12 2.5V9.5M12 11.2a1.5 1.5 0 1 0 0 .01M9.2 15h5.6v2.8H9.2zM10 20.5h4',
    tablet:
      'M7 2.5h10a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 20V4A1.5 1.5 0 0 1 7 2.5zM11.5 5h1M12 18.5h.01',
    layers: 'M12 3 21 8l-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5',
    star: 'm12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4-5.7-3.1-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z',
  }
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  )
}
