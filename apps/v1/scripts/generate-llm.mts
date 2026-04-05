import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, "..")
const contentDir = path.join(rootDir, "content/docs")
const outputDir = path.join(rootDir, "public/llm")
const registryDir = path.join(rootDir, "public/r")

function getComponentSource(name: string): string | null {
  const jsonPath = path.join(registryDir, `${name}.json`)
  if (!fs.existsSync(jsonPath)) return null

  try {
    const data = JSON.parse(fs.readFileSync(jsonPath, "utf-8"))
    let source = data.files?.[0]?.content
    if (!source) return null

    source = source.replaceAll("@/registry/v1/", "@/components/")
    source = source.replaceAll("export default", "export")
    return `\`\`\`tsx\n${source}\`\`\``
  } catch {
    return null
  }
}

function processMdxForLLMs(content: string): string {
  const componentPreviewRegex =
    /<ComponentPreview\s+[^>]*name="([^"]+)"[^>]*\/>/g

  return content.replace(componentPreviewRegex, (_match, name) => {
    const source = getComponentSource(name)
    return source ?? _match
  })
}

function stripFrontmatter(content: string): string {
  return content.replace(/^---[\s\S]*?---\n/, "")
}

function walk(dir: string): void {
  const entries = fs.readdirSync(dir, { withFileTypes: true })

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)

    if (entry.isDirectory()) {
      walk(fullPath)
      continue
    }

    if (!entry.name.endsWith(".mdx")) continue

    const raw = fs.readFileSync(fullPath, "utf-8")
    const content = stripFrontmatter(raw)
    const processed = processMdxForLLMs(content)

    // Build the output path
    let relPath = path.relative(contentDir, fullPath)

    // Remove (root) route group
    relPath = relPath.replace(/\(root\)[\/\\]/, "")

    // index.mdx → parent.md (e.g., components/index.mdx → components.md)
    if (path.basename(relPath) === "index.mdx") {
      const parentDir = path.dirname(relPath)
      if (parentDir === ".") {
        relPath = "index.md"
      } else {
        relPath = parentDir + ".md"
      }
    } else {
      relPath = relPath.replace(/\.mdx$/, ".md")
    }

    const outputPath = path.join(outputDir, relPath)
    fs.mkdirSync(path.dirname(outputPath), { recursive: true })
    fs.writeFileSync(outputPath, processed)
  }
}

// Clean output directory
if (fs.existsSync(outputDir)) {
  fs.rmSync(outputDir, { recursive: true })
}

walk(contentDir)

const fileCount = fs
  .readdirSync(outputDir, { recursive: true })
  .filter((f) => String(f).endsWith(".md")).length
console.log(`Generated ${fileCount} LLM markdown files in public/llm/`)
