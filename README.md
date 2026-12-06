# Motor Run 3D — Bahia

Jogo de corrida 3D (motos e carros) em HTML/JS puro + [three.js r128](https://threejs.org). Sem build, sem Node:
basta servir os arquivos estáticos (GitHub Pages funciona direto).

## Como publicar no GitHub Pages
1. Suba o conteúdo desta pasta na raiz do repositório.
2. *Settings → Pages → Deploy from a branch →* `main` / `(root)`.
3. Acesse `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.

## Como rodar localmente
Navegadores bloqueiam `fetch` em `file://`, então use um servidor estático:
```
python -m http.server 8000     # depois abra http://localhost:8000
```

## Estrutura
```
index.html            página (só estrutura; sem código embutido)
css/
  base.css            variáveis, canvas e camadas
  interface.css       HUD, overlays, botões e GPS
  menu.css            logotipo, tela de loading e página inicial
  radio.css           mini player de música
js/
  depuracao.js        caixa de erros na tela (mostra arquivo:linha)
  menu.js             página inicial leve (escolha de fase/veículo/gráfico)
  carregador.js       baixa three.js + módulos + dados em paralelo e inicia o jogo
  jogo/01…31-*.js     módulos do jogo, por tema (cena, física do cenário, sandbox, veículos 3D, áudio, GPS, loop…)
  dados/*.js          blocos de dados pesados (modelos 3D em base64), isolados do código
assets/
  img/                80 texturas/imagens (webp, jpg, png)
  audio/musica/       mp3 do rádio + playlist.json (ver LEIA-ME.txt)
  audio/sfx/          mp3 de efeitos + sfx.json (ver LEIA-ME.txt)
  data/pedestres.bin  animações dos pedestres 3D (binário)
```

## Rádio e efeitos sonoros
- **Músicas:** coloque os `.mp3` em `assets/audio/musica/` e liste-os em `playlist.json` (ordem de reprodução).
  O rádio começa quando a corrida começa, o mini player só aparece quando uma música inicia ou é trocada (5 s),
  e a tecla **R** (ou toque no player) passa para a música da frente, voltando à primeira depois da última.
  Pausar o jogo pausa a música. Sem músicas na playlist, o rádio simplesmente não aparece.
- **Efeitos:** `.mp3` em `assets/audio/sfx/`, nomeados em `sfx.json`; no código, `tocarSfx('nome')`.
- O repositório é público: use apenas áudio que você tem direito de distribuir.

## Como o carregamento funciona
- A página inicial pesa ~20 KB. Em segundo plano (tempo ocioso) os módulos e `pedestres.bin` são pré-baixados.
- Ao clicar em COMEÇAR: three.js (CDN) + módulos + dados baixam em paralelo e rodam na ordem de `js/carregador.js`.
- **A ordem dos módulos importa:** o código original depende de *hoisting* de funções e de uma sequência de execução
  (inclusive geração aleatória com semente). Por isso os módulos são executados juntos, em um único script, e não
  como `<script>` separados nem módulos ES. Para adicionar/remover um módulo, edite a lista `ARQUIVOS`.
- Erros aparecem na tela como `jogo/28-loop-principal.js:120:15`.

## Observações
- Sem minificação de propósito: o GitHub Pages já serve com gzip e o código fica editável.
- Imagens carregadas ao iniciar uma fase: ~2 MB (texturas de asfalto, pedras, árvores e carros NPC).
- Atualizou um arquivo e o navegador mostra o antigo? O Pages usa cache de ~10 min: recarregue com Ctrl+F5.

## Créditos
- "1986 Ford Escort XR3" por [Ezo](https://sketchfab.com/EzoYEAHH), CC-BY-4.0 (adaptado em low-poly).
- "1968 Volkswagen Beetle" por [Ddiaz Design](https://sketchfab.com/ddiaz-design), CC-BY-NC-SA-4.0 (adaptado em low-poly).
- Texturas/modelos Poly Haven (CC0): asphalt_02, grass_medium, aerial_mud_1, namaqualand stones, quiver trees, island_tree_02 e outros.
