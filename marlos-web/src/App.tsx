import { PantallaCorrida } from './funcionalidades/corrida/PantallaCorrida'
import { PantallaEntrelazado } from './funcionalidades/entrelazado/PantallaEntrelazado'
import { PantallaInicio } from './funcionalidades/inicio/PantallaInicio'
import { PantallaOrganismos } from './funcionalidades/organismos/PantallaOrganismos'
import { ResolverProyecto } from './funcionalidades/proyecto/ResolverProyecto'
import { useRuta } from './rutas/useRuta'

export function App() {
  const [ruta, navegar] = useRuta()
  const demo = import.meta.env.VITE_ARGOS_DEMO
  if (demo && (ruta.pantalla !== 'corrida' || ruta.p !== demo)) {
    return <ResolverProyecto p={demo} navegar={navegar} soloLectura />
  }
  switch (ruta.pantalla) {
    case 'inicio': return <PantallaInicio navegar={navegar} />
    case 'proyecto': return <ResolverProyecto p={ruta.p} navegar={navegar} />
    case 'entrelazado': return <PantallaEntrelazado key={ruta.p} p={ruta.p} navegar={navegar} />
    case 'organismos': return <PantallaOrganismos key={ruta.p} p={ruta.p} navegar={navegar} />
    case 'corrida': return <PantallaCorrida key={`${ruta.p}/${ruta.c}/${ruta.ritmo}`} ruta={ruta} navegar={navegar} />
  }
}
