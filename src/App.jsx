import { useState, useEffect, useCallback } from 'react'
import Pipeline from './views/Pipeline.jsx'
import NovoChamado from './views/NovoChamado.jsx'
import Config from './views/Config.jsx'
import Modal from './components/Modal.jsx'
import './App.css'

const STORAGE_KEY = 'eduzz-chamados-v2'
const CONFIG_KEY  = 'eduzz-config-v1'

const DEFAULT_CONFIG = {
  webhookUrl: '',
  notificarAprovado: true,
  notificarRejeitado: true,
  gerarTGFFIN: true,
}

function genId() {
  const d = new Date()
  const dt = `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`
  return `CHM-${dt}-${Math.floor(1000 + Math.random() * 8999)}`
}

export default function App() {
  const [view, setView]         = useState('pipeline')
  const [chamados, setChamados] = useState([])
  const [config, setConfig]     = useState(DEFAULT_CONFIG)
  const [modalId, setModalId]   = useState(null)
  const [syncState, setSyncState] = useState('idle') // idle | syncing | done

  // Carrega do localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) setChamados(JSON.parse(saved))
      const cfg = localStorage.getItem(CONFIG_KEY)
      if (cfg) setConfig(prev => ({ ...prev, ...JSON.parse(cfg) }))
    } catch (_) {}
  }, [])

  // Salva chamados
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(chamados)) } catch (_) {}
  }, [chamados])

  // Salva config
  const saveConfig = useCallback((cfg) => {
    setConfig(cfg)
    try { localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg)) } catch (_) {}
  }, [])

  const notifySankhya = useCallback(async (chamado) => {
    if (!config.webhookUrl) return
    const shouldNotify =
      (chamado.status === 'aprovado'  && config.notificarAprovado) ||
      (chamado.status === 'rejeitado' && config.notificarRejeitado)
    if (!shouldNotify) return

    const payload = {
      evento: 'CHAMADO_STATUS',
      id: chamado.id,
      tipo: chamado.tipo,
      titulo: chamado.titulo,
      valor: chamado.valor,
      status: chamado.status,
      solicitante: chamado.solicitante,
      aprovador: chamado.aprovador,
      centro_custo: chamado.centroCusto || '',
      obs: chamado.obs || '',
      data: chamado.data,
      gerar_tgffin: config.gerarTGFFIN,
    }

    try {
      await fetch(config.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      return true
    } catch (_) {
      return false
    }
  }, [config])

  const addChamado = useCallback((data) => {
    const novo = {
      id: genId(),
      ...data,
      status: 'aguardando',
      sankhya: false,
      data: new Date().toLocaleDateString('pt-BR'),
      criadoEm: new Date().toISOString(),
    }
    setChamados(prev => [novo, ...prev])
    setView('pipeline')
  }, [])

  const setStatus = useCallback(async (id, status) => {
    let updated
    setChamados(prev => {
      const next = prev.map(c => c.id === id ? { ...c, status } : c)
      updated = next.find(c => c.id === id)
      return next
    })
    if (updated) {
      const ok = await notifySankhya({ ...updated, status })
      if (ok) {
        setChamados(prev => prev.map(c => c.id === id ? { ...c, sankhya: true } : c))
      }
    }
  }, [notifySankhya])

  const deleteChamado = useCallback((id) => {
    setChamados(prev => prev.filter(c => c.id !== id))
    setModalId(null)
  }, [])

  const clearAll = useCallback(() => {
    setChamados([])
  }, [])

  const handleSync = useCallback(async () => {
    setSyncState('syncing')
    await new Promise(r => setTimeout(r, 1200))
    setSyncState('done')
    setTimeout(() => setSyncState('idle'), 2000)
  }, [])

  const modalChamado = modalId ? chamados.find(c => c.id === modalId) : null

  return (
    <div className="app-root">
      <header className="topbar">
        <div className="topbar-left">
          <div className="logo-badge">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="9" y1="13" x2="15" y2="13"/>
              <line x1="9" y1="17" x2="15" y2="17"/>
            </svg>
          </div>
          <span className="brand-name">Chamados <span className="brand-sub">· Eduzz</span></span>
        </div>
        <div className="topbar-right">
          <button
            className={`btn btn-ghost btn-sm ${syncState === 'syncing' ? 'spinning' : ''}`}
            onClick={handleSync}
            title="Sincronizar com Sankhya"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={syncState === 'syncing' ? 'spin' : ''}>
              <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
            </svg>
            {syncState === 'syncing' ? 'Sincronizando…' : syncState === 'done' ? 'Sincronizado!' : 'Sankhya'}
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => setView('novo')}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Novo chamado
          </button>
        </div>
      </header>

      <nav className="nav">
        {[
          { id: 'pipeline', label: 'Pipeline' },
          { id: 'novo',     label: 'Novo chamado' },
          { id: 'config',   label: 'Configurações' },
        ].map(n => (
          <button
            key={n.id}
            className={`nav-btn ${view === n.id ? 'active' : ''}`}
            onClick={() => setView(n.id)}
          >
            {n.label}
          </button>
        ))}
        <div className="nav-spacer" />
        <span className="chamados-count">{chamados.length} chamado{chamados.length !== 1 ? 's' : ''}</span>
      </nav>

      <main className="main-content">
        {view === 'pipeline' && (
          <Pipeline chamados={chamados} onOpenModal={setModalId} />
        )}
        {view === 'novo' && (
          <NovoChamado onSubmit={addChamado} onCancel={() => setView('pipeline')} />
        )}
        {view === 'config' && (
          <Config config={config} onSave={saveConfig} onClearAll={clearAll} />
        )}
      </main>

      {modalChamado && (
        <Modal
          chamado={modalChamado}
          onClose={() => setModalId(null)}
          onSetStatus={setStatus}
          onDelete={deleteChamado}
        />
      )}
    </div>
  )
}
