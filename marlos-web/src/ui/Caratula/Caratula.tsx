import type { ReactNode } from 'react'
import { clases } from '../clases'
import estilos from './Caratula.module.css'

export interface CeldaCaratula { rotulo: string; valor: ReactNode; cifra?: boolean; ancho?: boolean; tono?: 'faltante' | 'hallazgo' }

interface Props { antetitulo: string; titulo: string; celdas: CeldaCaratula[]; pie?: ReactNode; tono?: 'hallazgo' }

/** Cajetín de plano: título y celdas con filetes; cifras en peso 500. */
export function Caratula({ antetitulo, titulo, celdas, pie, tono }: Props) {
  return (
    <section className={estilos.caratula} aria-label={`Carátula: ${titulo}`}>
      <div className={estilos.titulo}>
        <span className={clases(estilos.ante, tono === 'hallazgo' && estilos.anteHallazgo)}>{antetitulo}</span>
        <h2 className={estilos.nombre}>{titulo}</h2>
      </div>
      <dl className={estilos.celdas}>
        {celdas.map((c) => (
          <div key={c.rotulo} className={clases(c.ancho && estilos.ancho)}>
            <dt>{c.rotulo}</dt>
            <dd className={clases(c.cifra && estilos.cifra, c.tono && estilos[c.tono])}>{c.valor}</dd>
          </div>
        ))}
      </dl>
      {pie && <div className={estilos.pie}>{pie}</div>}
    </section>
  )
}
