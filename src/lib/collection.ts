interface JsonContext {
  keys(): string[]
  (path: string): unknown
}

declare global {
  namespace NodeJS {
    interface Require {
      context(directory: string, recursive: boolean, pattern: RegExp): JsonContext
    }
  }
}

/** Bundle the CMS files in a stable order, using each filename as its ID. */
export function collection<T>(files: JsonContext): Record<string, T> {
  return Object.fromEntries(
    files.keys().sort().map((key) => [key.slice(2, -5), files(key) as T]),
  )
}
