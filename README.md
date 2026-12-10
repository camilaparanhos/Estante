# Estante — Biblioteca pessoal

Aplicação web para cadastrar livros e avaliá-los, usando dois bancos de dados: **Firebase** (no lado cliente, direto pelo JavaScript) e **MySQL via PHP/PDO** (no lado servidor), integrados por **AJAX** com `fetch()`.

**Site publicado:** http://estantecamila.kesug.com

## Tecnologias

- HTML5, CSS3 e JavaScript
- Firebase Authentication e Cloud Firestore (SDK por CDN)
- PHP com PDO
- MySQL
- AJAX com `fetch()`

## Requisitos funcionais

| Código | Funcionalidade | Onde roda |
|---|---|---|
| RF01 | Cadastrar livros | `api/salvar.php` (PDO/MySQL) |
| RF02 | Listar livros | `api/listar.php` (PDO/MySQL) |
| RF03 | Editar e excluir livros | `api/salvar.php` e `api/excluir.php` |
| RF04 | Login, cadastro de conta e logout | Firebase Authentication (JavaScript) |
| RF05 | Pesquisar por título ou autor e filtrar por categoria | `api/listar.php` |
| RF06 | Avaliar livros com nota e comentário | Cloud Firestore (JavaScript) |

## Organização dos bancos de dados

**O que fica no Firebase:** as contas de usuário (Authentication) e as avaliações dos livros (Firestore, coleção `avaliacoes`, com os campos `livroId`, `uid`, `email`, `nota`, `comentario` e `criadoEm`).

**O que fica no MySQL:** o catálogo de livros, nas tabelas `categorias` e `livros`, ligadas pela chave estrangeira `livros.categoria_id`.

**Por que dois bancos:** o catálogo é um dado estruturado e relacional, que pede consultas com JOIN, filtros e integridade, e o MySQL atende bem a isso. O login e as avaliações são dados de usuário que mudam com frequência e se beneficiam de autenticação pronta e atualização em tempo real, que o Firebase oferece direto no navegador, sem servidor.

**Como cada um contribui:** o MySQL responde quais livros existem, e o Firebase responde quem é o usuário e o que cada um achou dos livros. A tela junta os dois: o cartão do livro (MySQL) mostra a nota média calculada com as avaliações do Firestore. Ao excluir um livro, o PHP remove o registro do MySQL e o JavaScript apaga as avaliações dele no Firestore.

## Comunicação entre interface, PHP e bancos

1. O navegador carrega `index.html` e os scripts.
2. `auth.js` e `avaliacoes.js` se comunicam diretamente com o Firebase, sem PHP como intermediário.
3. `api.js` usa `fetch()` para chamar os arquivos de `api/`, trocando dados em JSON sem recarregar a página.
4. Os arquivos PHP usam `conexao.php` (PDO com consultas preparadas), executam a operação no MySQL e devolvem JSON.
5. `app.js` recebe a resposta e atualiza a interface.

## Estrutura do projeto

```
index.html
css/style.css
js/firebase-config.js   configuração do projeto Firebase
js/firebase.js          inicialização do Auth e do Firestore
js/auth.js              RF04
js/avaliacoes.js        RF06
js/api.js               AJAX com fetch
js/app.js               interface, RF01 a RF03 e RF05
api/conexao.php         conexão PDO e respostas em JSON
api/listar.php          listar e filtrar livros
api/salvar.php          inserir e atualizar livros
api/excluir.php         excluir livros
api/categorias.php      listar categorias
banco.sql               estrutura e dados iniciais do MySQL
```

## Como executar localmente

1. Instale o XAMPP e ligue o Apache e o MySQL.
2. Copie a pasta do projeto para `htdocs/biblioteca`.
3. No phpMyAdmin, importe o arquivo `banco.sql`.
4. Crie um projeto no Firebase, ative o Authentication (e-mail/senha) e o Firestore, e preencha `js/firebase-config.js` com a configuração do app Web.
5. Publique estas regras no Firestore:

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

6. Acesse `http://localhost/biblioteca/`.
