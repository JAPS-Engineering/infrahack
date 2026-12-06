import { useState } from 'react'
import type { EnlaceApi, Hallazgo } from '../../api/tipos'
import { nombreCapitulo, nombreComponente, nombreTipo } from '../../dominio/capitulos'
import { fichaOrganismo, nombreEntidad, nombreGrupo } from '../../dominio/organismos'
import { numeroHallazgo } from '../../dominio/revision'
import { etiquetaPas, textoLegible } from '../../dominio/textos'
import { Boton, Caratula, Rotulo } from '../../ui'
import { useDocs } from '../proyecto/contextoDocs'
import { Cita } from '../revision/Cita'
import { describirRelaciones } from './relaciones'
import estilos from './FichaDetalle.module.css'

interface Props { h: Hallazgo; enlaces: EnlaceApi[]; motor: string; alAbrirCita: (i: number) => void }

/** Ficha del problema abierto: gravedad, tipo, organismo, agente, capítulo, componente, confianza, citas y relaciones. */
export function FichaDetalle({ h, enlaces, motor, alAbrirCita }: Props) {
  const { nodo } = useDocs()
  const [copiado, setCopiado] = useState(false)
  const verificadas = h.citas.filter((c) => c.verificada).length
  const doc = h.citas.find((c) => c.verificada && c.doc)?.doc ?? null
  const titulo = `${nombreCapitulo(h.capitulo_icsara)}${h.componente && h.componente !== 'general' ? `: ${nombreComponente(h.componente).toLowerCase()}` : ''}`
  const copiar = async () => {
    try { await navigator.clipboard.writeText(h.observacion); setCopiado(true) } catch { setCopiado(false) }
  }
  return (
    <>
      <Rotulo nivel="span">Problema N.º {numeroHallazgo(h)}</Rotulo>
      <Caratula antetitulo={`${h.gravedad}, ${nombreTipo(h.tipo)}`} tono={h.gravedad === 'alta' ? 'hallazgo' : undefined} titulo={titulo}
        celdas={[
          { rotulo: 'Organismo', valor: nombreEntidad(h.entidad) },
          { rotulo: 'Agente', valor: `${fichaOrganismo(h.entidad).sigla}, ${nombreGrupo(h.grupo)}, ${motor}` },
          { rotulo: 'Capítulo ICSARA', valor: h.pas ? etiquetaPas(h.pas) : nombreCapitulo(h.capitulo_icsara) },
          { rotulo: 'Componente', valor: nombreComponente(h.componente) || 'por confirmar' },
          { rotulo: 'Confianza', valor: h.confianza.charAt(0).toUpperCase() + h.confianza.slice(1) },
          { rotulo: 'Citas', valor: `${verificadas} de ${h.citas.length} ${verificadas === 1 ? 'verificada' : 'verificadas'}` },
        ]} />
      <section className={estilos.bloque} aria-labelledby="t-obs">
        <Rotulo id="t-obs">Observación</Rotulo>
        <p className={estilos.obs}>{textoLegible(h.observacion)}</p>
        {h.citas.map((c, i) => <Cita key={i} cita={c} alAbrir={() => alAbrirCita(i)} />)}
      </section>
      {doc && nodo(doc) && (
        <section className={estilos.bloque} aria-labelledby="t-grafo">
          <Rotulo id="t-grafo">El documento en el grafo</Rotulo>
          <p className={estilos.texto}>{describirRelaciones(doc, nodo, enlaces)}</p>
        </section>
      )}
      <div className={estilos.acciones}>
        <Boton ancho onClick={() => void copiar()}>{copiado ? 'Observación copiada' : 'Copiar observación'}</Boton>
      </div>
    </>
  )
}
