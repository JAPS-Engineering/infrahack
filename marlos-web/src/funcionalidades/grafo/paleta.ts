/* La escena lee los tokens del contenedor: un cambio de tema o de paleta llega también al canvas. */
export interface Paleta {
  lienzo: string; superficie: string; tinta: string; tinta2: string; tinta3: string; linea: string; lineaFuerte: string
  hallazgo: string; sobreHallazgo: string; faltante: string; faltanteSuave: string; foco: string; anilloBurbuja: string
  sobreOrganismo: string; fuente: string
  organismo: (token: string) => string
}

export function leerPaleta(el: HTMLElement): Paleta {
  const cs = getComputedStyle(el)
  const v = (n: string) => cs.getPropertyValue(n).trim()
  const cache = new Map<string, string>()
  return {
    lienzo: v('--lienzo'), superficie: v('--superficie'), tinta: v('--tinta'), tinta2: v('--tinta-2'), tinta3: v('--tinta-3'),
    linea: v('--linea'), lineaFuerte: v('--linea-fuerte'), hallazgo: v('--hallazgo'), sobreHallazgo: v('--sobre-hallazgo'),
    faltante: v('--faltante'), faltanteSuave: v('--faltante-suave'), foco: v('--foco'), anilloBurbuja: v('--anillo-burbuja'),
    sobreOrganismo: v('--sobre-organismo'), fuente: v('--f-ui') || 'sans-serif',
    organismo: (token) => {
      if (!cache.has(token)) cache.set(token, v(token) || v('--o-otro'))
      return cache.get(token)!
    },
  }
}
