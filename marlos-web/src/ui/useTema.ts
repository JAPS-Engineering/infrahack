/* Tema de la página: lo elegido (guardado) o, si nunca se eligió, el del sistema y sus cambios. */
import { useCallback, useEffect, useState } from 'react'
import { almacenLocal, alternarTema, CONSULTA_OSCURO, esTema, EVENTO_TEMA, guardarTema, leerGuardado, temaInicial, type Tema } from './tema'

function inicial() {
  return temaInicial(document.documentElement.dataset.tema, leerGuardado(almacenLocal()), window.matchMedia(CONSULTA_OSCURO).matches)
}

export function useTema(): { tema: Tema; alternar: () => void } {
  const [estado, setEstado] = useState(inicial)

  // sin elección, el tema acompaña al sistema (tokens.css ya lo pinta; aquí solo se sigue para el icono)
  useEffect(() => {
    if (estado.elegido) return
    const mq = window.matchMedia(CONSULTA_OSCURO)
    const alSistema = () => setEstado({ tema: mq.matches ? 'oscuro' : 'claro', elegido: false })
    mq.addEventListener('change', alSistema)
    return () => mq.removeEventListener('change', alSistema)
  }, [estado.elegido])

  // otra instancia del botón pudo cambiarlo
  useEffect(() => {
    const alTema = () => {
      const t = document.documentElement.dataset.tema
      if (esTema(t)) setEstado((p) => (p.tema === t && p.elegido ? p : { tema: t, elegido: true }))
    }
    window.addEventListener(EVENTO_TEMA, alTema)
    return () => window.removeEventListener(EVENTO_TEMA, alTema)
  }, [])

  const alternar = useCallback(() => {
    const nuevo = alternarTema(estado.tema)
    document.documentElement.dataset.tema = nuevo
    guardarTema(almacenLocal(), nuevo)
    setEstado({ tema: nuevo, elegido: true })
    window.dispatchEvent(new Event(EVENTO_TEMA))
  }, [estado.tema])

  return { tema: estado.tema, alternar }
}
