export type GitHubRepoRef = {
  owner: string
  repo: string
}

export type GitHubProjectData = {
  owner: string
  repo: string
  fullName: string
  description: string | null
  htmlUrl: string
  thumbnailUrl: string
  readme: string | null
  stars: number
}

const githubHeaders = {
  Accept: "application/vnd.github+json",
  "User-Agent": "arcus-officer-portal",
} as const

export function parseGitHubRepoUrl(url: string): GitHubRepoRef | null {
  try {
    const normalized = url.startsWith("http") ? url : `https://${url}`
    const parsed = new URL(normalized)

    if (parsed.hostname !== "github.com") {
      return null
    }

    const [owner, repo] = parsed.pathname.split("/").filter(Boolean)

    if (!owner || !repo) {
      return null
    }

    return {
      owner,
      repo: repo.replace(/\.git$/, ""),
    }
  } catch {
    return null
  }
}

export function getGitHubThumbnailUrl(owner: string, repo: string) {
  return `https://opengraph.githubassets.com/1/${owner}/${repo}`
}

async function fetchGitHubJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: githubHeaders,
    next: { revalidate: 3600 },
  })

  if (!response.ok) {
    throw new Error(`GitHub request failed: ${response.status}`)
  }

  return response.json() as Promise<T>
}

type GitHubRepoResponse = {
  full_name: string
  description: string | null
  html_url: string
  stargazers_count: number
  default_branch: string
  owner: {
    avatar_url: string
  }
}

type GitHubReadmeResponse = {
  content: string
  encoding: string
}

function decodeReadmeContent(content: string) {
  return Buffer.from(content, "base64").toString("utf-8")
}

function rewriteReadmeAssetUrls(
  content: string,
  owner: string,
  repo: string,
  branch: string,
) {
  const baseUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/`

  const resolvePath = (path: string) => {
    const trimmed = path.trim()
    if (
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://") ||
      trimmed.startsWith("//") ||
      trimmed.startsWith("#") ||
      trimmed.startsWith("mailto:")
    ) {
      return trimmed
    }

    return new URL(trimmed.replace(/^\.\//, ""), baseUrl).toString()
  }

  return content
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (match, alt, path) => {
      if (path.startsWith("http://") || path.startsWith("https://")) {
        return match
      }

      return `![${alt}](${resolvePath(path)})`
    })
    .replace(
      /(<img\b[^>]*\ssrc=)(["'])([^"']+)\2/gi,
      (match, prefix, quote, path) => {
        if (path.startsWith("http://") || path.startsWith("https://")) {
          return match
        }

        return `${prefix}${quote}${resolvePath(path)}${quote}`
      },
    )
    .replace(
      /(<a\b[^>]*\shref=)(["'])([^"']+)\2/gi,
      (match, prefix, quote, path) => {
        if (
          path.startsWith("http://") ||
          path.startsWith("https://") ||
          path.startsWith("#") ||
          path.startsWith("mailto:")
        ) {
          return match
        }

        return `${prefix}${quote}${resolvePath(path)}${quote}`
      },
    )
}

async function fetchReadme(
  owner: string,
  repo: string,
  branch: string,
) {
  try {
    const readme = await fetchGitHubJson<GitHubReadmeResponse>(
      `https://api.github.com/repos/${owner}/${repo}/readme`,
    )

    if (readme.encoding !== "base64") {
      return null
    }

    const decoded = decodeReadmeContent(readme.content)
    return rewriteReadmeAssetUrls(decoded, owner, repo, branch)
  } catch {
    return null
  }
}

export async function fetchGitHubProject(
  owner: string,
  repo: string,
): Promise<GitHubProjectData> {
  const repository = await fetchGitHubJson<GitHubRepoResponse>(
    `https://api.github.com/repos/${owner}/${repo}`,
  )
  const readme = await fetchReadme(
    owner,
    repo,
    repository.default_branch,
  )

  return {
    owner,
    repo,
    fullName: repository.full_name,
    description: repository.description,
    htmlUrl: repository.html_url,
    thumbnailUrl: getGitHubThumbnailUrl(owner, repo),
    readme,
    stars: repository.stargazers_count,
  }
}

export async function fetchGitHubProjectFromUrl(
  githubUrl: string,
): Promise<GitHubProjectData> {
  const parsed = parseGitHubRepoUrl(githubUrl)

  if (!parsed) {
    throw new Error("Invalid GitHub repository URL")
  }

  return fetchGitHubProject(parsed.owner, parsed.repo)
}
