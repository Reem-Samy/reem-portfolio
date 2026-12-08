export interface ResumeContact {
  email: string | null
  phone: string | null
  location: string | null
}

export interface ResumeEntry {
  period: string
  title: string
  organization: string
  description: string | null
}

export interface ResumeCertification {
  title: string
  issuer: string
  date: string | null
  url: string | null
  logo: 'coursera' | 'cyshield'
}

export interface ResumeStat {
  value: number
  suffix: string
  label: string
}

export interface ResumeData {
  fullName: string
  firstName: string
  title: string
  disciplines: string[]
  objective: string
  bio: string[]
  contact: ResumeContact
  experience: ResumeEntry[]
  education: ResumeEntry[]
  skills: string[]
  tools: { name: string; kind: string | null }[]
  certifications: ResumeCertification[]
  stats: ResumeStat[]
  socials: { platform: string; url: string }[]
  marquee: string[]
}

export const RESUME_PDF = {
  url: '/downloads/Reem-Mohamed-Samy-Resume.pdf',
  fileName: 'Reem-Mohamed-Samy-Resume.pdf',
} as const

export const RESUME: ResumeData = {
  fullName: 'Reem Mohamed Samy',
  firstName: 'Reem',
  title: 'UI/UX Designer, Frontend Developer & Digital Arts and Design Student',
  disciplines: ['UI/UX Design', 'Frontend Development', 'Digital Arts'],
  objective:
    'A Digital Arts & Design student passionate about UI/UX design, branding, and creating meaningful digital experiences that blend creativity with user needs.',
  bio: [
    'I’m Reem Mohamed Samy, a UI/UX Designer, Frontend Developer, and a Digital Arts & Design student. I create digital experiences that blend creativity, functionality, and emotion.',
    'I’ve always been passionate about the intersection of creativity and technology. I love exploring new styles, tools, and ideas to turn concepts into meaningful digital experiences.',
  ],
  contact: {
    email: 'reemsamy2005@gmail.com',
    phone: '+20 10 1333 5421',
    location: 'Cairo, Egypt',
  },
  experience: [
    {
      period: 'Aug 2025 – Present',
      title: 'UI/UX',
      organization: 'Freelance',
      description: 'Designing user-centered interfaces for web and mobile applications.',
    },
    {
      period: 'Jul 2026 – Aug 2026',
      title: 'User Interface Internship',
      organization: 'CyShield',
      description: '1-Month internship focused on interface design, usability, and visual consistency.',
    },
    {
      period: 'Jul 2025 – Aug 2025',
      title: 'User Experience Internship',
      organization: 'CyShield',
      description: '1-Month internship focused on user needs, behaviors, and research.',
    },
  ],
  education: [
    {
      period: '2023 – Present',
      title: 'Digital Arts and Design College',
      organization: 'Egypt University of Informatics (EUI)',
      description:
        'Exploring design, technology, and creative media. Building a strong foundation in visual design, interaction design, and digital arts.',
    },
  ],
  skills: ['UI/UX Design', 'Graphic Design', 'Branding', 'Motion Graphics', 'User Research', 'Prototyping'],
  tools: [
    'Figma',
    'Adobe Illustrator',
    'Adobe Photoshop',
    'Blender',
    'WordPress',
    'HTML5',
    'CSS3',
    'JavaScript',
    'Visual Studio Code',
    'React',
  ].map((name) => ({ name, kind: null })),
  certifications: [
    {
      title: 'Generative AI: The Future of UX UI Design',
      issuer: 'Coursera',
      date: null,
      url: null,
      logo: 'coursera',
    },
    {
      title: 'User Research Internship Certificate',
      issuer: 'CyShield · Internship',
      date: null,
      url: null,
      logo: 'cyshield',
    },
  ],
  stats: [
    { value: 2, suffix: '+', label: 'Years of experience' },
    { value: 10, suffix: '+', label: 'Projects completed' },
    { value: 8, suffix: '+', label: 'Happy clients' },
    { value: 10, suffix: 'K+', label: 'Audience reached' },
  ],
  socials: [],
  marquee: [
    'UI/UX Design',
    'Web Design',
    'Frontend Development',
    'Branding',
    'Graphic Design',
    'Prototyping',
    'User Research',
    'Digital Design',
  ],
}
