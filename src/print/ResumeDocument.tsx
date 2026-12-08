import portraitUrl from '../assets/images/brand/portrait-black.webp'
import { BrandAsterisk } from '../components/BrandAsterisk/BrandAsterisk'
import type { ResumeData } from '../data/resume'
import './resumeDocument.css'

interface ResumeDocumentProps {
  resume: ResumeData
}

const splitName = (fullName: string) => {
  const parts = fullName.trim().split(/\s+/)
  return { given: parts.slice(0, -1).join(' '), family: parts[parts.length - 1] ?? '' }
}

const shortUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

export function ResumeDocument({ resume }: ResumeDocumentProps) {
  const { given, family } = splitName(resume.fullName)
  const { email, phone, location } = resume.contact
  const titles = resume.title.split(/,\s*|\s*&\s*/).filter(Boolean)

  return (
    <article className="sheet">
      <div className="rail" aria-hidden="true">
        <span className="rail-label">Resume</span>
      </div>

      <div className="photo">
        <img src={portraitUrl} alt={`Portrait of ${resume.fullName}`} />
      </div>

      <header className="identity">
        <h1 className="name">
          <span className="name-given">{given}</span>
          <span className="name-family">{family}</span>
        </h1>
      </header>

      <div className="strip">
        <p className="strip-text">{titles.slice(0, 2).join(' · ')}</p>
      </div>

      <ul className="contact">
        {email && (
          <li>
            <b>e:</b> <a href={`mailto:${email}`}>{email}</a>
          </li>
        )}
        {phone && (
          <li>
            <b>p:</b> <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a>
          </li>
        )}
        {location && <li>{location}</li>}
      </ul>

      <p className="objective">{resume.objective}</p>

      <div className="columns">
        <aside className="side">
          <section>
            <h2 className="heading">Skills</h2>
            <h3 className="subheading">Professional</h3>
            <ul className="bullets">
              {resume.skills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="heading">Tools</h2>
            <ul className="bullets bullets-two">
              {resume.tools.map((tool) => (
                <li key={tool.name}>{tool.name.replace(/^Adobe /, '')}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="heading">Education</h2>
            <ol className="timeline">
              {resume.education.map((entry) => (
                <li key={entry.title}>
                  <p className="period">{entry.period}</p>
                  <p className="entry-title">{entry.title}</p>
                  <p className="entry-meta">{entry.organization}</p>
                </li>
              ))}
            </ol>
          </section>
        </aside>

        <main className="main">
          <section>
            <h2 className="heading">Experience</h2>
            {resume.experience.map((entry) => (
              <div key={entry.title + entry.period} className="job">
                <p className="period">{entry.period}</p>
                <p className="entry-title">
                  {entry.title} — {entry.organization}
                </p>
                {entry.description && <p className="entry-text">{entry.description}</p>}
              </div>
            ))}
          </section>

          <section>
            <h2 className="heading">Certifications</h2>
            {resume.certifications.map((certificate) => (
              <div key={certificate.title} className="job">
                <p className="entry-title">{certificate.title}</p>
                <p className="entry-meta">
                  {certificate.issuer}
                  {certificate.date ? ` · ${certificate.date}` : ''}
                </p>
              </div>
            ))}
          </section>

          {resume.socials.length > 0 && (
            <section>
              <h2 className="heading">Profiles</h2>
              <ul className="links">
                {resume.socials.map((social) => (
                  <li key={social.url}>
                    <span className="link-label">{social.platform}</span>
                    <a href={social.url}>{shortUrl(social.url)}</a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </main>
      </div>

      <BrandAsterisk className="mark" />
    </article>
  )
}
