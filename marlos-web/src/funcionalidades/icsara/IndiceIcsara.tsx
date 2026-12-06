import type { EstadoRevision } from '../../dominio/revision'
import { capitulosConExtra } from '../../dominio/capitulos'
import { nombreEntidad } from '../../dominio/organismos'
import { PuntoOrganismo, Rotulo, clases } from '../../ui'
import estilos from './IndiceIcsara.module.css'

/** Índice por capítulo con su cuenta y cuenta por organismo (de los problemas). */
export function IndiceIcsara({ estado }: { estado: EstadoRevision }) {
  const por = estado.icsara.porCapitulo
  const orgs = new Map<string, number>()
  for (const h of estado.hallazgos) orgs.set(h.entidad, (orgs.get(h.entidad) ?? 0) + 1)
  return (
    <>
      <nav aria-labelledby="t-indice">
        <Rotulo id="t-indice">Índice, por capítulo</Rotulo>
        <ol className={estilos.lista}>
          {capitulosConExtra(Object.keys(por)).map((c, i) => (
            <li key={c.clave} className={clases(!por[c.clave] && estilos.vacio)}>
              <span className={estilos.n}>{i + 1}</span>
              <a href={`#cap-${c.clave}`} onClick={(e) => { e.preventDefault(); document.getElementById(`cap-${c.clave}`)?.scrollIntoView({ block: 'start' }) }}>{c.nombre}</a>
              <b>{por[c.clave] ?? 0}</b>
            </li>
          ))}
        </ol>
      </nav>
      <section className={estilos.bloque} aria-labelledby="t-por-org">
        <Rotulo id="t-por-org" extra="problemas">Por organismo</Rotulo>
        <ul className={estilos.lista}>
          {[...orgs].sort((a, b) => b[1] - a[1]).map(([e, n]) => (
            <li key={e}><PuntoOrganismo entidad={e} texto={nombreEntidad(e)} /><b>{n}</b></li>
          ))}
        </ul>
      </section>
    </>
  )
}
