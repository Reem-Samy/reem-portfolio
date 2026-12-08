import { createRoot } from 'react-dom/client'
import { buildResume, fetchResumeRemote } from '../services/resume'
import { ResumeDocument } from './ResumeDocument'

async function render() {
  const remote = await fetchResumeRemote().catch(() => null)
  const root = document.getElementById('root')
  if (!root) return
  createRoot(root).render(<ResumeDocument resume={buildResume(remote)} />)
  await document.fonts.ready
  await new Promise((resolve) => requestAnimationFrame(resolve))
  await Promise.all(Array.from(document.images, (image) => image.decode().catch(() => undefined)))
  document.body.dataset.ready = remote ? 'true' : 'local'
}

void render()
