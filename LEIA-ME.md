# Site da Panelada Nordestina (projeto de cliente, separado do site da Voluen)
Site estático de 5 páginas: Início, Cardápio, Sobre, Como pedir, Contato. Abra index.html.
## É EXEMPLO até a cliente confirmar
- Cardápio e preços: dados da cliente. Textos, horário, endereço, formas de pagamento: exemplos.
- WhatsApp (99) 98852-7820 e o cardápio/preços vieram da cliente (24/12). Pratos do dia: lista HOJE em site.js.
- Fotos em img/: 5 marmitas geradas por IA (Gemini, enviadas pelo usuário em 24/12). Trocar pelas fotos reais da cliente quando ela mandar (mesmos nomes de arquivo ou ajuste o mapa IMG em site.js).
- Faixa "Prévia em construção" no topo (classe .previa): remover ao publicar. Remover também noindex.
## Pedidos (etapa 2)
- supabase/pedidos.sql + PASSO-A-PASSO.md, config.js (URL + anon), painel.html (login da equipe). Sem config.js preenchido o site funciona como antes, só pelo WhatsApp.

## Falta para publicar
Repositório próprio da cliente, domínio, política de privacidade dela, painel de vendas (etapa 2, orçamento separado).
## Mídia (trocar pelas fotos reais da cliente assim que ela mandar)
- Fotos em img/ (marmita-panelada, marmita-frango-ao-molho, marmita-frango-frito) foram GERADAS POR IA (24/12), como ilustração das marmitas. Faltam assado de panela e bife de frango (limite diário do gerador). Mapa IMG em site.js.
- Vídeo da abertura: coloque video/hero.mp4 (10-15 s, sem som, até ~8 MB). Sem o arquivo, aparece a foto da panelada.
