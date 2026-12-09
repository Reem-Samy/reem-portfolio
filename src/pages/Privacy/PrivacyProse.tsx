import type { ReactNode } from 'react'
import styles from './PrivacyProse.module.css'

export function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className={styles.link} href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  )
}

export function Mail({ email }: { email: string }) {
  return (
    <a className={styles.link} href={`mailto:${email}?subject=${encodeURIComponent('Privacy request')}`}>
      {email}
    </a>
  )
}

export function Table({ caption, head, rows }: { caption: string; head: string[]; rows: ReactNode[][] }) {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            {head.map((cell) => (
              <th key={cell} scope="col">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {row.map((cell, column) =>
                column === 0 ? (
                  <th key={column} scope="row">
                    {cell}
                  </th>
                ) : (
                  <td key={column} data-label={head[column]}>
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Tag({ tone, children }: { tone: 'required' | 'optional' | 'none'; children: ReactNode }) {
  return (
    <span className={styles.tag} data-tone={tone}>
      {children}
    </span>
  )
}

export function ServiceCard({
  name,
  role,
  receives,
  href,
}: {
  name: string
  role: string
  receives: string
  href?: string
}) {
  return (
    <li className={styles.service}>
      <p className={styles.serviceName}>{name}</p>
      <p className={styles.serviceRole}>{role}</p>
      <p className={styles.serviceData}>
        <span className={styles.serviceKey}>Receives</span>
        {receives}
      </p>
      {href && (
        <p className={styles.serviceLink}>
          <External href={href}>Privacy policy ↗</External>
        </p>
      )}
    </li>
  )
}
