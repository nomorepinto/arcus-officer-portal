"use client"

import { useEffect, useState } from "react"

import { apiFetch } from "@/lib/auth/api-fetch"
import type { Project } from "@/lib/project-data"
import { useProjectStore } from "@/stores/project-store"

type UseProjectsResult = {
  projects: Project[]
  isLoading: boolean
  error: string | null
  addProject: (project: Project) => Promise<void>
  updateProject: (project: Project) => Promise<void>
  deleteProject: (projectId: string) => Promise<void>
}

export function useProjects(): UseProjectsResult {
  const projects = useProjectStore((state) => state.projects)
  const hydrated = useProjectStore((state) => state.hydrated)
  const setProjects = useProjectStore((state) => state.setProjects)
  const addProjectLocal = useProjectStore((state) => state.addProject)
  const updateProjectLocal = useProjectStore((state) => state.updateProject)
  const removeProjectLocal = useProjectStore((state) => state.removeProject)

  const [isLoading, setIsLoading] = useState(!hydrated)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (hydrated) {
      setIsLoading(false)
      return
    }

    let cancelled = false

    async function loadProjects() {
      setIsLoading(true)
      setError(null)

      try {
        const response = await apiFetch("/api/projects")
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error ?? "Failed to load projects")
        }

        if (!cancelled) {
          setProjects(data.projects ?? [])
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Failed to load projects",
          )
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    void loadProjects()

    return () => {
      cancelled = true
    }
  }, [hydrated, setProjects])

  async function addProject(project: Project) {
    setError(null)

    const response = await apiFetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(project),
    })
    const data = await response.json()

    if (!response.ok) {
      const message = data.error ?? "Failed to create project"
      setError(message)
      throw new Error(message)
    }

    addProjectLocal(data.project ?? project)
  }

  async function updateProject(project: Project) {
    setError(null)

    const response = await apiFetch("/api/projects", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(project),
    })
    const data = await response.json()

    if (!response.ok) {
      const message = data.error ?? "Failed to update project"
      setError(message)
      throw new Error(message)
    }

    updateProjectLocal(data.project ?? project)
  }

  async function deleteProject(projectId: string) {
    setError(null)

    const previous = projects.find((project) => project.id === projectId)
    removeProjectLocal(projectId)

    try {
      const response = await apiFetch("/api/projects", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error ?? "Failed to delete project")
      }
    } catch (deleteError) {
      if (previous) {
        addProjectLocal(previous)
      }

      const message =
        deleteError instanceof Error
          ? deleteError.message
          : "Failed to delete project"
      setError(message)
      throw deleteError
    }
  }

  return {
    projects,
    isLoading,
    error,
    addProject,
    updateProject,
    deleteProject,
  }
}
