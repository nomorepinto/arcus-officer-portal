import type { LucideIcon } from "lucide-react"
import {
  CalendarIcon,
  FolderGit2Icon,
  HardDriveIcon,
  LayersIcon,
  MailIcon,
  MessageCircleIcon,
  NotebookIcon,
  PaletteIcon,
} from "lucide-react"

export type Service = {
  name: string
  description: string
  websiteUrl: string
  icon: LucideIcon
}

export const services: Service[] = [
  {
    name: "GitHub",
    description: "Source control and project repositories.",
    websiteUrl: "https://github.com",
    icon: FolderGit2Icon,
  }
]
