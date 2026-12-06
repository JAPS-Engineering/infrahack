import { useEffect, useState } from 'react'
import { api } from '../../api/cliente'
import type { ProyectoBase } from '../../api/tipos'
import { Rotulo } from '../../ui'
import estilos from './ListaProyectos.module.css'

export function ListaProyectos() {
  const [proyectos, setProyectos] = useState<ProyectoBase[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => { api.proyectos().then(setProyectos).catch((e: Error) => setError(e.message)) }, [])
  return (
    <section aria-labelledby="titulo-proyectos">
      <Rotulo id="titulo-proyectos" extra={proyectos?.length ? `${proyectos.length}` : undefined}>Proyectos</Rotulo>
      {error && <p className={estilos.vacio} role="alert">No se pudo leer la lista: {error}</p>}
      {proyectos?.length === 0 && (
        <div className={estilos.vacio}>
          <p className={estilos.vacioTitulo}>Aún no hay proyectos.</p>
          <p>Cada EIA que subas queda aquí con su grafo, sus revisiones y su ICSARA.</p>
        </div>
      )}
      {!!proyectos?.length && (
        <ul className={estilos.lista}>
          {proyectos.map((p) => (
            <li key={p.id}>
              <a href={`#/p/${encodeURIComponent(p.id)}`}>
                <b>{p.nombre}</b>
                <span>{p.seia_id ? `Expediente ${p.seia_id}${p.ciego ? ', a ciegas' : ''}` : 'Material subido'}</span>
                <span className={estilos.estado}>{p.estado === 'lista'
                  ? `${p.resumen?.documentos ?? 0} documentos, ${p.resumen?.faltantes ?? 0} faltantes` : 'Entrelazándose'}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
