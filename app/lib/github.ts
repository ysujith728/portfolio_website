export interface Repo { name: string; description: string | null; url: string; language: string | null; pushed: string }

interface ApiRepo { name: string; description: string | null; html_url: string; language: string | null; pushed_at: string; fork: boolean }

/** Recent original repositories, straight from GitHub. Throws rather than inventing a fallback. */
export async function fetchRepos(signal: AbortSignal): Promise<Repo[]> {
  const response = await fetch("https://api.github.com/users/ysujith728/repos?sort=pushed&per_page=30", {
    headers: { Accept: "application/vnd.github+json" }, signal,
  });
  if (!response.ok) throw new Error("GitHub returned " + response.status);
  const repos: ApiRepo[] = await response.json();
  return repos.filter(repo => !repo.fork && repo.name !== "ysujith728").slice(0, 6).map(repo => ({
    name: repo.name, description: repo.description, url: repo.html_url, language: repo.language, pushed: repo.pushed_at,
  }));
}
