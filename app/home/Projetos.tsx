import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";

/** Projetos conceituais: empresas, pedidos e preços são fictícios e a página diz isso. */
const ETAPAS = ["Orçamento", "Preparo", "Produção", "Expedição"];
const PECAS = ["Eixo", "Flange", "Bucha"];
const HORARIOS = ["09:00", "10:30", "14:00", "16:30"];
const PRATOS: [string, number][] = [["Margherita", 48], ["Nhoque da casa", 56], ["Tiramisù", 24]];

const PROJETOS = [
  {
    nome: "Norvane", ramo: "Usinagem industrial",
    faixa: "Projeto conceitual: site com pedido de orçamento e painel da fábrica",
    mostra: "o pedido feito no site já entra no painel da fábrica, sem ninguém digitar de novo. Num projeto real, o painel conversa com o ERP da empresa.",
  },
  {
    nome: "Caiuá Odonto", ramo: "Clínica odontológica",
    faixa: "Projeto conceitual: site com agendamento",
    mostra: "o paciente escolhe o horário sozinho. Num projeto real, a agenda é atualizada e a confirmação sai pelo WhatsApp.",
  },
  {
    nome: "Cantina Zefir", ramo: "Restaurante",
    faixa: "Projeto conceitual: cardápio com pedido direto",
    mostra: "o cliente monta o pedido e vê o total na hora. Num projeto real, ele segue para a cozinha e para o caixa.",
  },
];

type Pedido = { id: number; peca: string; qtd: number; quem: string; etapa: number; novo?: boolean };
const PEDIDOS: Pedido[] = [
  { id: 1042, peca: "Flange", qtd: 80, quem: "Metalúrgica Aral", etapa: 2 },
  { id: 1041, peca: "Bucha", qtd: 600, quem: "Agro Tervo", etapa: 3 },
  { id: 1040, peca: "Eixo", qtd: 45, quem: "Usina Belmar", etapa: 1 },
];

const Arte = ({ nome }: { nome: string }) => (
  <div className="v-art"><img src={`/projetos/${nome}.svg`} width="400" height="380" alt="" loading="lazy" /></div>
);

