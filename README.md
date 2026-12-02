# Meu Planner

**App publicado:** https://sadbana.github.io/meu-planner/

Planner digital pessoal: **agenda, lista de tarefas, lousa de anotações e post-its** num só lugar. Funciona no celular e no computador, sem conta e sem internet. Os dados ficam salvos no próprio aparelho.

## Funcionalidades

| Seção | O que faz |
|---|---|
| **Hoje** | Resumo do dia: compromissos de hoje (com o próximo destacado), tarefas pendentes mais urgentes e post-its fixados. A engrenagem abre **Ajustes e backup**. |
| **Agenda** | Visões **Dia** (grade de horas), **Semana** (segunda a domingo) e **Mês**. Criar, editar e excluir compromissos (título, data, início, fim, observação). Navegar com ‹ › e voltar com "Hoje". O dia atual fica destacado em verde. |
| **Tarefas** | Tarefas com prioridade (baixa, média, alta) e data opcional. Filtros Pendentes / Concluídas / Todas. Tarefas atrasadas são sinalizadas. |
| **Lousa** | Blocos de anotações longas com linhas de caderno. Reorganize arrastando pela alça ⠿ (ou pelo teclado: Espaço, setas, Espaço). |
| **Post-its** | Notas curtas em 6 cores suaves, movidas livremente pelo quadro. Toque para editar; ative "Fixar na página Hoje" para vê-las no resumo do dia. |
| **Backup** | Exporta tudo num arquivo `.json` e importa de volta, escolhendo **juntar** com os dados atuais ou **substituir tudo**. |

## Requisitos

- [Node.js](https://nodejs.org) 20 ou mais recente

## Como rodar

```bash
npm install
npm run dev
```

Abra o endereço mostrado no terminal (normalmente http://localhost:5173).

Para abrir no celular, na mesma rede Wi-Fi:

```bash
npm run dev -- --host
```

e abra no celular o endereço `Network` exibido.

## Testes

```bash
npm test
```

Cobrem a lógica sem interface:

- `src/lib/datas.test.ts` — semana começando na segunda, grade do mês (4, 5 e 6 semanas), navegação, virada de ano, ano bissexto, títulos em português, sobreposição de horários.
- `src/lib/armazenamento.test.ts` — salvar e carregar, dados corrompidos, armazenamento cheio, validação e limpeza de itens inválidos.
- `src/lib/backup.test.ts` — exportar e importar ida e volta, arquivos inválidos, juntar × substituir.
- `src/lib/tarefas.test.ts` — ordenação, filtros e prazos.
- `src/lib/postits.test.ts` — limites do quadro e posição de novos post-its.

## Instalar no celular (PWA)

O app é um PWA: depois de publicado num endereço **HTTPS**, pode ser instalado na tela inicial e funciona offline.

Este repositório já publica sozinho: a cada envio para a branch `main`, o GitHub Actions roda os testes, gera a versão final e publica em **https://sadbana.github.io/meu-planner/** (arquivo `.github/workflows/publicar.yml`). Para instalar, abra esse endereço no celular e siga o passo 3 abaixo.

Para publicar em outro lugar:

1. Gere a versão final:
   ```bash
   npm run build
   ```
   O resultado fica na pasta `dist/`.
2. Publique a pasta `dist/` em qualquer hospedagem de sites estáticos com HTTPS. Opções gratuitas: Netlify (dá para só arrastar a pasta `dist` em https://app.netlify.com/drop), GitHub Pages, Vercel ou Cloudflare Pages.
3. No celular, abra o endereço publicado e:
   - **Android (Chrome):** menu ⋮ → **Instalar app** (ou "Adicionar à tela inicial").
   - **iPhone (Safari):** botão Compartilhar → **Adicionar à Tela de Início**.

Para conferir a versão final no computador antes de publicar: `npm run build && npm run preview`.

> **Importante:** os dados ficam salvos no navegador de cada aparelho. Instalar o app no celular e abrir no computador são dois "cadernos" separados. Use **Ajustes → Exportar / Importar** para fazer backup ou levar os dados de um para o outro. Limpar os dados do navegador apaga o planner, então faça backups de vez em quando.

## Estrutura

```
src/
  lib/            lógica sem interface (testada)
    tipos.ts        estrutura dos dados
    datas.ts        datas da agenda (date-fns, pt-BR, semana na segunda)
    armazenamento.ts  salvar/carregar e validação (localStorage)
    backup.ts       exportar/importar
    tarefas.ts      ordenação, filtros e prazos
    postits.ts      posição dos post-its e paleta
    dados.tsx       estado global e ações (React context)
  components/     peças reutilizáveis (navegação, modal, ícones)
  features/       uma pasta por seção: hoje, agenda, tarefas, lousa, postits, ajustes
  hooks/          hooks utilitários
  styles/         tema e estilos (tokens da paleta no topo de global.css)
public/           ícones do app
```

## Paleta

Definida como variáveis CSS no topo de `src/styles/global.css`:

| Token | Cor | Uso |
|---|---|---|
| `--fundo` | `#FFFFFF` | fundo de todas as telas |
| `--verde` | `#0F4D0F` | títulos, botões, navegação, dia atual (contraste 10:1) |
| `--verde-medio` | `#3D6E3D` | texto secundário (6:1) |
| `--verde-contorno` | `#6A926A` | contorno de campos (3,5:1) |
| `--verde-borda` | `#C9DCC9` | linhas e divisórias |
| `--verde-suave` / `--verde-nevoa` | `#EAF3EA` / `#F5FAF5` | destaques e fundos leves |
| `--texto` | `#1C2A1C` | texto corrido |

Os post-its usam fundos pastel (amarelo, verde, azul, rosa, lavanda, creme) com texto e bordas em `#0F4D0F`.
