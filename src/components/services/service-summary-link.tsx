"use client"

import Link from "next/link"
import { ChevronRightIcon, LayoutGridIcon } from "lucide-react"

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { services } from "@/lib/service-list"
import { cn } from "@/lib/utils"

type ServiceSummaryLinkProps = {
  className?: string
}

export function ServiceSummaryLink({ className }: ServiceSummaryLinkProps) {
  const previewServices = services.slice(0, 3)

  return (
    <Link
      href="/services"
      className={cn(
        "block h-full rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
    >
      <Card className="flex h-full flex-col transition-colors hover:bg-muted/30">
        <CardHeader>
          <CardTitle>Services</CardTitle>
          <CardDescription>Officer tools and links</CardDescription>
          <CardAction>
            <ChevronRightIcon className="text-muted-foreground" />
          </CardAction>
        </CardHeader>
        <CardContent className="flex min-h-0 flex-1 flex-col gap-4">
          <LayoutGridIcon className="size-8 text-muted-foreground" />
          {previewServices.length === 0 ? (
            <p className="text-sm text-muted-foreground">No services yet.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {previewServices.map((service) => (
                <li key={service.name} className="truncate text-sm font-medium">
                  {service.name}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </Link>
  )
}
