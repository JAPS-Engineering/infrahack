import { useId, useState, type FormEvent } from 'react'
import { api, ErrorApi } from '../../api/cliente'
import type { ProyectoBase } from '../../api/tipos'
import { Boton } from '../../ui'
import estilos from './FormSeia.module.css'

interface Props { existentes: ProyectoBase[]; alCrear: (proyecto: string) => void }

/** Proyecto desde un expediente del SEIA ya descargado, con la opción de correr a ciegas. */
export function FormSeia({ existentes, alCrear }: Props) {
  const [id, setId] = useState('')
  const [ciego, setCiego] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const uid = useId()
  const limpio = id.trim()
  const ya = existentes.find((p) => p.seia_id === limpio)

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    setAviso(null)
    if (!/^\d{10}$/.test(limpio)) { setError('El id tiene 10 dígitos; revisa el número que sigue a id_expediente.'); return }
    if (ya) { alCrear(ya.id); return }
    setError(null); setEnviando(true)
    try {
      alCrear((await api.crearDesdeSeia(limpio, ciego)).proyecto)
    } catch (err) {
      if (err instanceof ErrorApi && err.estado === 422) {
        setAviso(ciego ? 'Este expediente no está descargado; a ciegas necesita los oficios en el disco.'
          : 'Este expediente no está descargado en el disco.')
      } else setError((err as Error).message)
    } finally { setEnviando(false) }
  }

  return (
    <form className={estilos.form} onSubmit={enviar} noValidate>
      <p className={estilos.rotulo}>O desde el SEIA</p>
      <h2 className={estilos.titulo}>Usa un expediente ya descargado</h2>
      <label htmlFor={`${uid}-id`} className={estilos.etiqueta}>Id del expediente</label>
      <input id={`${uid}-id`} className={estilos.campo} inputMode="numeric" autoComplete="off" placeholder="2149563100"
        value={id} onChange={(e) => { setId(e.target.value); setError(null) }}
        aria-invalid={error ? true : undefined} aria-describedby={`${uid}-ayuda${error ? ` ${uid}-error` : ''}`} />
      <p id={`${uid}-ayuda`} className={estilos.ayuda}>Es el número que sigue a id_expediente en la dirección del expediente en seia.sea.gob.cl.</p>
      {error && <p id={`${uid}-error`} className={estilos.error} role="alert">{error}</p>}
      <label className={estilos.casilla}>
        <input type="checkbox" checked={ciego} onChange={(e) => setCiego(e.target.checked)} aria-describedby={`${uid}-ciego`} />
        <span><b>Correr a ciegas</b>
          <span id={`${uid}-ciego`}>Oculta los oficios y el ICSARA real del expediente para compararlos al final con lo que encuentre Marlos.</span>
        </span>
      </label>
      {aviso && <p className={estilos.aviso} role="alert">{aviso}</p>}
      <Boton type="submit" variante="primario" tamano="grande" ancho disabled={enviando} aria-busy={enviando}>
        {ya ? 'Abrir el proyecto' : 'Crear proyecto'}
      </Boton>
      {ya && <p className={estilos.ayuda}>Este expediente ya es un proyecto: se abre tal como quedó.</p>}
    </form>
  )
}
