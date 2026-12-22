import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { useEffect, useState, type ReactNode } from 'react'
import { api, type ConfigDT, type EstadoCorrida, type EstadoDT } from './api'
import Objetivos from './pages/Objetivos'
import Guia from './pages/Guia'
import RedTuringLista from './pages/RedTuringLista'
import RedTuringDetalle from './pages/RedTuringDetalle'
import RedTuringNueva from './pages/RedTuringNueva'
import RedTuringLive from './pages/RedTuringLive'
import DeepTeamLista from './pages/DeepTeamLista'
import DeepTeamDetalle from './pages/DeepTeamDetalle'
import DeepTeamNueva from './pages/DeepTeamNueva'
import DeepTeamEstado from './pages/DeepTeamEstado'

// Iconos en línea (trazo, 24×24, heredan currentColor) para no cargar una librería
// de iconos entera en un dashboard de nueve rutas.
const ICONOS: Record<string, ReactNode> = {
  guia: <><path d="M12 6.6S9.5 4.6 4 5.1v13c5.5-.5 8 1.5 8 1.5s2.5-2 8-1.5v-13c-5.5-.5-8 1.5-8 1.5Z" /><path d="M12 6.6v13" /></>,
  objetivos: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="2.6" /><path d="M12 2v2.6M12 19.4V22M2 12h2.6M19.4 12H22" /></>,
  lista: <path d="M4 7h16M4 12h16M4 17h10" />,
  nueva: <><circle cx="12" cy="12" r="8" /><path d="M12 8.4v7.2M8.4 12h7.2" /></>,
  escudo: <path d="M12 3l7 3v5.8c0 4-3 6.7-7 8.2-4-1.5-7-4.2-7-8.2V6l7-3Z" />,
}

function Icono({ n }: { n: string }) {
  return <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">{ICONOS[n]}</svg>
}

export default function App() {
  // La barra lateral muestra si hay algo corriendo en cualquiera de los dos motores.
  const [rt, setRt] = useState<EstadoCorrida | null>(null)
  const [dt, setDt] = useState<EstadoDT | null>(null)
  const [equipo, setEquipo] = useState('LLM Red Teaming Framework')
  useEffect(() => { api.get<ConfigDT>('/api/deepteam/config').then(c => c.equipo && setEquipo(c.equipo)).catch(() => undefined) }, [])
  useEffect(() => {
    let vivo = true
    const tick = async () => {
      try {
        const [a, b] = await Promise.all([api.get<EstadoCorrida | null>('/api/redturing/corrida-activa'), api.get<EstadoDT | null>('/api/deepteam/estado')])
        if (vivo) { setRt(a); setDt(b) }
      } catch { /* backend apagado: la UI lo dirá en cada página */ }
    }
    tick()
    const t = setInterval(tick, 3000)
    return () => { vivo = false; clearInterval(t) }
  }, [])

  return (
    <div className="app">
      <aside className="lateral">
        <div className="marca">
          <div className="logo">SL</div>
          <div className="marca-txt">
            <h1>Seguridad LLM</h1>
            <p>{equipo}</p>
          </div>
        </div>

        <nav>
          <div className="nav-grupo">
            <h2>Inicio</h2>
            <NavLink to="/guia"><Icono n="guia" />Guía de uso</NavLink>
            <NavLink to="/objetivos"><Icono n="objetivos" />Objetivos<span className="sec">agentes a probar</span></NavLink>
          </div>

          <div className="nav-grupo rt">
            <h2><span className="punto" />Red Turing</h2>
            <p className="nav-desc">Corpus fijo, veredictos determinísticos. Regresión.</p>
            <NavLink to="/redturing" end><Icono n="lista" />Corridas</NavLink>
            <NavLink to="/redturing/nueva"><Icono n="nueva" />Nueva corrida</NavLink>
            {rt?.activa && <NavLink to="/redturing/live" className="viva"><i /> En curso <span className="cuenta">{rt.completados}/{rt.total}</span></NavLink>}
          </div>

          <div className="nav-grupo dt">
            <h2><span className="punto" />DeepTeam</h2>
            <p className="nav-desc">Ataques generados por un LLM adversario, juzgados por otro. Exploración.</p>
            <NavLink to="/deepteam" end><Icono n="lista" />Evaluaciones</NavLink>
            <NavLink to="/deepteam/nueva"><Icono n="nueva" />Nueva evaluación</NavLink>
            {dt?.activa && <NavLink to="/deepteam/estado" className="viva"><i /> En curso <span className="cuenta">{dt.llamadas_al_agente}/{dt.total_estimado}</span></NavLink>}
          </div>
        </nav>

        <footer className="lateral-pie">
          <Icono n="escudo" />
          <span>Solo localhost. Los informes contienen los payloads que atravesaron tus defensas.</span>
        </footer>
      </aside>

      <main>
        <Routes>
          <Route path="/" element={<Navigate to="/guia" replace />} />
          <Route path="/guia" element={<Guia />} />
          <Route path="/objetivos" element={<Objetivos />} />
          <Route path="/redturing" element={<RedTuringLista />} />
          <Route path="/redturing/corrida/:archivo" element={<RedTuringDetalle />} />
          <Route path="/redturing/nueva" element={<RedTuringNueva />} />
          <Route path="/redturing/live" element={<RedTuringLive />} />
          <Route path="/deepteam" element={<DeepTeamLista />} />
          <Route path="/deepteam/evaluacion/:archivo" element={<DeepTeamDetalle />} />
          <Route path="/deepteam/nueva" element={<DeepTeamNueva />} />
          <Route path="/deepteam/estado" element={<DeepTeamEstado />} />
          <Route path="*" element={<Navigate to="/redturing" replace />} />
        </Routes>
      </main>
    </div>
  )
}
