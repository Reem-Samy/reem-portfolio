export interface FaqItem {
  question: string
  answer: string[]
}

export interface FaqTopic {
  id: string
  title: string
  icon: string
  items: FaqItem[]
}

export interface FaqContext {
  services: string[]
  deliverables: string[]
}

const listOf = (items: string[]) =>
  items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}` : (items[0] ?? '')

const projectTypes = ({ services }: FaqContext): FaqItem => ({
  question: 'What kind of projects do you take on?',
  answer: [
    services.length > 0
      ? `I work across ${listOf(services)}: from a brand identity or a product’s interface to a responsive website built from its design.`
      : 'Design and development projects: interfaces, branding, responsive websites and digital design. The Services page lists everything I offer.',
    'If your project mixes several of these, or doesn’t quite fit any of them, choose “Something else” in the form and tell me about it.',
  ],
})

const projectStart: FaqItem = {
  question: 'How does a project start?',
  answer: [
    'With an intro call. We talk through what you need, who it’s for, what you want it to achieve, and your budget and timeline.',
    'From there I define the scope, the deliverables, the schedule and an estimated cost, so we both agree on them before any work begins.',
  ],
}

const projectCost: FaqItem = {
  question: 'How much will my project cost?',
  answer: [
    'Every project is estimated on its own, once its scope and deliverables are clear, so there are no fixed prices. A budget range in the form helps me suggest what fits it best.',
  ],
}

const projectLength: FaqItem = {
  question: 'How long does a project take?',
  answer: [
    'It depends on the scope. The schedule is set together with the scope and the estimate, before the work starts. If you have a date in mind, mention it in the form.',
  ],
}

const designAndBuild: FaqItem = {
  question: 'What does the design and build process look like?',
  answer: [
    'Design comes first, in Figma: user flows, wireframes, interactive prototypes and the final visuals, shaped by your feedback along the way.',
    'Once the design is approved, I turn it into a working, responsive website and test it for usability, accessibility and technical quality.',
  ],
}

const launch: FaqItem = {
  question: 'What happens at launch?',
  answer: [
    'I prepare the deployment and hand over the finished project. The help you’ll need after launch is part of what we agree on when the project is scoped.',
  ],
}

export function contactFaqItems(context: FaqContext): FaqItem[] {
  return [projectTypes(context), projectStart, projectCost, projectLength, designAndBuild, launch]
}

export function faqTopics(context: FaqContext): FaqTopic[] {
  return [
    {
      id: 'services',
      title: 'Services',
      icon: 'M3.5 4h7.5v8h-7.5Z M3.5 14.5h7.5v5.5h-7.5Z M13.5 4h7v16h-7Z',
      items: [
        projectTypes(context),
        {
          question: 'Do you design and develop, or only design?',
          answer: [
            'Both. I design interfaces in Figma, and I also build them as responsive websites with HTML, CSS, JavaScript and React.',
            'You can hire me for one part or for the whole journey, from the first wireframe to the finished site.',
          ],
        },
        {
          question: 'Do you work on branding and graphic design?',
          answer: [
            'Yes. Graphic Design & Branding is one of my services: visual identities, logos and the creative assets that carry a brand, such as posters, packaging and printed pieces.',
            'The Logo Rebranding project for Asfour Crystal shows this kind of work, from the logo to its applications.',
          ],
        },
        {
          question: 'Do you create 3D work?',
          answer: [
            'Yes. Under 3D & Digital Design I create 3D models, renders and digital visuals in Blender. The 3D Glass Bottles and Low-Poly Car projects are two examples, and both can be explored in 3D on the site.',
          ],
        },
      ],
    },
    {
      id: 'process',
      title: 'Process',
      icon: 'M5.5 3h13v18h-13Z M8.8 9.6l2 2 4.4-4.4 M8.8 14.8h6.4 M8.8 17.6h4',
      items: [
        projectStart,
        designAndBuild,
        {
          question: 'Will I see the design before it’s built?',
          answer: [
            'Yes. The design is shared with you as it takes shape, and development only starts once you’ve approved it.',
          ],
        },
        {
          question: 'How is feedback handled?',
          answer: [
            'Feedback is part of the design stage, so the work is shaped by your comments along the way rather than only at the end.',
            'When and how we review the work together is planned with the schedule, when the project is scoped.',
          ],
        },
      ],
    },
    {
      id: 'budget',
      title: 'Budget & timing',
      icon: 'M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17 M12 7.5V12l3 2',
      items: [projectCost, projectLength],
    },
    {
      id: 'deliverables',
      title: 'Tools & deliverables',
      icon: 'M8.6 7.2 3.8 12l4.8 4.8 M15.4 7.2l4.8 4.8-4.8 4.8',
      items: [
        {
          question: 'What will I receive at the end?',
          answer: [
            context.deliverables.length > 0
              ? `It depends on the service. Across my work, deliverables include ${listOf(context.deliverables.map((item) => item.toLowerCase()))}.`
              : 'It depends on the service: from wireframes and prototypes to final designs, assets and a handoff.',
            'The exact list for your project is written down in the scope before any work starts.',
          ],
        },
        {
          question: 'Which tools do you use?',
          answer: [
            'Figma for interface design and prototyping, Adobe Illustrator and Photoshop for branding and graphics, and Blender for 3D.',
            'For development I use Visual Studio Code with HTML5, CSS3, JavaScript and React, and I also work with WordPress. The Skills & Tools page shows how they fit together.',
          ],
        },
        launch,
      ],
    },
    {
      id: 'start',
      title: 'Getting started',
      icon: 'M4 5h16v10.5h-8.5L7 19.5v-4H4Z',
      items: [
        {
          question: 'How do I start a project with you?',
          answer: [
            'Send me your project through the contact form. Pick the service you need, add a budget range and a timeline if you have them, and describe what you have in mind. You can also attach a reference file.',
            'I’ll reply to arrange the intro call.',
          ],
        },
        {
          question: 'What should I prepare before getting in touch?',
          answer: [
            'Nothing formal. It helps to know what you need, who it’s for, what you want it to achieve, and your budget and timeline. We’ll go through all of this together in the intro call.',
          ],
        },
        {
          question: 'Are you available for new projects?',
          answer: [
            'I work as a freelance designer. Tell me your timeline in the form and I’ll let you know whether I can take your project on.',
          ],
        },
        {
          question: 'How can I contact you?',
          answer: [
            'Through the contact form, by email or by phone. You’ll find all of them on the Contact page, along with links to my social profiles.',
          ],
        },
      ],
    },
  ]
}
