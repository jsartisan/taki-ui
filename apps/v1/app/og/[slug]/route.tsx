import { ImageResponse } from "next/og"

import { source } from "@/lib/source"

const staticPages: Record<string, { title: string; description: string }> = {
  home: {
    title: "It's Shadcn but with React Aria",
    description:
      "Beautifully designed, accessible components that you can copy and paste into your apps. Made with React Aria Components and Shadcn tokens.",
  },
  examples: {
    title: "Examples",
    description: "Check out some examples app built using the components.",
  },
  themes: {
    title: "Pick a Color. Make it yours.",
    description:
      "Try our hand-picked themes. Copy and paste them into your project. New theme editor coming soon.",
  },
  charts: {
    title: "Beautiful Charts & Graphs",
    description:
      "A collection of ready-to-use chart components built with Recharts. From basic charts to rich data displays, copy and paste into your apps.",
  },
  colors: {
    title: "Tailwind Colors in Every Format",
    description:
      "The complete Tailwind color palette in HEX, RGB, HSL, CSS variables, and classes. Ready to copy and paste into your project.",
  },
}

async function loadAssets(): Promise<
  { name: string; data: Buffer; weight: 400 | 600; style: "normal" }[]
> {
  const [
    { base64Font: normal },
    { base64Font: mono },
    { base64Font: semibold },
  ] = await Promise.all([
    import("../geist-regular-otf.json").then((mod) => mod.default || mod),
    import("../geistmono-regular-otf.json").then((mod) => mod.default || mod),
    import("../geist-semibold-otf.json").then((mod) => mod.default || mod),
  ])

  return [
    {
      name: "Geist",
      data: Buffer.from(normal, "base64"),
      weight: 400 as const,
      style: "normal" as const,
    },
    {
      name: "Geist Mono",
      data: Buffer.from(mono, "base64"),
      weight: 400 as const,
      style: "normal" as const,
    },
    {
      name: "Geist",
      data: Buffer.from(semibold, "base64"),
      weight: 600 as const,
      style: "normal" as const,
    },
  ]
}

export function generateStaticParams() {
  const staticParams = Object.keys(staticPages).map((key) => ({
    slug: key,
  }))

  const docsParams = source.generateParams().map((param) => ({
    slug: param.slug.length ? `docs--${param.slug.join("--")}` : "docs",
  }))

  return [...staticParams, ...docsParams]
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params

  let title: string | undefined
  let description: string | undefined

  if (staticPages[slug]) {
    ;({ title, description } = staticPages[slug])
  } else if (slug === "docs" || slug.startsWith("docs--")) {
    const docSlug = slug === "docs" ? undefined : slug.slice(6).split("--")
    const page = source.getPage(docSlug)
    if (page) {
      title = page.data.title as string
      description = page.data.description as string
    }
  }

  if (!title) {
    title = "taki-ui"
    description =
      "Beautifully designed, accessible components built with React Aria."
  }

  const [fonts] = await Promise.all([loadAssets()])

  return new ImageResponse(
    (
      <div
        tw="flex h-full w-full bg-black text-white"
        style={{ fontFamily: "Geist Sans" }}
      >
        <div tw="flex border absolute border-stone-700 border-dashed inset-y-0 left-16 w-[1px]" />
        <div tw="flex border absolute border-stone-700 border-dashed inset-y-0 right-16 w-[1px]" />
        <div tw="flex border absolute border-stone-700 inset-x-0 h-[1px] top-16" />
        <div tw="flex border absolute border-stone-700 inset-x-0 h-[1px] bottom-16" />
        <div tw="flex absolute flex-row bottom-24 right-24 text-white">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 256 256"
            width={48}
            height={48}
          >
            <rect width="256" height="256" fill="none"></rect>
            <line
              x1="208"
              y1="128"
              x2="128"
              y2="208"
              fill="none"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="32"
            ></line>
            <line
              x1="192"
              y1="40"
              x2="40"
              y2="192"
              fill="none"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="32"
            ></line>
          </svg>
        </div>
        <div tw="flex flex-col absolute w-[896px] justify-center inset-32">
          <div
            tw="tracking-tight flex-grow-1 flex flex-col justify-center leading-[1.1]"
            style={{
              textWrap: "balance",
              fontWeight: 600,
              fontSize: title && title.length > 20 ? 64 : 80,
              letterSpacing: "-0.04em",
            }}
          >
            {title}
          </div>
          <div
            tw="text-[40px] leading-[1.5] flex-grow-1 text-stone-400"
            style={{
              fontWeight: 500,
              textWrap: "balance",
            }}
          >
            {description}
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 628,
      fonts,
    }
  )
}
