import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../../api/cliente'
import type { ProyectoBase } from '../../api/tipos'
import { BarraSuperior } from '../../cascara/BarraSuperior'
import { Cascara } from '../../cascara/Cascara'
import type { Navegar } from '../../rutas/tipos'
import { FormSeia } from './FormSeia'
import { ListaProyectos } from './ListaProyectos'
import { ListaSubida } from './ListaSubida'
import { MesaDeCarga } from './MesaDeCarga'
import { PanelSubida } from './PanelSubida'
import { useSubida } from './useSubida'

const nombreDesde = (archivos: File[]) => archivos[0]?.name.replace(/\.(pdf|zip)$/i, '').replace(/[_-]+/g, ' ').trim() ?? ''

/** Momento 1: proyectos, mesa de carga y expediente del SEIA. */
export function PantallaInicio({ navegar }: { navegar: Navegar }) {
  const alListo = useCallback((p: string) => navegar({ pantalla: 'entrelazado', p }), [navegar])
  const subida = useSubida(alListo)
  const [nombre, setNombre] = useState('')
  const [existentes, setExistentes] = useState<ProyectoBase[]>([])
  const otraEntrada = useRef<HTMLInputElement>(null)
  useEffect(() => { api.proyectos().then(setExistentes).catch(() => setExistentes([])) }, [])
  const hay = subida.archivos.length > 0

  const agregar = (lista: FileList) => {
    if (!nombre) setNombre(nombreDesde([...lista]))
    subida.agregar(lista)
  }

  return (
    <Cascara barra={<BarraSuperior paso={1} nombre={hay ? nombre || 'Proyecto nuevo' : undefined}
      subtitulo={hay ? 'Proyecto nuevo, desde archivos' : undefined} />}
      movil="apilado" etiquetaIzq="Proyectos" etiquetaDer={hay ? 'Datos del proyecto' : 'Desde el SEIA'}
      izquierda={<ListaProyectos />}
      centro={
        <MesaDeCarga alSoltar={agregar} conArchivos={hay}>
          <ListaSubida titulo={nombre} archivos={subida.archivos} subiendo={subida.subiendo} alQuitar={subida.quitar}
            alReintentar={() => void subida.subir(nombre)} />
        </MesaDeCarga>
      }
      derecha={
        <>
          {hay ? (
            <PanelSubida nombre={nombre} alNombre={setNombre} archivos={subida.archivos} subiendo={subida.subiendo} error={subida.error}
              alEntrelazar={() => void subida.subir(nombre.trim())} alAgregar={() => otraEntrada.current?.click()} />
          ) : (
            <FormSeia existentes={existentes} alCrear={(p) => navegar({ pantalla: 'proyecto', p })} />
          )}
          <input ref={otraEntrada} type="file" multiple accept=".pdf,.zip" className="sr" tabIndex={-1} aria-hidden="true"
            onChange={(e) => { if (e.target.files?.length) agregar(e.target.files); e.target.value = '' }} />
        </>
      } />
  )
}
