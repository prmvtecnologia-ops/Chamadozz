import { useEffect } from 'react'
import './Modal.css'

function fmtValor(v) {
  return 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const STATUS_LABELS = {
  aguardando: 'Aguardando aprovação',
  aprovado:   'Aprovado',
  fila:       'Fila de pagamento',
  rejeitado:  'Rejeitado',
}

export default function Modal({ chamado: c, onClose, onSetStatus, onDelete }) {
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const handleBg = e => { if (e.target === e.currentTarget) onClose() }

  return (
    <div className="modal-overlay" onClick={handleBg} role="dialog" aria-modal="true" aria-label={c.titulo}>
      <div className="modal-box">
        <div className="modal-header">
          <div>
            <div className="modal-title">{c.titulo}</div>
            <div className="modal-id">{c.id}</div>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Fechar">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <div className="modal-body">
          <Row label="Status">
            <span className={`status-badge status-${c.status}`}>{STATUS_LABELS[c.status]}</span>
          </Row>
          <Row label="Tipo">
            <span className={`tag tag-${c.tipo.toLowerCase()}`}>{c.tipo}</span>
          </Row>
          <Row label="Valor"><strong>{fmtValor(c.valor)}</strong></Row>
          <Row label="Solicitante">{c.solicitante}</Row>
          <Row label="Aprovador">{c.aprovador || '—'}</Row>
          {c.centroCusto && <Row label="Centro de custo">{c.centroCusto}</Row>}
          {c.obs && <Row label="Observações"><span style={{textAlign:'right',maxWidth:220,display:'block'}}>{c.obs}</span></Row>}
          <Row label="Data de abertura">{c.data}</Row>
          {c.sankhya && (
            <Row label="Sankhya">
              <span style={{color:'#065F46',fontSize:12,fontWeight:500,display:'flex',alignItems:'center',gap:4}}>
                <span style={{width:7,height:7,borderRadius:'50%',background:'#10B981',display:'inline-block'}} />
                Registrado
              </span>
            </Row>
          )}
        </div>

        <div className="modal-actions">
          {c.status === 'aguardando' && <>
            <button className="btn btn-success btn-sm" onClick={() => onSetStatus(c.id, 'aprovado')}>✓ Aprovar</button>
            <button className="btn btn-warning btn-sm" onClick={() => onSetStatus(c.id, 'fila')}>⏳ Fila de pag.</button>
            <button className="btn btn-danger btn-sm"  onClick={() => onSetStatus(c.id, 'rejeitado')}>✕ Rejeitar</button>
          </>}
          {c.status === 'aprovado' && <>
            <button className="btn btn-warning btn-sm" onClick={() => onSetStatus(c.id, 'fila')}>⏳ Mover para fila</button>
            <button className="btn btn-danger btn-sm"  onClick={() => onSetStatus(c.id, 'rejeitado')}>✕ Rejeitar</button>
          </>}
          {c.status === 'fila' && (
            <button className="btn btn-success btn-sm" onClick={() => onSetStatus(c.id, 'aprovado')}>✓ Marcar como pago</button>
          )}
          {c.status === 'rejeitado' && (
            <button className="btn btn-sm" onClick={() => onSetStatus(c.id, 'aguardando')}>↩ Reabrir</button>
          )}
          <div style={{flex:1}} />
          <button
            className="btn btn-sm"
            style={{borderColor:'#EF4444',color:'#EF4444'}}
            onClick={() => { if(window.confirm('Excluir este chamado?')) onDelete(c.id) }}
          >
            Excluir
          </button>
        </div>
      </div>
    </div>
  )
}

function Row({ label, children }) {
  return (
    <div className="modal-row">
      <span className="modal-row-label">{label}</span>
      <span className="modal-row-value">{children}</span>
    </div>
  )
}