export function Projetos() {
  const [aba, setAba] = useState(0);
  const [painel, setPainel] = useState(false);
  const [pedidos, setPedidos] = useState(PEDIDOS);
  const [aviso, setAviso] = useState("");
  const [horario, setHorario] = useState("");
  const [cesta, setCesta] = useState<number[]>([]);
  const [peca, setPeca] = useState(PECAS[0]);
  const [qtd, setQtd] = useState("200");
  const abas = useRef<(HTMLButtonElement | null)[]>([]);

  const teclas = (e: KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const nova = (aba + d + PROJETOS.length) % PROJETOS.length;
    setAba(nova);
    abas.current[nova]?.focus();
  };

  const pedir = (e: FormEvent) => {
    e.preventDefault();
    const id = Math.max(...pedidos.map((p) => p.id)) + 1;
    setPedidos([{ id, peca, qtd: Number(qtd), quem: "Pedido vindo do site", etapa: 0, novo: true }, ...pedidos.map((p) => ({ ...p, novo: false }))]);
    setAviso(`Pedido ${id} enviado. Abra o painel da fábrica para ver.`);
  };

  const total = cesta.reduce((soma, i) => soma + PRATOS[i][1], 0);

  return (
    <section className="v-proj" id="projetos">
      <div className="v-dark"><div className="v-wrap">
        <div className="v-phead">
          <h2>Projetos para experimentar</h2>
          <p>São projetos conceituais, com empresas e dados fictícios. Clique, preencha e veja o que a FDK pode construir para o seu setor.</p>
        </div>
        <div className="v-tabs" role="tablist" aria-label="Projetos conceituais" onKeyDown={teclas}>
          {PROJETOS.map((p, i) => (
            <button
              key={p.nome} type="button" role="tab" id={`projeto-${i}`} aria-controls="projeto-aberto"
              aria-selected={i === aba} tabIndex={i === aba ? 0 : -1}
              ref={(el) => { abas.current[i] = el; }} onClick={() => setAba(i)}
            >
              {p.nome}<small>{p.ramo}</small>
            </button>
          ))}
        </div>
        <div className="v-frame">
          <div className="v-bar">
            <span>{PROJETOS[aba].faixa}</span>
            {aba === 0 && (
              <>
                <button type="button" aria-pressed={!painel} onClick={() => setPainel(false)}>Site</button>
                <button type="button" aria-pressed={painel} onClick={() => setPainel(true)}>Painel da fábrica</button>
              </>
            )}
          </div>
          <div className="v-view" id="projeto-aberto" role="tabpanel" aria-labelledby={`projeto-${aba}`}>
            {aba === 0 && !painel && (
              <div className="v-mini v-nor">
                <div>
                  <h3>Peça certa, no prazo certo.</h3>
                  <p>Usinagem sob desenho para máquinas agrícolas e industriais. Peça seu orçamento em menos de um minuto.</p>
                  <form onSubmit={pedir}>
                    <label>Peça<select value={peca} onChange={(e) => setPeca(e.target.value)}>{PECAS.map((x) => <option key={x}>{x}</option>)}</select></label>
                    <label>Quantidade<input type="number" min="1" max="99999" required value={qtd} onChange={(e) => setQtd(e.target.value)} /></label>
                    <button className="v-go">Pedir orçamento</button>
                  </form>
                  <p className="v-ok" role="status">{aviso}</p>
                </div>
                <Arte nome="norvane" />
              </div>
            )}
            {aba === 0 && painel && (
              <div className="v-shop">
                <h3>Painel da fábrica</h3>
                <p>Clientes e pedidos fictícios. Avance uma etapa para testar.</p>
                {pedidos.map((p) => (
                  <div className={p.novo ? "v-job v-new" : "v-job"} key={p.id}>
                    <div>{`Pedido ${p.id}: ${p.peca}, ${p.qtd} un.`}<small>{p.quem}</small></div>
                    <div className="v-steps">{ETAPAS.map((x, k) => <span key={x} className={k <= p.etapa ? "v-d" : undefined}>{x}</span>)}</div>
                    <button
                      type="button" disabled={p.etapa > 2} aria-label={`Avançar pedido ${p.id}`}
                      onClick={() => setPedidos(pedidos.map((x) => (x.id === p.id ? { ...x, etapa: x.etapa + 1 } : x)))}
                    >
                      {p.etapa > 2 ? "Concluído" : "Avançar"}
                    </button>
                  </div>
                ))}
              </div>
            )}
            {aba === 1 && (
              <div className="v-mini v-cai">
                <div>
                  <h3>Volte a sorrir sem pensar duas vezes.</h3>
                  <p>Escolha um horário para a sua avaliação de amanhã.</p>
                  <div className="v-pick">{HORARIOS.map((h) => <button type="button" key={h} aria-pressed={h === horario} onClick={() => setHorario(h === horario ? "" : h)}>{h}</button>)}</div>
                  <p className="v-ok" role="status">{horario && `Horário das ${horario} reservado nesta simulação.`}</p>
                </div>
                <Arte nome="caiua" />
              </div>
            )}
            {aba === 2 && (
              <div className="v-mini v-zef">
                <div>
                  <h3>Massa aberta agora, forno já quente.</h3>
                  <p>Monte seu pedido tocando nos pratos.</p>
                  <div className="v-pick">
                    {PRATOS.map(([nome, preco], i) => (
                      <button type="button" key={nome} aria-pressed={cesta.includes(i)} onClick={() => setCesta(cesta.includes(i) ? cesta.filter((x) => x !== i) : [...cesta, i])}>
                        {`${nome}, R$ ${preco}`}
                      </button>
                    ))}
                  </div>
                  <p className="v-ok" role="status">{total ? `Total do pedido: R$ ${total},00` : "Nenhum prato escolhido ainda."}</p>
                </div>
                <Arte nome="zefir" />
              </div>
            )}
          </div>
        </div>
        <p className="v-shows"><b>O que este projeto mostra:</b>{` ${PROJETOS[aba].mostra}`}</p>
      </div></div>
    </section>
  );
}
