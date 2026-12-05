import { useAsyncData } from "../../../hooks/useAsyncData";
import { fetchResumeUrl } from "../../../services/profile";

/**
 * A resume PDF bundled with the site: drop it in `src/assets/resume/` and the
 * download buttons use it whenever Supabase has no `cv_url` set.
 */
const bundledResume = Object.values(
  import.meta.glob<string>("../../../assets/resume/*.pdf", {
    eager: true,
    query: "?url",
    import: "default",
  }),
)[0];

/** Reem's resume URL: `site_profile.cv_url` from Supabase, else the bundled PDF, else null. */
export function useResumeUrl() {
  const resume = useAsyncData(fetchResumeUrl, "resume-url");
  return (
    (resume.status === "ready" ? resume.data : null) ?? bundledResume ?? null
  );
}
