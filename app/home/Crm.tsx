import { useState } from "react";

/** Simulação: cliente, pedido e respostas são fictícios, e a seção avisa. */
const FUNIL = ["Novo contato", "Em conversa", "Proposta", "Fechado"];
const CAMPOS = ["Assunto", "Responsável", "Próximo passo", "Resumo da IA"];
const MENSAGENS = [
  {
    cliente: "Vocês fazem 500 caixas personalizadas?",
    resposta: "Fazemos, sim. Já anotei a quantidade. Um consultor vai enviar a proposta por aqui.",
    etapa: 2,
    ficha: ["Orçamento de 500 caixas personalizadas", "Equipe comercial", "Enviar proposta hoje", "Cliente quer preço para 500 unidades com personalização"],
  },
  {
    cliente: "Meu pedido 4821 já saiu?",
    resposta: "Saiu hoje cedo e está a caminho. Quer que eu avise quando for entregue?",
    etapa: 3,
    ficha: ["Entrega do pedido 4821", "Respondido automaticamente", "Avisar quando for entregue", "Dúvida resolvida com o dado do ERP"],
  },
  {
    cliente: "Quero falar com uma pessoa.",
    resposta: "Claro. Já chamei a equipe, e ela vai ver toda a nossa conversa.",
    etapa: 1,
    ficha: ["Pedido de atendimento humano", "Atendente de plantão", "Responder a cliente agora", "Cliente prefere falar com uma pessoa"],
  },
];

const RECURSOS = [
  ["Histórico em um lugar", "Cada conversa fica ligada ao cliente e à oportunidade."],
  ["Acompanhamento automático", "Atendimento e retorno comercial seguem as regras que você definir."],
  ["Integração autorizada", "Usamos as APIs oficiais da Meta e do WhatsApp."],
  ["Acesso controlado", "Permissão por pessoa, rastreabilidade e proteção de dados."],
];

export function Crm() {
  const [escolha, setEscolha] = useState<number | null>(null);
  const m = escolha === null ? null : MENSAGENS[escolha];
  return (
    <section className="v-crm" id="crm-whatsapp">
      <div className="v-wrap">
        <div className="v-phead">
          <h2>A conversa do WhatsApp já entra no CRM.</h2>
          <p>Faça o papel do cliente: escolha uma mensagem e veja o que a sua equipe recebe. Simulação com dados fictícios.</p>
        </div>
        <div className="v-desk">
          <div className="v-fone">
            <h3>Conversa<small>O que o cliente vê</small></h3>
            <div className="v-talk" role="log">
              {m ? (
                <>
                  <p className="v-me" key={`c${escolha}`}>{m.cliente}</p>
                  <p className="v-bot" key={`r${escolha}`}>{m.resposta}</p>
                </>
              ) : <p className="v-hint">Escolha uma mensagem para enviar.</p>}
            </div>
            <div className="v-ask">
              {MENSAGENS.map((x, i) => (
                <button type="button" key={x.cliente} aria-pressed={i === escolha} onClick={() => setEscolha(i)}>{x.cliente}</button>
              ))}
            </div>
          </div>
          <div className="v-ficha">
            <h3>{m ? "Marina Teles" : "Nenhuma conversa aberta"}<small>O que a sua equipe vê no CRM</small></h3>
            <div className="v-funil">
              {FUNIL.map((f, i) => <span key={f} className={m && i <= m.etapa ? "v-d" : undefined}>{f}</span>)}
            </div>
            <dl key={escolha ?? "vazio"}>
              <dt>Origem</dt><dd>{m ? "WhatsApp" : "–"}</dd>
              {CAMPOS.flatMap((campo, i) => [
                <dt key={campo}>{campo}</dt>,
                <dd key={`${campo}-valor`} className={m ? "v-new" : undefined}>{m ? m.ficha[i] : "–"}</dd>,
              ])}
            </dl>
          </div>
        </div>
        <ul className="v-faz">
          {RECURSOS.map(([nome, texto]) => <li key={nome}><b>{nome}</b>{texto}</li>)}
        </ul>
      </div>
    </section>
  );
}
