import { memo, type CSSProperties } from 'react'
import type { Hallazgo } from '../../api/tipos'
import { nombreCapitulo, nombreTipo } from '../../dominio/capitulos'
import { numeroHallazgo } from '../../dominio/revision'
import { etiquetaPas, textoLegible } from '../../dominio/textos'
import { Gravedad, PuntoOrganismo, clases } from '../../ui'
import { Cita } from './Cita'
import estilos from './FichaProblema.module.css'

interface Props {
  h: Hallazgo
  activa?: boolean
  edad?: number | null
  sinCitas?: boolean
  alAbrir: (h: Hallazgo, cita?: number) => void
}

const MAX_CITAS = 2

function lineaConfianza(h: Hallazgo): string | null {
  const malas = h.citas.filter((c) => !c.verificada).length
  if (!malas) return null
  if (malas === h.citas.length) return `Confianza baja: ${h.citas.length === 1 ? 'su cita no se pudo' : 'ninguna de sus citas se pudo'} verificar.`
  return `Confianza media: ${malas === 1 ? 'una' : malas} de sus ${h.citas.length} citas no se pudo verificar.`
}

/** Ficha de oficio (DESIGN.md 5.1): gravedad, organismo, capítulo, número, observación y citas. */
export const FichaProblema = memo(function FichaProblema({ h, activa, edad, sinCitas, alAbrir }: Props) {
  const n = numeroHallazgo(h)
  const lugar = h.pas ? etiquetaPas(h.pas) : nombreCapitulo(h.capitulo_icsara)
  const obs = textoLegible(h.observacion)
  const citas = sinCitas ? [] : h.citas.slice(0, MAX_CITAS)
  const confianza = lineaConfianza(h)
  return (
    <li className={clases(estilos.prob, activa && estilos.activa, edad != null && estilos.nueva)}
      style={edad != null ? ({ '--edad': `${-edad}ms` } as CSSProperties) : undefined} data-hallazgo={h.id}>
      <button type="button" className={estilos.abrir} onClick={() => alAbrir(h)} aria-current={activa ? 'true' : undefined}
        aria-label={`Problema N.º ${n}, gravedad ${h.gravedad}, ${h.entidad}, ${lugar}. ${obs}`}>
        <span className={estilos.meta} aria-hidden="true">
          <span className={estilos.metaIzq}>
            <Gravedad valor={h.gravedad} />
            <PuntoOrganismo entidad={h.entidad} />
            <span className={estilos.cap}>{lugar}</span>
          </span>
          <span className={estilos.numero}>N.º {n}</span>
        </span>
        <span className={estilos.obs} aria-hidden="true">{obs}</span>
      </button>
      {citas.map((c, i) => <Cita key={i} cita={c} alAbrir={() => alAbrir(h, i)} />)}
      {!sinCitas && h.citas.length > MAX_CITAS && (
        <p className={estilos.mas}>{h.citas.length - MAX_CITAS} {h.citas.length - MAX_CITAS === 1 ? 'cita más' : 'citas más'} en el detalle</p>
      )}
      {!sinCitas && h.citas.length === 0 && <p className={estilos.mas}>Sin citas: {nombreTipo(h.tipo)} sin texto del EIA que la respalde.</p>}
      {confianza && !sinCitas && <p className={estilos.confianza}>{confianza}</p>}
    </li>
  )
})
