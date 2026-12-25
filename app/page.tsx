import { useEffect, useRef } from "react";
import { company } from "./company";
import { SiteFooter } from "./components/SiteFooter";
import { Abertura, AntesDepois } from "./home/Abertura";
import { Crm } from "./home/Crm";
import { HomeHeader } from "./home/HomeHeader";
import { Metodo } from "./home/Metodo";
import { Projetos } from "./home/Projetos";
import { iniciarHome } from "./home/voo";

const WHATSAPP = `${company.whatsapp}?text=${encodeURIComponent(
  "Olá! Gostaria de solicitar um diagnóstico inicial para minha empresa.",
)}`;

export default function Home() {
  const raiz = useRef<HTMLElement>(null);
  useEffect(() => iniciarHome(raiz.current!), []);

  return (
    <main className="v-home" ref={raiz}>
      <HomeHeader />
      <Abertura />
      <AntesDepois />
      <Projetos />
      <Metodo />
      <Crm />

      <section className="v-sobre" id="sobre">
        <div className="v-wrap">
          <h2>A FDK não começa pela ferramenta. Começa pelo seu processo.</h2>
          <div className="v-cols">
            <p>Somos a marca de tecnologia da FDK Empreendimentos. Criamos sites, sistemas, integrações e automações com IA para empresas que querem parar de depender de planilha, papel e mensagem perdida.</p>
            <dl>
              <dt>Empresa</dt><dd>FDK Empreendimentos Ltda.</dd>
              <dt>CNPJ</dt><dd>{company.cnpj}</dd>
              <dt>Cidade</dt><dd>Cambé, Paraná</dd>
              <dt>Contato</dt><dd>{company.telefone}</dd>
            </dl>
          </div>
        </div>
      </section>

      <section className="v-end" id="contato">
        <div className="v-wrap">
          <h2>Conte qual tarefa mais trava a sua empresa.</h2>
          <p>A primeira conversa é sobre o seu processo, sem compromisso.</p>
          <a className="v-btn" href={WHATSAPP} target="_blank" rel="noreferrer">Conversar pelo WhatsApp</a>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
