/**
 * Voo da abertura e órbita do método, conduzidos pela rolagem.
 *
 * Fica fora do estado do React de propósito: são dezenas de atualizações por
 * segundo em estilo e canvas, e nenhuma delas muda a estrutura da página.
 * `iniciarHome` devolve a função que desfaz tudo.
 *
 * Os quadros vivem em public/voo: `d` (1600x900, todos) e `m` (720x900, só os
 * de índice par). Ver docs/VOO.md.
 */
const limitar = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const trecho = (p: number, a: number, b: number) => limitar((p - a) / (b - a));
const suave = (t: number) => t * t * (3 - 2 * t);
const mistura = (a: number, b: number, t: number) => a + (b - a) * t;

type Tabela = readonly (readonly number[])[];
const naTabela = (tab: Tabela, n: number, coluna: number) => {
  let i = 1;
  while (i < tab.length - 1 && tab[i][0] < n) i++;
  const a = tab[i - 1];
  const b = tab[i];
  return mistura(a[coluna], b[coluna], trecho(n, a[0], b[0]));
};

/** [quadro do vídeo, centro x, centro y, raio] do buraco, em frações do quadro. */
const BURACO: Tabela = [[0,.667,.474,.079],[54,.675,.474,.094],[90,.679,.489,.11],[126,.679,.515,.133],[162,.677,.552,.16],[180,.673,.567,.173],[198,.681,.567,.185],[216,.698,.556,.2],[234,.719,.55,.215],[252,.75,.537,.231],[270,.79,.52,.25]];
/** [progresso da rolagem, quadro do vídeo]. */
const RITMO: Tabela = [[0,0],[.24,132],[.3,152],[.72,234],[.84,376],[.9,424],[1,435]];
/** [quadro do vídeo, início do recorte] usado para gerar os quadros de celular. */
const RECORTE: Tabela = [[0,865],[200,865],[252,1008],[270,1008],[342,865],[376,528],[435,528]];

/** Quadros exportados do vídeo de 436: mais densos onde a leitura é mais lenta. */
const QUADROS: number[] = [];
for (let n = 0; n < 436; n++) {
  if (n >= 140 && n < 240 ? n % 2 === 0 : n % 3 === 0) QUADROS.push(n);
}

/** Papéis: [x, y, rotação, tamanho], em frações da tela. */
const PAPEIS_LARGO = [[.5,.76,-7,.95],[.895,.2,6,1],[.89,.79,5,.98],[.7,.85,-8,.9],[.615,.2,-6,.9]];
const PAPEIS_ESTREITO = [[.2,.66,-8,.5],[.8,.49,6,.56],[.8,.75,6,.5],[.47,.77,-7,.5],[.2,.5,-6,.5]];

const FUNDO = "#05090f";

type Caixa = { x: number; y: number; w: number; h: number; cheio: number };

function economizaDados(): boolean {
  const rede = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return Boolean(rede?.saveData) || /2g/.test(rede?.effectiveType ?? "");
}

