"use client"

import * as React from "react"

import { siteConfig } from "@/lib/config"
import { Icons } from "@/components/icons"
import { LinkButton } from "@/registry/new-york/ui/link-button"
import { Skeleton } from "@/registry/new-york/ui/skeleton"

export function GitHubLink() {
  return (
    <LinkButton
      href={siteConfig.links.github}
      target="_blank"
      rel="noreferrer"
      size="sm"
      variant="ghost"
      className="h-8 shadow-none"
    >
      <Icons.gitHub />
      <StarsCount />
    </LinkButton>
  )
}

function StarsCount() {
  const [stars, setStars] = React.useState<number | null>(null)

  React.useEffect(() => {
    fetch("https://api.github.com/repos/jsartisan/taki-ui")
      .then((res) => res.json())
      .then((data) => setStars(data.stargazers_count))
      .catch(() => {})
  }, [])

  if (stars === null) {
    return <Skeleton className="h-4 w-8" />
  }

  return (
    <span className="text-muted-foreground text-xs tabular-nums">
      {stars >= 1000 ? `${(stars / 1000).toFixed(1)}k` : stars.toLocaleString()}
    </span>
  )
}
