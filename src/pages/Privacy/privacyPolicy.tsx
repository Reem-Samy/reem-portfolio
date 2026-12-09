import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '../../config/navigation'
import { External, Mail, ServiceCard, Table, Tag } from './PrivacyProse'
import styles from './PrivacyProse.module.css'

export const POLICY_DATES = {
  effective: '2026-12-08',
  updated: '2026-12-08',
}

export const OWNER = 'Reem Mohamed Samy'

export interface PolicyContext {
  email: string
  location: string
}

export interface PolicySection {
  id: string
  title: string
  short: string
  plain: string
  body: (context: PolicyContext) => ReactNode
}

export const formatPolicyDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

export const POLICY_SECTIONS: PolicySection[] = [
  {
    id: 'introduction',
    title: 'Introduction',
    short: 'Introduction',
    plain: 'This page explains, honestly and simply, what happens to your information on my portfolio.',
    body: ({ location }) => (
      <>
        <p>
          This website is the personal portfolio of {OWNER}, a UI/UX designer and frontend developer based in{' '}
          {location}. I built it to share my work and to let people reach me about projects and collaborations. In
          this policy, “I”, “me” and “my” mean me, and “you” means anyone who visits the site.
        </p>
        <p>
          This Privacy Policy explains what information the website collects, why, where it is kept, who else is
          involved in running the site, and the choices you have. It covers this portfolio website and the contact
          form on it. It does not cover other websites I link to, such as my social profiles.
        </p>
        <p>
          It takes effect on <time dateTime={POLICY_DATES.effective}>{formatPolicyDate(POLICY_DATES.effective)}</time>{' '}
          and was last updated on <time dateTime={POLICY_DATES.updated}>{formatPolicyDate(POLICY_DATES.updated)}</time>.
        </p>
        <p>
          I care about your privacy the same way I care about good design: collect only what is needed, be clear about
          it, and respect the people on the other side of the screen.
        </p>
      </>
    ),
  },
  {
    id: 'information-i-collect',
    title: 'Information I collect',
    short: 'Information I collect',
    plain: 'Only what you choose to type into the contact form. Browsing the site doesn’t send me anything about you.',
    body: () => (
      <>
        <p>
          The only personal information I receive is what you send me through the contact form. These are the fields
          on the form today:
        </p>
        <Table
          caption="Contact form fields"
          head={['Field', 'Required?', 'Why I ask']}
          rows={[
            ['Full name', <Tag tone="required">Required</Tag>, 'So I know who I’m talking to.'],
            ['Email address', <Tag tone="required">Required</Tag>, 'So I can reply to you.'],
            ['Company or brand', <Tag tone="optional">Optional</Tag>, 'Context for your project.'],
            ['Phone number', <Tag tone="optional">Optional</Tag>, 'Only if you’d like a call.'],
            ['Service or project type', <Tag tone="required">Required</Tag>, 'To understand what you need.'],
            ['Estimated budget', <Tag tone="optional">Optional</Tag>, 'To plan a realistic proposal.'],
            ['Project timeline', <Tag tone="optional">Optional</Tag>, 'To check my availability.'],
            ['Project message', <Tag tone="required">Required</Tag>, 'The details of your idea or question.'],
            [
              'Attachment',
              <Tag tone="optional">Optional</Tag>,
              'Files aren’t uploaded yet: only the file’s name and size are added to your message, so I can ask you for it.',
            ],
          ]}
        />
        <p>
          Anything else you decide to write in your message is up to you. Please don’t include sensitive information,
          such as passwords, financial details or health information; I don’t need it to discuss a project.
        </p>
        <h3 className={styles.subhead}>Collected automatically</h3>
        <p>
          The website itself doesn’t record your IP address, location, device, or the pages you visit, and it uses no
          analytics or tracking tools. When a message arrives, it is stored with the date and time it was received and
          a status I use to keep track of my replies.
        </p>
        <p>
          Like every website, the services that deliver it (listed in section 06) receive the standard technical details
          your browser sends with each request, such as your IP address, browser type and the page requested. They
          handle this under their own privacy policies.
        </p>
      </>
    ),
  },
  {
    id: 'how-information-is-collected',
    title: 'How information is collected',
    short: 'How it’s collected',
    plain: 'Directly from you through the form; nothing is gathered behind your back.',
    body: () => (
      <>
        <ul className={styles.list}>
          <li>
            <strong>Contact form.</strong> When you press send, your answers go straight from your browser to the
            database where I keep messages (see section 05). If sending fails, nothing is saved and everything you wrote
            stays in the form.
          </li>
          <li>
            <strong>Using the website.</strong> Scrolling, dragging the globe, hovering over projects and other
            interactions happen only in your browser. They are not recorded or sent anywhere.
          </li>
          <li>
            <strong>Browser storage.</strong> The site saves one small, non-personal entry in your browser’s session
            storage so the back button returns you to where you were on a page (see section 07). It sets no cookies.
          </li>
          <li>
            <strong>Hosting and other services.</strong> The companies that host and deliver the site receive technical
            request information, as described in sections 02 and 06. There are no analytics services.
          </li>
        </ul>
        <p>
          The form also contains a hidden field that people never see. If it gets filled in, which usually means an
          automated spam bot, the message is quietly discarded and not stored.
        </p>
      </>
    ),
  },
  {
    id: 'how-i-use-your-information',
    title: 'How I use your information',
    short: 'How I use it',
    plain: 'To reply to you and talk about your project. Nothing else.',
    body: () => (
      <>
        <p>I use the information you send me to:</p>
        <ul className={styles.list}>
          <li>read and reply to your message;</li>
          <li>discuss potential projects, collaborations or opportunities with you;</li>
          <li>prepare proposals and, if we decide to work together, provide the services you ask for;</li>
          <li>keep the website working and protect it from spam and misuse;</li>
          <li>improve the website, for example by acting on feedback you send me.</li>
        </ul>
        <p>
          I don’t use your information for advertising, I don’t run a newsletter or mailing list, and I don’t build
          profiles of visitors.
        </p>
      </>
    ),
  },
  {
    id: 'data-storage-and-security',
    title: 'Data storage and security',
    short: 'Storage and security',
    plain: 'Messages are kept in a secure database that only I can read.',
    body: () => (
      <>
        <p>
          Contact form messages are stored in a database run by Supabase, a cloud database provider. My database is
          hosted in Supabase’s European region (Ireland).
        </p>
        <p>To protect your information:</p>
        <ul className={styles.list}>
          <li>Your message travels from your browser to the database over an encrypted (HTTPS) connection.</li>
          <li>
            Access rules on the database let the website add new messages, but not read, change or delete them. Only I
            can read and manage messages, through my own signed-in account.
          </li>
          <li>
            Supabase states that it encrypts stored data and backups, and data in transit. You can read more on its{' '}
            <External href="https://supabase.com/security">security page</External>.
          </li>
          <li>The keys and settings that control access are never published on the website.</li>
        </ul>
        <p>
          I take reasonable care to keep your information safe, but no website, database or internet connection can be
          guaranteed to be completely secure.
        </p>
      </>
    ),
  },
  {
    id: 'third-party-services',
    title: 'Third-party services',
    short: 'Third-party services',
    plain: 'Three outside services help deliver the site, each under its own privacy policy.',
    body: () => (
      <>
        <p>These external services process visitor information so the website can work:</p>
        <ul className={styles.services}>
          <ServiceCard
            name="Supabase"
            role="Stores contact form messages and serves my portfolio content (projects, services, profile and links)."
            receives="Your form answers when you send a message, plus technical request details such as your IP address."
            href="https://supabase.com/privacy"
          />
          <ServiceCard
            name="Hostinger"
            role="Hosts the website and delivers its files to your browser."
            receives="Technical request details, such as your IP address, browser type and the pages requested, which hosting servers usually log."
            href="https://www.hostinger.com/privacy-policy"
          />
          <ServiceCard
            name="Google Fonts"
            role="Delivers the typefaces used on the site (Space Grotesk, Montserrat and Space Mono)."
            receives="Technical request details, such as your IP address and browser type. Google says the Fonts API sets no cookies."
            href="https://developers.google.com/fonts/faq/privacy"
          />
        </ul>
        <p>
          The site is also built with open-source libraries for things like page routing, animation, smooth scrolling,
          3D graphics and map outlines. Their code is bundled into the website and runs entirely in your browser; they
          don’t contact any outside server or collect information about you.
        </p>
        <p>
          When I reply to your message by email, our conversation continues through my email provider (Google, for
          Gmail), under its own privacy policy.
        </p>
      </>
    ),
  },
  {
    id: 'cookies-and-browser-storage',
    title: 'Cookies and browser storage',
    short: 'Cookies and storage',
    plain: 'No cookies, no tracking. One small session note that remembers your scroll position.',
    body: () => (
      <>
        <Table
          caption="Cookies and browser storage used by this website"
          head={['Technology', 'Used?', 'What it does']}
          rows={[
            ['Cookies', <Tag tone="none">None</Tag>, 'The website doesn’t set any cookies.'],
            ['Local storage', <Tag tone="none">None</Tag>, 'Nothing is saved permanently in your browser.'],
            [
              'Session storage',
              <Tag tone="optional">One entry</Tag>,
              'Remembers your scroll position on pages you visit, so going back returns you to the same spot. It holds no personal information and is cleared when you close the tab.',
            ],
            [
              'Browser history',
              <Tag tone="optional">After sending</Tag>,
              'After you send a message, the confirmation page receives your name, email, project type and timeline through that tab’s history so it can show them to you. It stays in your browser and is not saved by the website.',
            ],
            ['Analytics and tracking', <Tag tone="none">None</Tag>, 'No analytics, advertising pixels or tracking scripts.'],
          ]}
        />
        <p>
          Because the site doesn’t use cookies or tracking, there is no cookie banner to accept. You can clear or block
          site data at any time in your browser’s settings. The site will keep working; the back button just won’t
          remember your scroll position.
        </p>
      </>
    ),
  },
  {
    id: 'data-sharing-and-disclosure',
    title: 'Data sharing and disclosure',
    short: 'Sharing and disclosure',
    plain: 'I never sell, rent or trade your information.',
    body: () => (
      <>
        <p>I don’t sell, rent or trade your personal information, and I don’t share it for anyone’s marketing.</p>
        <p>Your information is only shared:</p>
        <ul className={styles.list}>
          <li>with the service providers in section 06, only as far as they need it to run the website;</li>
          <li>with collaborators on a project we agree to work on together, and only with your permission;</li>
          <li>when the law requires it, for example in response to a valid legal request from an authority.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'data-retention',
    title: 'Data retention',
    short: 'Data retention',
    plain: 'I keep messages only as long as they are useful for our conversation or project.',
    body: () => (
      <>
        <p>I keep your message only as long as I need it. I decide when to delete a message based on:</p>
        <ul className={styles.list}>
          <li>whether our conversation is still ongoing;</li>
          <li>whether we are working together, in which case I keep it for the project and any follow-up;</li>
          <li>whether I need it to meet a legal obligation or to resolve a dispute.</li>
        </ul>
        <p>
          When a message is no longer needed for any of these reasons, I delete it. You can ask me to delete your
          message sooner at any time (see section 10).
        </p>
      </>
    ),
  },
  {
    id: 'your-privacy-rights',
    title: 'Your privacy rights',
    short: 'Your rights',
    plain: 'You can ask to see, correct or delete your information at any time.',
    body: ({ email }) => (
      <>
        <p>
          Depending on the laws that apply to you, you may have rights over your personal information. In Egypt, where
          I’m based, these are set out in the Personal Data Protection Law (Law No. 151 of 2020). Visitors elsewhere
          may have similar rights under their own local laws. You can ask me to:
        </p>
        <ul className={styles.rights}>
          <li>
            <strong>Access</strong> the information I hold about you and get a copy of it.
          </li>
          <li>
            <strong>Correct</strong> information that is wrong or incomplete.
          </li>
          <li>
            <strong>Delete</strong> your information.
          </li>
          <li>
            <strong>Withdraw consent</strong> for me to keep using your information, where I rely on your consent.
          </li>
          <li>
            <strong>Object to or restrict</strong> certain uses of your information, where the law allows.
          </li>
          <li>
            <strong>Ask questions or raise concerns</strong> about how your information is handled.
          </li>
        </ul>
        <p>
          To make a request, email me at <Mail email={email} />. To protect your information, I may ask you to confirm
          the request from the same email address you used in the contact form. I won’t charge you for a reasonable
          request, and I’ll reply as soon as I can.
        </p>
        <p>
          If you’re not satisfied with my answer, you can also contact the data protection authority where you live.
        </p>
      </>
    ),
  },
  {
    id: 'external-links',
    title: 'External links',
    short: 'External links',
    plain: 'Links to other sites follow those sites’ own privacy rules.',
    body: () => (
      <p>
        My portfolio links to other websites and platforms, such as LinkedIn, Behance and GitHub. These links open in
        a new tab, and once you’re there, that website’s own privacy policy and practices apply. I don’t control and am
        not responsible for how other sites handle your information, so please review their policies.
      </p>
    ),
  },
  {
    id: 'childrens-privacy',
    title: 'Children’s privacy',
    short: 'Children’s privacy',
    plain: 'This site is meant for professional enquiries, not for children.',
    body: ({ email }) => (
      <p>
        This portfolio is meant for clients, collaborators and other professionals. It isn’t directed at children, and
        I don’t knowingly collect information from them. If you are a parent or guardian and believe a child has sent me
        information through the contact form, please email me at <Mail email={email} /> and I will delete it.
      </p>
    ),
  },
  {
    id: 'changes-to-this-policy',
    title: 'Changes to this Privacy Policy',
    short: 'Changes to this policy',
    plain: 'If anything changes, this page and its date change too.',
    body: () => (
      <p>
        I’ll update this policy when the website’s features, my data practices or the laws that apply change. When I
        do, I’ll update the “last updated” date at the top of this page. This version was last updated on{' '}
        <time dateTime={POLICY_DATES.updated}>{formatPolicyDate(POLICY_DATES.updated)}</time>.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact information',
    short: 'Contact',
    plain: 'Questions about your data? Write to me directly.',
    body: ({ email, location }) => (
      <>
        <p>
          If you have a question about this policy, your personal information, or want to make a request, you can reach
          me directly:
        </p>
        <dl className={styles.contactList}>
          <div>
            <dt>Name</dt>
            <dd>{OWNER}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>
              <Mail email={email} />
            </dd>
          </div>
          <div>
            <dt>Based in</dt>
            <dd>{location}</dd>
          </div>
          <div>
            <dt>Or</dt>
            <dd>
              <Link className={styles.link} to={ROUTES.contact}>
                Use the contact form
              </Link>
            </dd>
          </div>
        </dl>
      </>
    ),
  },
]
