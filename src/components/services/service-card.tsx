"use client"

import Link from "next/link"
import { ExternalLinkIcon, type LucideIcon } from "lucide-react"

import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemHeader,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { cn } from "@/lib/utils"

type ServiceCardProps = {
  name: string
  description: string
  websiteUrl: string
  icon: LucideIcon
  className?: string
}

export function ServiceCard({
  name,
  description,
  websiteUrl,
  icon: Icon,
  className,
}: ServiceCardProps) {
  return (
    <Item
      variant="outline"
      className={cn("h-full", className)}
      render={<Link href={websiteUrl} target="_blank" rel="noreferrer" />}
      role="listitem"
    >
      <ItemHeader>
        <ItemMedia variant="icon">
          <Icon />
        </ItemMedia>
        <ItemActions>
          <ExternalLinkIcon />
        </ItemActions>
      </ItemHeader>
      <ItemContent>
        <ItemTitle>{name}</ItemTitle>
        <ItemDescription>{description}</ItemDescription>
      </ItemContent>
    </Item>
  )
}
