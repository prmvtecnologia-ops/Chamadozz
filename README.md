# Central de Chamados — Eduzz

Sistema de chamados corporativos integrado ao Sankhya ERP.

## Funcionalidades

- Pipeline visual com 4 estágios: Aguardando → Aprovado → Fila de Pagamento → Rejeitado
- Tipos de chamado: Viagem, Reembolso, Solicitação de Pagamento
- Aprovação/rejeição com notificação automática ao Sankhya via webhook
- Persistência local (localStorage — sem necessidade de banco de dados)
- Totalmente responsivo

## Deploy rápido

### Vercel (recomendado)

1. Faça upload desta pasta para um repositório no GitHub
2. Acesse [vercel.com](https://vercel.com) e clique em "New Project"
3. Importe o repositório
4. O Vercel detecta o Vite automaticamente — clique em **Deploy**
5. Pronto! Em ~1 minuto o sistema está no ar

### Netlify

1. Faça upload para um repositório no GitHub
2. Acesse [netlify.com](https://netlify.com) → "Add new site" → "Import from Git"
3. Em **Build command**: `npm run build`
4. Em **Publish directory**: `dist`
5. Clique em **Deploy site**

## Desenvolvimento local

```bash
npm install
npm run dev
```

Acesse `http://localhost:5173`

## Integração Sankhya

Configure o webhook em **Configurações** no sistema.

O payload enviado ao Sankhya a cada mudança de status:

```json
{
  "evento": "CHAMADO_STATUS",
  "id": "CHM-20260823-4521",
  "tipo": "Reembolso",
  "titulo": "Título da solicitação",
  "valor": 1500.00,
  "status": "aprovado",
  "solicitante": "Nome do funcionário",
  "aprovador": "Time Responsável",
  "centro_custo": "Marketing",
  "obs": "Observações opcionais",
  "data": "23/08/2026",
  "gerar_tgffin": true
}
```

Para receber este webhook no Sankhya, crie um endpoint REST (MGE Web Services ou uma procedure via API Gateway) que processe o JSON e gere o título na TGFFIN.
