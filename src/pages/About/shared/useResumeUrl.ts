import { useAsyncData } from "../../../hooks/useAsyncData";
import { fetchResumeUrl } from "../../../services/profile";

const bundledResume = Object.values(
  import.meta.glob<string>("../../../assets/resume/*.pdf", {
    eager: true,
    query: "?url",
    import: "default",
  }),
)[0];

export function useResumeUrl() {
  const resume = useAsyncData(fetchResumeUrl, "resume-url");
  return (
    (resume.status === "ready" ? resume.data : null) ?? bundledResume ?? null
  );
}
