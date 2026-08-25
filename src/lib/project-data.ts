export type Project = {
  id: string
  link: string
  finished: boolean
}

export function createProjectId() {
  return `prj-${crypto.randomUUID().slice(0, 8)}`
}
