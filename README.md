# Meus Cursos no tablet (vídeos direto do Google Drive)

Primeira versão. Os vídeos ficam no seu Google Drive e o tablet toca direto de lá, sem baixar nada.
Funciona no **Chrome** do Galaxy Tab S10 FE e vira um ícone na tela inicial, como um app.

## O que vem nesta pasta
| Arquivo | Para que serve |
|---|---|
| `index.html` | O app (mesma cara do app do computador). |
| `sw.js` | Peça que busca os vídeos no Drive com o seu login. Tem que ficar junto do `index.html`. |
| `manifest.webmanifest`, `icone-192.png`, `icone-512.png` | Ícone e nome para "Adicionar à tela inicial". |

## O que o app já faz
- Entrar com a sua conta do Google (só leitura dos seus arquivos; o app não apaga nem muda nada no seu Drive).
- **+ Adicionar curso**: escolhe a pasta de um curso no Drive (a janela já abre na pasta `Cursos`, se existir). O **×** tira da tela sem apagar.
- Lista de aulas em ordem (001, 002…), miniatura e duração vindas do próprio Drive, barra de progresso e selo de assistida.
- Continua de onde parou (volta 3 s), marca como assistida a partir de 95%, toca a próxima, velocidade de 0,75× a 2×.
- Anotações por aula com **+ Minuto atual**. Os minutos marcados viram botões: tocar num deles volta o vídeo àquele ponto.
- Baixar anotações em .txt. Exportar e importar backup no **mesmo formato do app do computador** (dá para trazer o progresso do PC).
- O progresso fica no tablet e também numa área escondida do seu Drive, que só este app enxerga.

## Para colocar no ar (uma vez só)
1. **Vídeos no Drive:** em drive.google.com, crie uma pasta `Cursos` e arraste para dentro as pastas dos cursos
   (por exemplo `D:\app curso\Cursos\Dominando o Cálculo`). Use o mesmo nome de pasta do computador, para o backup do progresso casar.
2. **Login do Google (Google Cloud):** criar um projeto gratuito, ligar a "Google Drive API" e criar um "ID do cliente OAuth"
   do tipo "Aplicativo da Web". O ID gerado vai no começo do `index.html`, na linha `const CLIENT_ID = '...'`.
   O Claude guia isso passo a passo.
3. **Endereço na internet:** o app precisa morar num endereço `https://` (ideia: GitHub Pages, de graça).
   Esse endereço também é cadastrado no passo 2, em "Origens JavaScript autorizadas".
4. **No tablet:** abrir o endereço no Chrome, tocar em ⋮ e depois em **Adicionar à tela inicial**.

## Limites desta primeira versão
- O login do Google dura 1 hora. Depois disso o app mostra **Entrar de novo e continuar** e volta ao ponto em que estava.
- Enquanto o projeto do Google Cloud estiver em "modo de teste", o Google mostra um aviso de "app não verificado" no login. É normal: o app é seu e só você usa.
- Vídeos em MPEG-TS (o caso do Revit antes da conversão) não tocam no tablet. Envie para o Drive só vídeos já convertidos.
- Sem internet não toca (os vídeos não ficam no tablet).
- Transmitir para a TV (Chromecast) fica para a próxima versão.
