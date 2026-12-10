# Estante — Biblioteca pessoal

Aplicação web com dois bancos de dados: Firebase (cliente) e MySQL via PHP/PDO (servidor), integrados por AJAX com `fetch()`.

## Requisitos funcionais

| Código | Funcionalidade | Onde roda |
|---|---|---|
| RF01 | Cadastrar livros | `api/salvar.php` (PDO/MySQL) |
| RF02 | Listar livros | `api/listar.php` (PDO/MySQL) |
| RF03 | Editar e excluir livros | `api/salvar.php` e `api/excluir.php` |
| RF04 | Login, cadastro e logout | Firebase Authentication (JavaScript) |
| RF05 | Pesquisar por título/autor e filtrar por categoria | `api/listar.php` |
| RF06 | Avaliar livros com nota e comentário | Cloud Firestore (JavaScript) |

## Explicação dos bancos de dados

**O que fica no Firebase:** contas de usuário (Authentication) e as avaliações dos livros (Firestore, coleção `avaliacoes`, com `livroId`, `uid`, `email`, `nota`, `comentario`, `criadoEm`).

**O que fica no MySQL:** o catálogo, com as tabelas `categorias` e `livros`, ligadas por chave estrangeira (`livros.categoria_id`).

**Por que dois bancos:** o catálogo é estruturado e relacional, e pede consultas com JOIN, filtros e integridade, o que o MySQL faz bem. Login e avaliações são dados de usuário que mudam o tempo todo e se beneficiam de autenticação pronta e atualização em tempo real, que o Firebase entrega direto no navegador, sem servidor.

**Como cada um contribui:** o MySQL responde "quais livros existem"; o Firebase responde "quem é o usuário" e "o que cada usuário achou". A tela junta os dois: o cartão do livro (MySQL) mostra a nota média calculada a partir do Firestore. Ao excluir um livro, o PHP remove o registro do MySQL e o JavaScript apaga as avaliações dele no Firestore.

**Comunicação:**

1. O navegador carrega `index.html` e os scripts.
2. `auth.js` e `avaliacoes.js` falam direto com o Firebase, sem PHP no meio.
3. `api.js` usa `fetch()` para chamar `api/*.php` em JSON, sem recarregar a página.
4. Os arquivos PHP usam `conexao.php` (PDO com consultas preparadas), executam no MySQL e devolvem JSON.
5. `app.js` recebe a resposta e atualiza a interface.

## Estrutura

```
index.html
css/style.css
js/firebase-config.js   configuração do projeto Firebase
js/firebase.js          inicialização (auth e Firestore)
js/auth.js              RF04
js/avaliacoes.js        RF06
js/api.js               AJAX com fetch
js/app.js               interface, RF01 a RF03 e RF05
api/conexao.php         conexão PDO e funções de resposta JSON
api/listar.php          listar e filtrar
api/salvar.php          inserir e atualizar
api/excluir.php         excluir
api/categorias.php      listar categorias
banco.sql               estrutura e dados iniciais
```

## Configuração

### 1. Firebase

1. Em https://console.firebase.google.com crie um projeto.
2. Em Authentication, ative o provedor E-mail/senha.
3. Em Firestore Database, crie o banco e use estas regras:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /avaliacoes/{id} {
      allow read: if request.auth != null;
      allow create, update: if request.auth != null
        && request.resource.data.uid == request.auth.uid
        && id == request.resource.data.livroId + '_' + request.auth.uid;
      allow delete: if request.auth != null;
    }
  }
}
```

4. Em Configurações do projeto, registre um app Web e copie o objeto `firebaseConfig` para `js/firebase-config.js`.
5. Em Authentication, na aba Configurações, adicione o domínio do seu site em Domínios autorizados.

### 2. MySQL local (XAMPP)

1. Inicie Apache e MySQL.
2. No phpMyAdmin, importe `banco.sql`.
3. Copie a pasta do projeto para `htdocs/biblioteca`.
4. Acesse http://localhost/biblioteca/

### 3. Publicação no InfinityFree

1. Crie a conta e a hospedagem.
2. No painel, crie um banco MySQL e anote host, nome, usuário e senha.
3. No phpMyAdmin da hospedagem, selecione o banco criado e importe `banco.sql`. Antes, apague as duas primeiras linhas do arquivo (`CREATE DATABASE` e `USE`), pois o banco já existe.
4. Edite `api/conexao.php` com os dados do banco da hospedagem.
5. Envie todos os arquivos para a pasta `htdocs` pelo Gerenciador de Arquivos ou FTP.

### 4. GitHub

```
git init
git add .
git commit -m "Projeto Estante"
git branch -M main
git remote add origin URL_DO_REPOSITORIO
git push -u origin main
```

Antes de enviar, confira se `api/conexao.php` não está com a senha real do banco.

## Roteiro do vídeo (2 a 3 minutos)

1. Mostrar o site publicado e criar uma conta (Firebase Authentication).
2. Cadastrar um livro, editar e excluir outro (AJAX, sem recarregar).
3. Pesquisar por título e filtrar por categoria.
4. Abrir um livro, publicar uma avaliação e mostrar a nota média no cartão.
5. Mostrar no Firebase Console o documento criado em `avaliacoes`.
6. Mostrar no phpMyAdmin a tabela `livros`.
7. Mostrar no código `js/firebase.js`, `js/api.js` e `api/conexao.php` (PDO).
8. Na aba Rede (F12), mostrar as chamadas `fetch` para `listar.php` e `salvar.php`.
