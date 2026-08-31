"use client"

import { ServiceCard } from "@/components/services/service-card"
import { ItemGroup } from "@/components/ui/item"
import { services } from "@/lib/service-list"

export function ServicesList() {
  return (
    <ItemGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      {services.map((service) => (
        <ServiceCard
          key={service.name}
          name={service.name}
          description={service.description}
          websiteUrl={service.websiteUrl}
          icon={service.icon}
        />
      ))}
    </ItemGroup>
  )
}
