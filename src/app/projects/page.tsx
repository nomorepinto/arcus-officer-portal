import { FolderGit2Icon } from "lucide-react"

import { SubmitProjectDialog } from "@/components/projects/submit-project-dialog"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

export default function ProjectsPage() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FolderGit2Icon />
          </EmptyMedia>
          <EmptyTitle>No projects yet</EmptyTitle>
          <EmptyDescription>
            Submit a GitHub repository to add it to the officer portal.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
      <SubmitProjectDialog />
    </div>
  )
}
