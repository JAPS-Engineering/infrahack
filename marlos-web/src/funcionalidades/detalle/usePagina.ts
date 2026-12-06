import { useEffect, useState } from 'react'
import { api } from '../../api/cliente'

export function usePagina(p: string, doc: string, n: number): { texto: string | null; error: string | null; cargando: boolean } {
  const [r, setR] = useState<{ clave: string; texto: string | null; error: string | null }>({ clave: '', texto: null, error: null })
  const clave = `${doc}/${n}`
  useEffect(() => {
    let vivo = true
    api.pagina(p, doc, n).then((texto) => vivo && setR({ clave, texto, error: null }))
      .catch((e: Error) => vivo && setR({ clave, texto: null, error: e.message }))
    return () => { vivo = false }
  }, [p, doc, n, clave])
  return { texto: r.clave === clave ? r.texto : null, error: r.clave === clave ? r.error : null, cargando: r.clave !== clave }
}
