import './Pipeline.css'

const COLS = [
  { id: 'aguardando', label: 'Aguardando aprovação', cls: 'col-aguardando' },
  { id: 'aprovado',   label: 'Aprovado',             cls: 'col-aprovado'   },
  { id: 'fila',       label: 'Fila de pagamento',    cls: 'col-fila'       },
  { id: 'rejeitado',  label: 'Rejeitado',             cls: 'col-rejeitado'  },
]

function fmtValor(v) {
  return 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function TicketCard({ chamado, onClick }) {
  return (
    <div
      className={`ticket ticket-${chamado.tipo.toLowerCase()}`}
      onClick={() => onClick(chamado.id)}
    >
      <div className="ticket-top">
        <span className="ticket-id">{chamado.id}</span>
        <span className="ticket-val">{fmtValor(chamado.valor)}</span>
      </div>
      <div className="ticket-title">{chamado.titulo}</div>
      <div className="ticket-tags">
        <span className={`tag tag-${chamado.tipo.toLowerCase()}`}>{chamado.tipo}</span>
        {chamado.aprovador && <span className="tag">{chamado.aprovador}</span>}
        {chamado.sankhya && <span className="tag tag-sankhya">✓ Sankhya</span>}
      </div>
    </div>
  )
}

export default function Pipeline({ chamados, onOpenModal }) {
  const byStatus = COLS.reduce((acc, col) => {
    acc[col.id] = chamados.filter(c => c.status === col.id)
    return acc
  }, {})

  const totais = chamados.reduce((acc, c) => {
    if (c.status === 'aguardando' || c.status === 'aprovado') {
      acc += c.valor
    }
    return acc
  }, 0)

  return (
    <div>
      <div className="view-header">
        <h1>Pipeline</h1>
        <p>Acompanhe o status de cada chamado em tempo real.</p>
      </div>

      {chamados.length > 0 && (
        <div className="pipeline-stats">
          <div className="stat-card">
            <span className="stat-label">Total em aberto</span>
            <span className="stat-val">{fmtValor(totais)}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Aguardando</span>
            <span className="stat-val">{byStatus.aguardando.length}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Aprovados</span>
            <span className="stat-val">{byStatus.aprovado.length}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Fila de pag.</span>
            <span className="stat-val">{byStatus.fila.length}</span>
          </div>
        </div>
      )}

      <div className="pipeline-grid">
        {COLS.map(col => (
          <div key={col.id} className={`pipeline-col ${col.cls}`}>
            <div className="col-header">
              <span className="col-title">{col.label}</span>
              <span className="col-count">{byStatus[col.id].length}</span>
            </div>
            <div className="col-body">
              {byStatus[col.id].length === 0 ? (
                <div className="col-empty">Sem chamados</div>
              ) : (
                byStatus[col.id].map(c => (
                  <TicketCard key={c.id} chamado={c} onClick={onOpenModal} />
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
