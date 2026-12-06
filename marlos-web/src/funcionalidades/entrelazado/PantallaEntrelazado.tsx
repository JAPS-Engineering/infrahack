import { useEffect, useMemo, useState } from 'react'
import { BarraSuperior } from '../../cascara/BarraSuperior'
import { Cascara } from '../../cascara/Cascara'
import { Franja } from '../../cascara/Franja'
import { faltantesCitados } from '../../dominio/faltantes'
import { filasFases, ingestaLista } from '../../dominio/ingesta'
import type { Navegar } from '../../rutas/tipos'
import { Boton, Caratula, Pista, Rotulo } from '../../ui'
import { EstadoFlotante } from '../grafo/EstadoFlotante'
import { Grafo } from '../grafo/Grafo'
import { LeyendaGrafo } from '../grafo/LeyendaGrafo'
import { antetitulo, celdasBase, subtitulo } from '../proyecto/caratula'
import { HojaInferior } from '../proyecto/HojaInferior'
import { useProyecto } from '../proyecto/useProyecto'
import { Fases } from './Fases'
import { ListaFaltantes } from './ListaFaltantes'
import { UltimasRelaciones } from './UltimasRelaciones'
import { useIngesta } from './useIngesta'
import estilos from './PantallaEntrelazado.module.css'

/** Momento 2: el grafo crece con documento_agregado y enlace_agregado; carátula, fases y faltantes. */
export function PantallaEntrelazado({ p, navegar }: { p: string; navegar: Navegar }) {
  const { proyecto, recargar } = useProyecto(p, false)
  const { estado, conexion } = useIngesta(p)
  const [verFaltantes, setVerFaltantes] = useState(false)
  const lista = ingestaLista(estado)
  useEffect(() => { if (lista) recargar() }, [lista, recargar])

  const nodos = useMemo(() => estado.ordenDocs.map((d) => estado.docs[d]!), [estado.ordenDocs, estado.docs])
  const faltantes = useMemo(() => faltantesCitados(estado.docs, estado.enlaces), [estado.docs, estado.enlaces])
  const filas = filasFases(estado, proyecto?.origen ?? 'seia')
  const totalRel = estado.fases.enlaces?.total ?? 0
  const rel = { hechas: estado.enlaces.length, total: totalRel }
  const docsMesa = nodos.length
  const masCitados = faltantes.slice(0, 3).map((f) => f.doc.anexo).join(', ')
  const irOrganismos = () => navegar({ pantalla: 'organismos', p })

  return (
    <Cascara
      barra={<BarraSuperior paso={2} nombre={proyecto?.nombre} subtitulo={proyecto ? subtitulo(proyecto) : undefined}
        estado={!lista ? <span>Entrelazando</span> : undefined}
        acciones={lista ? <Boton variante="primario" onClick={irOrganismos}>Elegir organismos</Boton> : undefined} />}
      franja={conexion === 'perdida' ? <Franja>Sin conexión con el servidor; reintentando.</Franja>
        : estado.error ? <Franja tono="faltante">La ingesta se detuvo: {estado.error}</Franja> : undefined}
      movil={verFaltantes ? 'der' : 'centro'} etiquetaDer="Documentos faltantes"
      izquierda={
        <>
          {proyecto && <Caratula antetitulo={antetitulo(proyecto)} titulo={proyecto.nombre} celdas={celdasBase(proyecto, lista ? undefined : rel)} />}
          <section className={estilos.bloque} aria-labelledby="t-fases">
            <Rotulo id="t-fases">{lista ? 'Entrelazado' : 'Entrelazando'}</Rotulo>
            <Fases filas={filas} />
          </section>
          <section className={estilos.bloque} aria-labelledby="t-ult">
            <Rotulo id="t-ult">Últimas relaciones</Rotulo>
            <UltimasRelaciones enlaces={estado.enlaces} docs={estado.docs} />
          </section>
        </>
      }
      centro={
        <>
          <div className={estilos.franjaMovil}>
            <p><b>{lista ? 'Entrelazado' : 'Entrelazando'}: relaciones {rel.hechas} de {totalRel || rel.hechas}</b></p>
            <Pista avance={totalRel ? rel.hechas / totalRel : 0} etiqueta="Relaciones encontradas" />
          </div>
          <Grafo proyecto={p} nodos={nodos} enlaces={estado.enlaces} animar recientes={!lista} alElegirDoc={() => undefined}>
            <EstadoFlotante etiqueta="Avance del entrelazado">
              <b>Relaciones {rel.hechas} de {totalRel || rel.hechas}</b><span>{docsMesa} documentos en la mesa</span>
            </EstadoFlotante>
            <LeyendaGrafo abiertaAlInicio />
          </Grafo>
          <HojaInferior>
            <p className={estilos.hojaTexto}><b>Faltan {faltantes.length} anexos</b> que el EIA cita y no vienen en el material.</p>
            {masCitados && <p className={estilos.hojaNota}>Más citados: Anexo {masCitados}.</p>}
            <Boton ancho onClick={() => setVerFaltantes(true)}>Ver los {faltantes.length}</Boton>
            {lista && <Boton variante="primario" ancho onClick={irOrganismos}>Elegir organismos</Boton>}
          </HojaInferior>
        </>
      }
      derecha={
        <>
          <button type="button" className={estilos.volver} onClick={() => setVerFaltantes(false)}>Volver al grafo</button>
          <ListaFaltantes faltantes={faltantes} docs={estado.docs} />
        </>
      } />
  )
}
