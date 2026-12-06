export const clases = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')
