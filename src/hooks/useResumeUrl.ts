import { RESUME_PDF } from '../data/resume'
import { useAsyncData } from './useAsyncData'
import { fetchResumeUrl } from '../services/profile'

export function useResumeUrl(): string {
  const resume = useAsyncData(fetchResumeUrl, 'resume-url')
  return (resume.status === 'ready' ? resume.data : null) ?? RESUME_PDF.url
}
