# Financy — Dashboard de Finanças Pessoais

App desktop para controle financeiro pessoal feito com Electron.

## Pré-requisitos

- [Node.js](https://nodejs.org/) versão 18 ou superior
- npm (vem junto com o Node.js)

## Como rodar e gerar o .exe

### 1. Instale as dependências

Abra o terminal (PowerShell ou CMD) dentro da pasta `financy-electron` e rode:

```
npm install
```

### 2. Testar antes de buildar (opcional)

```
npm start
```

Isso abre o app direto no seu computador sem precisar compilar.

### 3. Gerar o instalador .exe

```
npm run build
```

O arquivo `.exe` será gerado dentro da pasta `dist/`.
Procure por um arquivo como `Financy Setup 1.0.0.exe`.

Basta executar esse arquivo para instalar o Financy no Windows!

---

## Funcionalidades

- **Dashboard** com cards de resumo, gráfico de receitas vs despesas e gráfico de categorias
- **Extrato** com todos os lançamentos, filtros e opção de deletar
- **Metas financeiras** com barra de progresso e atualização de valor
- **Nova transação** para adicionar receitas e despesas
- **Dados persistidos** localmente no seu computador (sem internet)
- **Navegar por meses** com os botões na barra lateral

---

## Estrutura do projeto

```
financy-electron/
├── src/
│   ├── main.js       ← processo principal do Electron
│   ├── preload.js    ← ponte segura entre app e sistema
│   ├── index.html    ← interface
│   ├── style.css     ← estilos
│   └── app.js        ← lógica do app
├── assets/
│   └── icon.png      ← ícone do app
└── package.json
```
