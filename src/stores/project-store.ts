/**
 * DynamoDB shape — one item per submitted project:
 *
 * {
 *   PK: "PROJECT",
 *   SK: "prj-a1b2c3d4",          // project id
 *   Link: "https://github.com/owner/repo"
 *   Finished: true | false
 * }
 *
 * Client store holds:
 * { projects: [] }
 */
import { create } from "zustand"

import type { Project } from "@/lib/project-data"

type ProjectStore = {
  projects: Project[]
  hydrated: boolean
  setProjects: (projects: Project[]) => void
  addProject: (project: Project) => void
  updateProject: (project: Project) => void
  removeProject: (projectId: string) => void
}

export const useProjectStore = create<ProjectStore>((set) => ({
  projects: [],
  hydrated: false,
  setProjects: (projects) =>
    set({
      projects,
      hydrated: true,
    }),
  addProject: (project) =>
    set((state) => ({
      projects: [project, ...state.projects],
    })),
  updateProject: (project) =>
    set((state) => ({
      projects: state.projects.map((item) =>
        item.id === project.id ? project : item,
      ),
    })),
  removeProject: (projectId) =>
    set((state) => ({
      projects: state.projects.filter((project) => project.id !== projectId),
    })),
}))
