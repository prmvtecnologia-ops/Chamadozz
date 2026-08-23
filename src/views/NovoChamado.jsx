import { useState } from 'react'
import './NovoChamado.css'

const TIPOS = [
  {
    categoria: 'Viagem',
    desc: 'Solicitações relacionadas a viagens corporativas',
    itens: [
      { id: 'Viagem', nome: 'Viagem', desc: 'Transporte, hospedagem e refeições em uma única solicitação', icon: '✈️' },
    ],
  },
  {
    categoria: 'Financeiro',
    desc: 'Pagamentos e reembolsos',
    itens: [
      { id: 'Reembolso', nome: 'Reembolso', desc: 'Despesas reembolsáveis (viagens, materiais, etc.)', icon: '🧾' },
      { id: 'Pagamento', nome: 'Solicitação de pagamento', desc: 'Pagamentos a fornecedores e serviços', icon: '💳' },
    ],
  },
]

const APROVADORES = ['Time Responsável', 'Diretor', 'Financeiro', 'RH', 'CEO']

export default function NovoChamado({ onSubmit, onCancel }) {
  const [tipo, setTipo] = useState(null)
  const [form, setForm] = useState({
    titulo: '', valor: '', solicitante: '', aprovador: '', centroCusto: '', obs: ''
  })
  const [errors, setErrors] = useState({})

  const set = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!tipo)                    e.tipo    = 'Selecione o tipo de chamado.'
    if (!form.titulo.trim())      e.titulo  = 'Informe um título.'
    if (!form.valor || isNaN(parseFloat(form.valor)) || parseFloat(form.valor) <= 0)
                                  e.valor   = 'Informe um valor válido.'
    if (!form.solicitante.trim()) e.solicitante = 'Informe o solicitante.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = () => {
    if (!validate()) return
    onSubmit({
      tipo,
      titulo: form.titulo.trim(),
      valor: parseFloat(form.valor),
      solicitante: form.solicitante.trim(),
      aprovador: form.aprovador || 'Time Responsável',
      centroCusto: form.centroCusto.trim(),
      obs: form.obs.trim(),
    })
  }

  return (
    <div className="nc-root">
      <div className="view-header">
        <h1>Novo chamado</h1>
        <p>Escolha o tipo de solicitação e preencha os detalhes.</p>
      </div>

      {TIPOS.map(cat => (
        <div key={cat.categoria} className="tipo-section">
          <div className="tipo-cat-head">
            <h2 className="tipo-cat-name">{cat.categoria}</h2>
            <p className="tipo-cat-desc">{cat.desc}</p>
          </div>
          <div className="tipo-grid">
            {cat.itens.map(item => (
              <button
                key={item.id}
                className={`tipo-card ${tipo === item.id ? 'selected' : ''}`}
                onClick={() => { setTipo(item.id); setErrors(prev => ({ ...prev, tipo: '' })) }}
              >
                <div className="tipo-icon">{item.icon}</div>
                <div className="tipo-name">{item.nome}</div>
                <div className="tipo-desc-text">{item.desc}</div>
              </button>
            ))}
          </div>
        </div>
      ))}

      {errors.tipo && <p className="error-text" style={{marginBottom:12}}>{errors.tipo}</p>}

      {tipo && (
        <div className="form-section">
          <h2 className="form-section-title">Detalhes da solicitação — {tipo}</h2>
          <div className="form-grid">
            <div className="form-group form-col-2">
              <label>Título *</label>
              <input
                type="text"
                placeholder="Descreva brevemente a solicitação"
                value={form.titulo}
                onChange={e => set('titulo', e.target.value)}
              />
              {errors.titulo && <span className="error-text">{errors.titulo}</span>}
            </div>

            <div className="form-group">
              <label>Valor (R$) *</label>
              <input
                type="number"
                placeholder="0,00"
                step="0.01"
                min="0"
                value={form.valor}
                onChange={e => set('valor', e.target.value)}
              />
              {errors.valor && <span className="error-text">{errors.valor}</span>}
            </div>

            <div className="form-group">
              <label>Solicitante *</label>
              <input
                type="text"
                placeholder="Nome completo"
                value={form.solicitante}
                onChange={e => set('solicitante', e.target.value)}
              />
              {errors.solicitante && <span className="error-text">{errors.solicitante}</span>}
            </div>

            <div className="form-group">
              <label>Aprovador responsável</label>
              <select value={form.aprovador} onChange={e => set('aprovador', e.target.value)}>
                <option value="">Selecione</option>
                {APROVADORES.map(a => <option key={a}>{a}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label>Centro de custo</label>
              <input
                type="text"
                placeholder="Ex: Marketing, TI, RH…"
                value={form.centroCusto}
                onChange={e => set('centroCusto', e.target.value)}
              />
            </div>

            <div className="form-group form-col-2">
              <label>Observações</label>
              <textarea
                placeholder="Detalhes adicionais, justificativa, links…"
                value={form.obs}
                onChange={e => set('obs', e.target.value)}
              />
            </div>
          </div>

          <div className="form-actions">
            <button className="btn btn-ghost" onClick={onCancel}>Cancelar</button>
            <button className="btn btn-primary" onClick={handleSubmit}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
              Enviar chamado
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
