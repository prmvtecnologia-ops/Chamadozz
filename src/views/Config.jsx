import { useState } from 'react'
import './Config.css'

export default function Config({ config, onSave, onClearAll }) {
  const [local, setLocal] = useState({ ...config })
  const [saved, setSaved] = useState(false)

  const set = (field, value) => setLocal(prev => ({ ...prev, [field]: value }))

  const handleSave = () => {
    onSave(local)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleClear = () => {
    if (window.confirm('Remover todos os chamados? Não é possível desfazer.')) {
      onClearAll()
    }
  }

  return (
    <div className="config-root">
      <div className="view-header">
        <h1>Configurações</h1>
        <p>Integração Sankhya e preferências do sistema.</p>
      </div>

      <div className="config-card">
        <h3 className="config-card-title">Integração Sankhya</h3>

        <div className="config-row">
          <div className="config-row-info">
            <div className="config-label">Webhook URL</div>
            <div className="config-sub">Endpoint que receberá os eventos de status dos chamados via POST</div>
          </div>
          <input
            type="url"
            className="config-input"
            placeholder="https://sankhya.empresa.com.br/api/chamados"
            value={local.webhookUrl}
            onChange={e => set('webhookUrl', e.target.value)}
          />
        </div>

        <div className="config-divider" />

        <Toggle
          label="Notificar ao aprovar"
          sub="Envia evento ao Sankhya quando o chamado é aprovado"
          checked={local.notificarAprovado}
          onChange={v => set('notificarAprovado', v)}
        />
        <div className="config-divider" />
        <Toggle
          label="Notificar ao rejeitar"
          sub="Envia evento ao Sankhya quando o chamado é rejeitado"
          checked={local.notificarRejeitado}
          onChange={v => set('notificarRejeitado', v)}
        />
        <div className="config-divider" />
        <Toggle
          label="Gerar título financeiro (TGFFIN)"
          sub="Inclui flag no payload para criação automática de título na TGFFIN"
          checked={local.gerarTGFFIN}
          onChange={v => set('gerarTGFFIN', v)}
        />
      </div>

      <div className="config-card">
        <h3 className="config-card-title">Payload enviado ao Sankhya</h3>
        <pre className="payload-preview">{JSON.stringify({
          evento: 'CHAMADO_STATUS',
          id: 'CHM-20260823-4521',
          tipo: 'Reembolso',
          titulo: 'Título da solicitação',
          valor: 1500.00,
          status: 'aprovado',
          solicitante: 'Nome do funcionário',
          aprovador: 'Time Responsável',
          centro_custo: 'Marketing',
          obs: 'Observações opcionais',
          data: '23/08/2026',
          gerar_tgffin: local.gerarTGFFIN,
        }, null, 2)}</pre>
      </div>

      <div className="config-card config-card-danger">
        <h3 className="config-card-title">Dados</h3>
        <div className="config-row">
          <div className="config-row-info">
            <div className="config-label">Limpar todos os chamados</div>
            <div className="config-sub">Remove permanentemente todos os chamados salvos</div>
          </div>
          <button className="btn btn-sm" style={{borderColor:'#EF4444',color:'#EF4444'}} onClick={handleClear}>
            Limpar dados
          </button>
        </div>
      </div>

      <div className="config-actions">
        <button className="btn btn-primary" onClick={handleSave}>
          {saved ? (
            <>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              Configurações salvas!
            </>
          ) : 'Salvar configurações'}
        </button>
      </div>
    </div>
  )
}

function Toggle({ label, sub, checked, onChange }) {
  return (
    <div className="config-row">
      <div className="config-row-info">
        <div className="config-label">{label}</div>
        <div className="config-sub">{sub}</div>
      </div>
      <label className="toggle-wrap" aria-label={label}>
        <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
        <span className="toggle-track">
          <span className="toggle-thumb" />
        </span>
      </label>
    </div>
  )
}
