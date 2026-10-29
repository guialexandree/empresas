export const snake = (key: string) =>
  key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)
export const camel = (key: string) =>
  key.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase())
export const toSnake = (data: object) =>
  Object.fromEntries(
    Object.entries(data).map(([key, value]) => [snake(key), value]),
  )
export const toCamel = (data: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(data).map(([key, value]) => [camel(key), value]),
  )
