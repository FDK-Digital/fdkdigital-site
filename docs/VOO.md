# Home: voo da abertura

A Home foi refeita em torno de uma ideia: tudo o que está solto na empresa é puxado para um núcleo só. A rolagem conduz a câmera até um buraco negro, os serviços aparecem dentro dele e a travessia leva ao resto da página.

## Arquivos

| Arquivo | Papel |
|---|---|
| `app/page.tsx` | Monta a página e liga o movimento |
| `app/home/voo.ts` | Movimento da abertura e da órbita do método |
| `app/home/*.tsx` | Conteúdo de cada seção |
| `app/home/home.css` | Estilo. Todas as classes começam com `v-`, para não afetar as páginas legais nem a Industrial 360 |
| `public/voo/d` | 163 quadros de 1600x900 (8,6 MB) |
| `public/voo/m` | 82 quadros de 720x900, só índices pares (2,3 MB) |

## Peso

Ao abrir, são pedidos só 21 quadros, 1 a cada 8, que já cobrem o voo inteiro. O restante só é pedido quando a pessoa começa a rolar.

- Conexão lenta ou economia de dados: ficam só os 21.
- Movimento reduzido: um único quadro parado, e as seções viram listas.

## Origem e licença do vídeo

O voo vem do template HORIZON, do pacote Exclusive da GRIGOLETTO. A página de acesso permite uso em projetos próprios e de clientes e proíbe revender o template. As cores foram trocadas: dourado para o verde-limão da FDK e azul para o ciano. Outros compradores do pacote têm o mesmo vídeo.

## Âncoras

`#inicio`, `#aplicacoes`, `#projetos`, `#metodologia`, `#crm-whatsapp`, `#sobre` e `#contato`. As que já existiam foram mantidas, porque a Industrial 360 aponta para elas.

## Conteúdo ilustrativo

Norvane, Caiuá Odonto, Cantina Zefir e a conversa do CRM são fictícios, e a página diz isso em cada seção. Manter o aviso ao editar.