export function iniciarHome(raiz: HTMLElement): () => void {
  const um = <T extends Element>(s: string) => raiz.querySelector<T>(s)!;
  const todos = <T extends Element>(s: string) => [...raiz.querySelectorAll<T>(s)];
  const controle = new AbortController();
  const { signal } = controle;
  const parado = matchMedia("(prefers-reduced-motion:reduce)");

  const hero = um<HTMLElement>(".v-hero");
  const palco = um<HTMLElement>(".v-stage");
  const tela = um<HTMLCanvasElement>(".v-sky");
  const ctx = tela.getContext("2d");
  const topo = um<HTMLElement>(".v-top");
  const atos = [".v-a1", ".v-a2", ".v-a3"].map((s) => um<HTMLElement>(s));
  const papeis = todos<HTMLElement>(".v-scrap");
  const servicos = todos<HTMLElement>(".v-hole");
  const atalhos = todos<HTMLButtonElement>(".v-list button");
  const clarao = um<HTMLElement>(".v-flood");

  let estreito: boolean | null = null;
  let quadros: (HTMLImageElement | undefined)[] = [];
  let W = 0, H = 0, dpr = 1, atual = 0, pedido = 0;
  let mx = 0, my = 0, sx = 0, sy = 0;
  let completar: (() => void) | null = null;

  /**
   * Carrega primeiro 1 a cada 8 quadros, que já bastam para o voo inteiro. O
   * restante só é pedido quando a pessoa começa a rolar, e não é pedido em
   * conexão lenta ou com economia de dados ligada.
   */
  function carregar() {
    const agora = innerWidth <= 820;
    if (agora === estreito) return;
    estreito = agora;
    const lote: (HTMLImageElement | undefined)[] = [];
    quadros = lote;
    const pasta = agora ? "m" : "d";
    const passoFinal = agora ? 2 : 1;
    const vistos = new Set<number>();
    const listar = (passos: number[]) => {
      const lista: number[] = [];
      for (const passo of passos)
        for (let i = 0; i < QUADROS.length; i += passo)
          if (!vistos.has(i)) { vistos.add(i); lista.push(i); }
      return lista;
    };
    const buscar = (lista: number[]) => {
      let k = 0;
      const proximo = () => {
        if (k >= lista.length || quadros !== lote || signal.aborted) return;
        const i = lista[k++];
        const img = new Image();
        img.onload = () => { lote[i] = img; pedir(); proximo(); };
        img.onerror = proximo;
        img.src = `/voo/${pasta}/${String(i).padStart(3, "0")}.webp`;
      };
      for (let q = 0; q < 6; q++) proximo();
    };
    if (parado.matches) { buscar([22]); completar = null; return; }
    buscar(listar([8]));
    completar = economizaDados() ? null : () => { completar = null; buscar(listar(passoFinal === 1 ? [4, 2, 1] : [4, 2])); };
    if (scrollY > 40) completar?.();
  }

  const maisProximo = (i: number) => {
    for (let d = 0; d < QUADROS.length; d++) {
      if (quadros[i - d]) return i - d;
      if (quadros[i + d]) return i + d;
    }
    return -1;
  };

  function posicionar(n: number, p: number): Caixa {
    if (estreito) {
      const h = Math.max(W * 1.25, H * .62) * mistura(1, 1.06, trecho(n, 378, 424));
      const w = h * .8;
      const c = mistura(mistura(.665, .6, suave(trecho(p, .18, .3))), .5, suave(trecho(n, 300, 378)));
      return { x: (W - w) / 2, y: H * c - h / 2, w, h, cheio: h * 16 / 9 };
    }
    const w = Math.max(W, H * 16 / 9) * mistura(1, 1.22, suave(trecho(n, 378, 430)));
    const h = w * 9 / 16;
    return { x: n >= 378 ? (W - w) / 2 : limitar(W * .68 - naTabela(BURACO, n, 1) * w, W - w, 0), y: (H - h) / 2, w, h, cheio: w };
  }

  function buraco(n: number, c: Caixa) {
    let x = naTabela(BURACO, n, 1);
    if (estreito) x = (x * 1920 - naTabela(RECORTE, n, 1)) / 864;
    return { x: c.x + x * c.w, y: c.y + naTabela(BURACO, n, 2) * c.h, r: naTabela(BURACO, n, 3) * c.cheio };
  }

  function pintar(n: number, c: Caixa) {
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = FUNDO;
    ctx.fillRect(0, 0, W, H);
    let i = 0;
    while (i < QUADROS.length - 1 && QUADROS[i + 1] <= n) i++;
    // No celular só existem os índices pares.
    const passo = estreito ? 2 : 1;
    i -= i % passo;
    const base = maisProximo(i);
    if (base < 0) return;
    const x = c.x - (estreito ? 0 : sx * 10);
    const y = c.y - (estreito ? 0 : sy * 7);
    ctx.drawImage(quadros[base]!, x, y, c.w, c.h);
    // Funde com o quadro seguinte: suaviza o voo sem precisar de mais arquivos.
    const seguinte = i + passo;
    if (base === i && quadros[seguinte]) {
      const f = (n - QUADROS[i]) / (QUADROS[seguinte] - QUADROS[i]);
      if (f > .02) {
        ctx.globalAlpha = Math.min(1, f);
        ctx.drawImage(quadros[seguinte]!, x, y, c.w, c.h);
        ctx.globalAlpha = 1;
      }
    }
    if (estreito) {
      const faixa = c.h * .2;
      for (const [borda, s] of [[c.y, 1], [c.y + c.h, -1]]) {
        const g = ctx.createLinearGradient(0, borda, 0, borda + s * faixa);
        g.addColorStop(0, FUNDO);
        g.addColorStop(1, `${FUNDO}00`);
        ctx.fillStyle = g;
        ctx.fillRect(0, s > 0 ? borda - 1 : borda - faixa, W, faixa + 1);
      }
    }
  }

  const mostrar = (e: HTMLElement, o: number) => {
    e.style.opacity = String(o);
    e.style.visibility = o > .01 ? "visible" : "hidden";
  };

  function desenhar(p: number, agora: number) {
    if (parado.matches) { pintar(66, posicionar(66, 0)); return; }
    const n = naTabela(RITMO, p, 1);
    const c = posicionar(n, p);
    const b = buraco(n, c);
    pintar(n, c);

    const posicoes = estreito ? PAPEIS_ESTREITO : PAPEIS_LARGO;
    const baixa = Boolean(estreito) && H < 740;
    papeis.forEach((e, i) => {
      const t = suave(trecho(p, .035 + i * .025, .15 + i * .025));
      if (t >= 1 || (baixa && i === 3)) { mostrar(e, 0); return; }
      const [fx, fy0, r, z] = posicoes[i];
      const fy = baixa && i === 2 ? .655 : fy0;
      const q = agora / 1000;
      const dx = fx * W + Math.sin(q * .5 + i * 2) * 7 + mx * 22 * z - b.x;
      const dy = fy * H + Math.cos(q * .42 + i * 1.7) * 8 + my * 18 * z - b.y;
      const a = Math.atan2(dy, dx) + t * t * 4.2;
      const R = Math.hypot(dx, dy) * Math.pow(1 - t, 1.15);
      const x = b.x + Math.cos(a) * R;
      const y = b.y + Math.sin(a) * R * mistura(1, .42, trecho(t, .1, .7));
      const s = z * mistura(1, .1, t);
      e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${r + t * t * 160 * (i % 2 ? -1 : 1)}deg) scale(${s * (1 + t * 1.3)},${s * (1 - t * .55)})`;
      mostrar(e, 1 - trecho(t, .8, .97));
    });

    const o2 = trecho(p, .2, .25) * (1 - trecho(p, .73, .77));
    mostrar(atos[0], 1 - trecho(p, .13, .18));
    mostrar(atos[1], o2);
    mostrar(atos[2], trecho(p, .875, .905) * (1 - trecho(p, .945, .965)));
    servicos.forEach((e, i) => {
      const s = .25 + i * .12;
      const o = o2 > 0 ? trecho(p, s, s + .022) * (1 - trecho(p, s + .098, s + .12)) : 0;
      const d = (1 - trecho(p, s, s + .03)) * 26 - trecho(p, s + .09, s + .12) * 26;
      atalhos[i].setAttribute("aria-current", String(p >= s && (p < s + .12 || i === 3)));
      e.style.width = `${b.r * 1.56}px`;
      e.style.transform = `translate(${b.x}px,${b.y - b.r * (estreito ? .3 : .32) + d}px) translate(-50%,-50%)`;
      mostrar(e, o);
    });
    clarao.style.clipPath = `circle(${suave(trecho(p, .945, .992)) * Math.hypot(W, H) * .52}px at 50% 50%)`;
  }

  const alvo = () => limitar(-hero.getBoundingClientRect().top / (hero.offsetHeight - H));

  function passo(agora: number) {
    pedido = 0;
    const fim = hero.getBoundingClientRect().bottom;
    topo.classList.toggle("v-solid", fim < innerHeight * 1.02);
    if (fim < -50) return;
    const g = alvo();
    atual = Math.abs(g - atual) < .0002 ? g : mistura(atual, g, .16);
    sx = mistura(sx, mx, .08);
    sy = mistura(sy, my, .08);
    desenhar(atual, agora);
    if (!parado.matches && (atual !== g || atual < .27 || Math.abs(sx - mx) + Math.abs(sy - my) > .003)) pedir();
  }
  function pedir() { if (!signal.aborted) pedido ||= requestAnimationFrame(passo); }

  function medir() {
    W = palco.clientWidth;
    H = parado.matches ? innerHeight : palco.clientHeight;
    carregar();
    dpr = Math.min(devicePixelRatio || 1, estreito ? 2 : 1.5);
    tela.width = W * dpr;
    tela.height = H * dpr;
    pedir();
  }

  /* ---------- Antes e depois, e entrada dos projetos ---------- */
  const marcas = todos<HTMLElement>(".v-swap span");
  const faixa = um<HTMLElement>(".v-dark");
  function secoes() {
    for (const e of marcas) {
      const t = parado.matches ? 1 : suave(limitar((innerHeight * .9 - e.getBoundingClientRect().top) / (innerHeight * .3)));
      e.style.setProperty("--w", `${t * 100}%`);
    }
    const t = parado.matches ? 1 : suave(limitar((innerHeight - faixa.getBoundingClientRect().top) / (innerHeight * .75)));
    const lado = (1 - t) * (innerWidth > 820 ? 9 : 3);
    faixa.style.clipPath = t >= 1 ? "none" : `inset(0 ${lado}% 0 ${lado}% round ${(1 - t) * 60}px)`;
  }

  /* ---------- Método ---------- */
  const met = um<HTMLElement>(".v-met");
  const orbita = um<HTMLElement>(".v-orb");
  const passos = todos<HTMLElement>(".v-met li");
  const pontos = todos<HTMLButtonElement>(".v-orb button");
  let giro = 0, pedidoGiro = 0;
  function girar() {
    pedidoGiro = 0;
    if (parado.matches) return;
    const g = limitar(limitar(-met.getBoundingClientRect().top / (met.offsetHeight - innerHeight)) * 7 - .5, 0, 6);
    const ativo = Math.round(g);
    const destino = ativo + (g - ativo) * .35;
    giro = Math.abs(destino - giro) < .002 ? destino : mistura(giro, destino, .14);
    const R = orbita.offsetWidth * .59;
    pontos.forEach((e, i) => {
      const a = (i - giro) / 7 * Math.PI * 2 - Math.PI / 2;
      e.style.transform = `translate(${Math.cos(a) * R}px,${Math.sin(a) * R}px)`;
      e.setAttribute("aria-current", String(i === ativo));
    });
    passos.forEach((e, i) => e.classList.toggle("v-on", i === ativo));
    if (giro !== destino) pedirGiro();
  }
  function pedirGiro() { if (!signal.aborted) pedidoGiro ||= requestAnimationFrame(girar); }

  /* ---------- Eventos ---------- */
  addEventListener("scroll", () => { if (scrollY > 40) completar?.(); pedir(); secoes(); pedirGiro(); }, { passive: true, signal });
  addEventListener("resize", () => { medir(); secoes(); pedirGiro(); }, { signal });
  parado.addEventListener("change", () => { estreito = null; medir(); secoes(); pedirGiro(); }, { signal });
  palco.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    mx = e.clientX / innerWidth - .5;
    my = e.clientY / innerHeight - .5;
    pedir();
  }, { signal });
  const irPara = (top: number) => scrollTo({ top, behavior: "smooth" });
  atalhos.forEach((b, i) => b.addEventListener("click", () => irPara(hero.offsetTop + (.305 + i * .12) * (hero.offsetHeight - H)), { signal }));
  pontos.forEach((b, i) => b.addEventListener("click", () => irPara(met.offsetTop + (i + .5) / 7 * (met.offsetHeight - innerHeight)), { signal }));

  medir();
  atual = alvo();
  secoes();
  pedirGiro();

  return () => {
    controle.abort();
    cancelAnimationFrame(pedido);
    cancelAnimationFrame(pedidoGiro);
  };
}
