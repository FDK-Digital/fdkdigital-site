import { useState } from "react";
import { Brand } from "../components/Brand";

const LINKS = [
  { href: "#aplicacoes", rotulo: "O que fazemos" },
  { href: "#projetos", rotulo: "Projetos" },
  { href: "#metodologia", rotulo: "Método" },
  { href: "#crm-whatsapp", rotulo: "CRM" },
  { href: "/industrial-360/", rotulo: "Industrial 360" },
];

/** Cabeçalho da Home. As demais páginas seguem com o SiteHeader. */
export function HomeHeader() {
  const [aberto, setAberto] = useState(false);
  const itens = LINKS.map((l) => (
    <a key={l.href} href={l.href} onClick={() => setAberto(false)}>
      {l.rotulo}
    </a>
  ));
  return (
    <header className="v-top" data-aberto={aberto} onKeyDown={(e) => e.key === "Escape" && setAberto(false)}>
      <Brand href="#inicio" ariaLabel="FDK Digital, início" />
      <nav aria-label="Navegação principal">
        {itens}
        <a className="v-cta" href="#contato">Falar com a FDK</a>
        <div className="v-menu">
          <button type="button" aria-expanded={aberto} aria-controls="menu-home" onClick={() => setAberto(!aberto)}>
            {aberto ? "Fechar" : "Menu"}
          </button>
          <div id="menu-home" hidden={!aberto}>{itens}</div>
        </div>
      </nav>
    </header>
  );
}
