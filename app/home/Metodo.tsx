const PASSOS = [
  ["Diagnosticar", "Mapeamos o processo real: pessoas, decisões, dados, gargalos e riscos."],
  ["Redesenhar", "Tiramos o que atrapalha e refazemos o fluxo a partir do resultado que o negócio precisa."],
  ["Digitalizar", "O novo processo vira uma tela simples, segura e com histórico."],
  ["Automatizar", "Conectamos os sistemas, e a tarefa repetitiva passa a acontecer sozinha."],
  ["Inteligenciar", "A IA entra onde melhora uma decisão ou antecipa um problema."],
  ["Medir", "O impacto aparece em indicadores, da operação à diretoria."],
  ["Evoluir", "Aprendemos com o uso e ajustamos processo, tecnologia e IA."],
];

export function Metodo() {
  return (
    <section className="v-met" id="metodologia">
      <div className="v-pin">
        <h2>Sete passos em volta da sua operação.</h2>
        <p className="v-txt">O último passo leva de volta ao primeiro: o processo muda, e a tecnologia acompanha.</p>
        <div className="v-orb">
          <ol>
            {PASSOS.map(([nome, texto]) => <li key={nome}><b className="v-wide">{nome}</b><p>{texto}</p></li>)}
          </ol>
          {PASSOS.map(([nome], i) => <button type="button" key={nome} aria-label={`Passo ${i + 1}: ${nome}`}>{i + 1}</button>)}
        </div>
      </div>
    </section>
  );
}
