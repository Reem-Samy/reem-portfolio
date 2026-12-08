import type { ResumeData } from '../../../data/resume'

export interface GlobeLabel {
  text: string
  kind: 'skill' | 'tool'
}

const key = (value: string) => value.trim().toLowerCase()

export function globeLabels(resume: ResumeData): GlobeLabel[] {
  const kinds = resume.tools.flatMap((tool) => (tool.kind ? [tool.kind] : []))
  const disciplines = [...resume.skills, ...kinds].filter((name, index, all) => {
    const first = all.findIndex((other) => key(other) === key(name)) === index
    const broader = all.some((other) => key(other) !== key(name) && key(other).includes(key(name)))
    return first && !broader
  })
  const tools = resume.tools.map((tool) => tool.name).filter((name, index, all) => all.findIndex((other) => key(other) === key(name)) === index)

  const labels: GlobeLabel[] = []
  const longest = Math.max(disciplines.length, tools.length)
  for (let index = 0; index < longest; index += 1) {
    if (disciplines[index]) labels.push({ text: disciplines[index], kind: 'skill' })
    if (tools[index]) labels.push({ text: tools[index], kind: 'tool' })
  }
  return labels
}
