# Preserva IFPE

Portal do Campus Jaboatão dos Guararapes com acesso separado para aluno, responsável e administração.

## Requisitos

- Node.js 20 ou mais recente
- npm

## Executar localmente

```bash
npm ci
npm run dev
```

Abra `http://localhost:5173`.

No primeiro acesso, crie a conta de administração. Alunos e responsáveis podem solicitar cadastro; a coordenação precisa ativar as contas. Professores e administradores são cadastrados pela administração.

As contas e os dados deste protótipo ficam no armazenamento local do navegador. Não use dados reais de estudantes; para produção, é necessário configurar autenticação e persistência no servidor.

## Build

```bash
npm run build
```
