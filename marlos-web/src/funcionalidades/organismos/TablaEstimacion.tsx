import type { Estimacion } from '../../api/tipos'
import { formato } from '../proyecto/caratula'
import estilos from './TablaEstimacion.module.css'

const porConfirmar = <i className={estilos.tenue}>por confirmar</i>

/** Agentes, tokens y minutos estimados; "calculando" mientras responde /estimar. */
export function TablaEstimacion({ est, calculando, error }: { est: Estimacion | null; calculando: boolean; error: string | null }) {
  const valor = (v: number | undefined, f: (n: number) => string) =>
    calculando ? <i className={estilos.tenue}>calculando</i> : v == null ? porConfirmar : f(v)
  return (
    <div className={estilos.caja} aria-live="polite" aria-busy={calculando}>
      <dl>
        <div><dt>Agentes</dt><dd className={estilos.grande}>{valor(est?.agentes, (n) => formato.format(n))}</dd></div>
        <div><dt>Tokens estimados</dt><dd>{valor(est?.tokens, (n) => (n ? formato.format(n) : '0, sin modelo'))}</dd></div>
        <div><dt>Minutos estimados</dt><dd>{valor(est?.minutos, (n) => n.toLocaleString('es-CL', { maximumFractionDigits: 1 }))}</dd></div>
      </dl>
      <p className={estilos.nota}>{error ? `No se pudo estimar: ${error}` : 'La estimación se recalcula al cambiar organismos o motor.'}</p>
    </div>
  )
}
