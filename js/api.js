const PASTA_API = 'api/';

async function requisitar(arquivo, opcoes = {}) {
  const resposta = await fetch(PASTA_API + arquivo, opcoes);
  let dados;

  try {
    dados = await resposta.json();
  } catch (e) {
    throw new Error('Resposta inválida do servidor.');
  }

  if (!resposta.ok) {
    throw new Error(dados.erro || 'Falha na requisição.');
  }

  return dados;
}

function enviarJson(arquivo, corpo) {
  return requisitar(arquivo, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo)
  });
}

function buscarCategorias() {
  return requisitar('categorias.php');
}

function buscarLivros(busca, categoriaId) {
  const parametros = new URLSearchParams();
  if (busca) parametros.set('busca', busca);
  if (categoriaId) parametros.set('categoria_id', categoriaId);
  return requisitar('listar.php?' + parametros.toString());
}

function gravarLivro(livro) {
  return enviarJson('salvar.php', livro);
}

function removerLivro(id) {
  return enviarJson('excluir.php', { id });
}
