import type { Corrida, Proyecto } from '../../api/tipos'
import type { EstadoRevision } from '../../dominio/revision'
import { Caratula, Rotulo } from '../../ui'
import { formato } from '../proyecto/caratula'
import estilos from './IzqComparacion.module.css'

const porConfirmar = <i>por confirmar</i>

export function IzqComparacion({ corrida, estado, nombreMotor, proyecto }: { corrida: Corrida | null; estado: EstadoRevision; nombreMotor: string; proyecto: Proyecto }) {
  const tokens = estado.uso?.tokens ?? (corrida?.uso ? (corrida.uso.tokens_entrada ?? 0) + (corrida.uso.tokens_salida ?? 0) : null)
  return (
    <>
      <Caratula antetitulo={`Corrida ${estado.estado === 'terminada' ? 'terminada' : 'en curso'}${proyecto.ciego ? ', a ciegas' : ''}`} titulo={proyecto.nombre}
        celdas={[
          { rotulo: 'Motor', valor: nombreMotor }, { rotulo: 'Agentes', valor: corrida?.agentes ?? estado.totalAgentes ?? porConfirmar },
          { rotulo: 'Problemas', valor: formato.format(estado.hallazgos.length) },
          { rotulo: 'Tokens', valor: tokens != null ? formato.format(tokens) : porConfirmar },
        ]} />
      <section className={estilos.bloque} aria-labelledby="t-mide">
        <Rotulo id="t-mide">Cómo se mide</Rotulo>
        <p className={estilos.texto}><b>Cobertura</b>: de las observaciones reales, cuántas encontró Marlos; una completa vale 1 y una parcial 0,5.</p>
        <p className={estilos.texto}><b>Precisión útil</b>: de lo que dijo Marlos, cuánto coincide con lo real, lo anticipa una ronda posterior o es
          válido aunque nadie lo pidió.</p>
        <p className={estilos.texto}>Las juzga un modelo comparando cada oficio simulado con el real; los números se pueden revisar uno por uno a la derecha.</p>
      </section>
    </>
  )
}
