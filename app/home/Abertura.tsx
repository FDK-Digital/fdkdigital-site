const SERVICOS = [
  ["Sites que vendem", "Institucional, landing page ou catálogo, do conceito ao ar, com contato direto pelo WhatsApp."],
  ["Sistemas sob medida", "CRM, portal do cliente, pedidos ou produção, desenhados em volta da sua rotina."],
  ["Integração com ERP e APIs", "ERP, planilhas, WhatsApp e pagamentos trocam dados sem ninguém digitar de novo."],
  ["Automação com IA", "A IA lê documentos e prepara relatórios. A decisão continua com a sua equipe."],
];

const ANTES_DEPOIS = [
  ["Estoque_v27_final.xlsx", "Estoque sincronizado com o ERP"],
  ["Mensagem sem resposta", "Cliente avisado do pedido"],
  ["E-mail parado desde terça", "Orçamento aprovado"],
  ["Ordem em papel na mesa", "Produção em andamento"],
  ["Bilhete no monitor", "Tarefa criada pela IA"],
];

const PLANILHA = ["Item", "Saldo", "Real?", "Bobina 40", "212", "#REF!", "Tampa azul", "1.080", "???", "Caixa M", "-14", "rever"];

/** Abertura em três cenas. O movimento é de voo.ts; aqui fica só o conteúdo. */
export function Abertura() {
  return (
    <section className="v-hero" id="inicio">
      <span className="v-at" id="aplicacoes" style={{ top: "27.6%" }} />
      <div className="v-stage">
        <canvas className="v-sky" aria-hidden="true" />
        <div aria-hidden="true">
          <div className="v-scrap v-sheet">
            <b>Estoque_v27_final.xlsx</b>
            <i>
              {PLANILHA.map((c) => (
                <span key={c} className={c === "#REF!" || c === "-14" ? "v-err" : undefined}>{c}</span>
              ))}
            </i>
          </div>
          <div className="v-scrap v-msg">Oi! Meu pedido 4821 já saiu? Mandei mensagem ontem também</div>
          <div className="v-scrap v-mail">
            <b>RE: RE: RE: Aprovação</b>Alguém viu o orçamento 310? O cliente está esperando desde terça.
          </div>
          <div className="v-scrap v-order">
            Ordem de produção<b>1.200 un.</b>Entrega: sexta<br />Máquina: a definir
          </div>
          <div className="v-scrap v-note">Ligar pro fornecedor HOJE!!</div>
        </div>

        <div className="v-act v-a1">
          <h1>
            Seu processo<br />não precisa de<br />mais um software. <span>Precisa de inteligência.</span>
          </h1>
          <div className="v-low">
            <p>Criamos sites, sistemas sob medida, integrações com ERP e automações com IA para a sua empresa trabalhar conectada.</p>
            <a className="v-btn" href="#projetos">Ver projetos</a>
          </div>
        </div>

        <div className="v-act v-a2">
          <h2>Tudo passa a girar em torno do seu processo.</h2>
          <div className="v-list">
            {SERVICOS.map(([nome]) => <button type="button" key={nome}>{nome}</button>)}
          </div>
          {SERVICOS.map(([nome, texto]) => (
            <div className="v-hole" key={nome}>
              <h3 className="v-wide">{nome}</h3>
              <p>{texto}</p>
            </div>
          ))}
        </div>

        <div className="v-act v-a3">
          <div>
            <h2>Do outro lado, tudo funciona junto.</h2>
            <a className="v-btn" href="#projetos">Ver projetos</a>
          </div>
        </div>
        <div className="v-flood" aria-hidden="true" />
      </div>
    </section>
  );
}

export function AntesDepois() {
  return (
    <section className="v-after">
      <div className="v-wrap">
        <h2>O que estava solto vira um sistema só.</h2>
        <p className="v-txt">Planilha, mensagem, e-mail e papel passam a alimentar o mesmo lugar. A equipe para de copiar dados e volta a decidir.</p>
        <ul className="v-swap">
          {ANTES_DEPOIS.map(([antes, depois]) => (
            <li key={antes}><s>{antes}</s><span>{depois}</span></li>
          ))}
        </ul>
        <small>Exemplo ilustrativo</small>
      </div>
    </section>
  );
}
