import { readFile } from 'fs/promises'
import { glob, globSync } from 'glob'
import { resolve, join } from 'path'
import slash from 'slash'

export const listMdxFiles = (paths: string[]) => {
  const allFilesPromises = paths.map(async (path: string) => {
    return glob(resolve(process.cwd(), path, '**', '*.mdx'), { windowsPathsNoEscape: true })
  })

  return Promise.all(allFilesPromises)
}

export const listMdxFilesSync = (paths: string[]) => {
  return paths.map(path =>
    globSync(resolve(process.cwd(), path, '**', '*.mdx'), { windowsPathsNoEscape: true })
  )
}

export const transformFilePathToUrlPath = (filePath: string, path: string, alias?: string) => {
  const prefix = resolve(process.cwd(), path)

  if (filePath.startsWith(prefix)) {
    const fileName = filePath.replace(prefix, '')
    const urlPath = slash(fileName).replace(/\.mdx$/, '')

    let finalPath = `${alias ?? path}${urlPath}`
    if (finalPath.startsWith('//')) finalPath = finalPath.slice(1)
    if (!finalPath.startsWith('/')) finalPath = `/${finalPath}`

    return finalPath
  }

  throw new Error(`Path "${path}" is not found on "${filePath}" file path.`)
}

export const getFilePathBasedOnUrl = (url: string, paths: string[], aliases?: string[]) => {
  const finalPaths = paths.map((path, index) => {
    path = aliases?.[index] ?? path
    if (!path.startsWith('/')) path = `/${path}`
    if (!path.endsWith('/')) path = `${path}/`

    return path
  })

  const parsed = URL.parse(url)
  if (parsed) {
    const foundPathIndex = finalPaths.findIndex(path => parsed.pathname.startsWith(path))

    if (foundPathIndex > -1) {
      const finalPath = finalPaths[foundPathIndex]
      const path = paths[foundPathIndex]

      const slug = parsed.pathname.replace(finalPath, '')
      return resolve(process.cwd(), path, `${slug}.mdx`)
    }
  }

  throw new Error(`Path(s) ${finalPaths.join(', ')} were not found on "${url}" url.`)
}

export const getFileContent = (path: string) => readFile(path, { encoding: 'utf-8' })
