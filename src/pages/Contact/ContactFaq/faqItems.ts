/**
 * Contact FAQ content, written from Reem's real services (`public.services`)
 * and her workflow (see ServicesWorkflow/workflowSteps.ts). It deliberately
 * makes no promises the workflow doesn't: no fixed prices, guaranteed
 * timelines, revision limits or support terms.
 */
export interface FaqItem {
  question: string
  answer: string[]
}

/** "A, B, C and D" */
const listOf = (items: string[]) =>
  items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}` : (items[0] ?? '')

/** The questions; the first answer names the services once they've loaded. */
export function faqItems(services: string[]): FaqItem[] {
  return [
    {
      question: 'What kind of projects do you take on?',
      answer: [
        services.length > 0
          ? `I work across ${listOf(services)}: from a brand identity or a product’s interface to a responsive website built from its design.`
          : 'Design and development projects: interfaces, branding, responsive websites and digital design. The Services page lists everything I offer.',
        'If your project mixes several of these, or doesn’t quite fit any of them, choose “Something else” in the form and tell me about it.',
      ],
    },
    {
      question: 'How does a project start?',
      answer: [
        'With an intro call. We talk through what you need, who it’s for, what you want it to achieve, and your budget and timeline.',
        'From there I define the scope, the deliverables, the schedule and an estimated cost, so we both agree on them before any work begins.',
      ],
    },
    {
      question: 'How much will my project cost?',
      answer: [
        'Every project is estimated on its own, once its scope and deliverables are clear, so there are no fixed prices. A budget range in the form helps me suggest what fits it best.',
      ],
    },
    {
      question: 'How long does a project take?',
      answer: [
        'It depends on the scope. The schedule is set together with the scope and the estimate, before the work starts. If you have a date in mind, mention it in the form.',
      ],
    },
    {
      question: 'What does the design and build process look like?',
      answer: [
        'Design comes first, in Figma: user flows, wireframes, interactive prototypes and the final visuals, shaped by your feedback along the way.',
        'Once the design is approved, I turn it into a working, responsive website and test it for usability, accessibility and technical quality.',
      ],
    },
    {
      question: 'What happens at launch?',
      answer: [
        'I prepare the deployment and hand over the finished project. The help you’ll need after launch is part of what we agree on when the project is scoped.',
      ],
    },
  ]
}
