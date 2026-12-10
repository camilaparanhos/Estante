const estado = {
  livros: [],
  categorias: [],
  avaliacoes: [],
  livroAberto: null
};

const cores = ['#1f3a5f', '#1f7a6d', '#7a3b69', '#8a5a1f', '#3b5d7a', '#5a6b2a'];

const elementos = {
  lista: document.getElementById('lista'),
  status: document.getElementById('status'),
  busca: document.getElementById('filtro-busca'),
  filtroCategoria: document.getElementById('filtro-categoria'),
  dialogoLivro: document.getElementById('dialogo-livro'),
  formLivro: document.getElementById('form-livro'),
  livroErro: document.getElementById('livro-erro'),
  livroCategoria: document.getElementById('livro-categoria'),
  dialogoAvaliacao: document.getElementById('dialogo-avaliacao'),
  formAvaliacao: document.getElementById('form-avaliacao'),
  avaliacaoErro: document.getElementById('avaliacao-erro'),
  avaliacaoLista: document.getElementById('avaliacao-lista')
};

let temporizadorBusca = null;

function criar(tag, texto, classe) {
  const no = document.createElement(tag);
  if (texto !== undefined) no.textContent = texto;
  if (classe) no.className = classe;
  return no;
}

function mostrarStatus(texto) {
  elementos.status.textContent = texto;
}

function mostrarErro(elemento, texto) {
  elemento.textContent = texto;
  elemento.hidden = !texto;
}

function avaliacoesDoLivro(livroId) {
  return estado.avaliacoes.filter((a) => a.livroId === String(livroId));
}

function resumoNota(livroId) {
  const lista = avaliacoesDoLivro(livroId);
  if (lista.length === 0) return null;
  const soma = lista.reduce((total, a) => total + a.nota, 0);
  return { media: soma / lista.length, quantidade: lista.length };
}

function preencherCategorias() {
  elementos.filtroCategoria.replaceChildren();
  elementos.livroCategoria.replaceChildren();

  const todas = criar('option', 'Todas as categorias');
  todas.value = '';
  elementos.filtroCategoria.append(todas);

  const escolha = criar('option', 'Selecione');
  escolha.value = '';
  elementos.livroCategoria.append(escolha);

  estado.categorias.forEach((categoria) => {
    const a = criar('option', categoria.nome);
    a.value = categoria.id;
    elementos.filtroCategoria.append(a);

    const b = criar('option', categoria.nome);
    b.value = categoria.id;
    elementos.livroCategoria.append(b);
  });
}

function criarCartao(livro) {
  const cartao = criar('article', undefined, 'livro');
  cartao.style.setProperty('--lombada', cores[livro.id % cores.length]);

  cartao.append(criar('h3', livro.titulo));
  cartao.append(criar('p', livro.autor, 'autor'));

  const detalhes = livro.categoria + (livro.ano ? ', ' + livro.ano : '');
  cartao.append(criar('p', detalhes, 'meta'));

  const resumo = resumoNota(livro.id);
  const nota = criar('p', undefined, 'nota');
  if (resumo) {
    nota.append('★ ' + resumo.media.toFixed(1).replace('.', ','));
    nota.append(criar('span', ' (' + resumo.quantidade + (resumo.quantidade === 1 ? ' avaliação)' : ' avaliações)')));
  } else {
    nota.append(criar('span', 'Sem avaliações'));
  }
  cartao.append(nota);

  const acoes = criar('div', undefined, 'livro-acoes');

  const avaliar = criar('button', 'Avaliações', 'botao botao-principal');
  avaliar.type = 'button';
  avaliar.addEventListener('click', () => abrirAvaliacoes(livro));

  const editar = criar('button', 'Editar', 'botao botao-secundario');
  editar.type = 'button';
  editar.addEventListener('click', () => abrirFormularioLivro(livro));

  const excluir = criar('button', 'Excluir', 'botao botao-perigo');
  excluir.type = 'button';
  excluir.addEventListener('click', () => excluirLivro(livro));

  acoes.append(avaliar, editar, excluir);
  cartao.append(acoes);
  return cartao;
}

function renderizarLivros() {
  elementos.lista.replaceChildren(...estado.livros.map(criarCartao));
}

async function carregarLivros() {
  mostrarStatus('Carregando livros...');
  try {
    estado.livros = await buscarLivros(elementos.busca.value.trim(), elementos.filtroCategoria.value);
    renderizarLivros();
    if (estado.livros.length === 0) {
      mostrarStatus('Nenhum livro encontrado. Ajuste a pesquisa ou cadastre um novo livro.');
    } else {
      mostrarStatus(estado.livros.length + (estado.livros.length === 1 ? ' livro' : ' livros'));
    }
  } catch (erro) {
    estado.livros = [];
    renderizarLivros();
    mostrarStatus('Erro ao carregar livros: ' + erro.message);
  }
}

function abrirFormularioLivro(livro) {
  mostrarErro(elementos.livroErro, '');
  elementos.formLivro.reset();
  document.getElementById('livro-id').value = livro ? livro.id : '';
  document.getElementById('livro-titulo-dialogo').textContent = livro ? 'Editar livro' : 'Novo livro';

  if (livro) {
    document.getElementById('livro-titulo').value = livro.titulo;
    document.getElementById('livro-autor').value = livro.autor;
    document.getElementById('livro-ano').value = livro.ano || '';
    elementos.livroCategoria.value = livro.categoria_id;
  }

  elementos.dialogoLivro.showModal();
}

elementos.formLivro.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  mostrarErro(elementos.livroErro, '');

  const livro = {
    id: document.getElementById('livro-id').value,
    titulo: document.getElementById('livro-titulo').value.trim(),
    autor: document.getElementById('livro-autor').value.trim(),
    categoria_id: elementos.livroCategoria.value,
    ano: document.getElementById('livro-ano').value
  };

  if (!livro.titulo || !livro.autor || !livro.categoria_id) {
    mostrarErro(elementos.livroErro, 'Preencha título, autor e categoria.');
    return;
  }

  try {
    const resposta = await gravarLivro(livro);
    elementos.dialogoLivro.close();
    await carregarLivros();
    mostrarStatus(resposta.mensagem);
  } catch (erro) {
    mostrarErro(elementos.livroErro, erro.message);
  }
});

document.getElementById('livro-cancelar').addEventListener('click', () => elementos.dialogoLivro.close());
document.getElementById('botao-novo').addEventListener('click', () => abrirFormularioLivro(null));

async function excluirLivro(livro) {
  if (!confirm('Excluir "' + livro.titulo + '" e todas as avaliações dele?')) return;

  try {
    const resposta = await removerLivro(livro.id);
    await apagarAvaliacoesDoLivro(livro.id);
    await carregarLivros();
    mostrarStatus(resposta.mensagem);
  } catch (erro) {
    mostrarStatus('Erro ao excluir: ' + erro.message);
  }
}

function renderizarAvaliacoes() {
  if (!estado.livroAberto) return;

  const usuario = auth.currentUser;
  const lista = avaliacoesDoLivro(estado.livroAberto.id).sort((a, b) => {
    const dataA = a.criadoEm ? a.criadoEm.toMillis() : Date.now();
    const dataB = b.criadoEm ? b.criadoEm.toMillis() : Date.now();
    return dataB - dataA;
  });

  const minha = lista.find((a) => a.uid === usuario.uid);
  if (minha && !elementos.formAvaliacao.dataset.editado) {
    document.getElementById('avaliacao-nota').value = minha.nota;
    document.getElementById('avaliacao-comentario').value = minha.comentario || '';
  }

  if (lista.length === 0) {
    elementos.avaliacaoLista.replaceChildren(criar('li', 'Este livro ainda não tem avaliações.'));
    return;
  }

  const itens = lista.map((avaliacao) => {
    const item = criar('li');
    item.append(criar('div', '★'.repeat(avaliacao.nota) + '☆'.repeat(5 - avaliacao.nota), 'estrelas'));
    if (avaliacao.comentario) item.append(criar('p', avaliacao.comentario));
    item.append(criar('div', avaliacao.email, 'quem'));

    if (avaliacao.uid === usuario.uid) {
      const remover = criar('button', 'Apagar minha avaliação', 'botao-texto');
      remover.type = 'button';
      remover.addEventListener('click', async () => {
        try {
          await apagarAvaliacao(avaliacao.id);
          elementos.formAvaliacao.reset();
          delete elementos.formAvaliacao.dataset.editado;
        } catch (erro) {
          mostrarErro(elementos.avaliacaoErro, 'Não foi possível apagar a avaliação.');
        }
      });
      item.append(remover);
    }

    return item;
  });

  elementos.avaliacaoLista.replaceChildren(...itens);
}

function abrirAvaliacoes(livro) {
  estado.livroAberto = livro;
  mostrarErro(elementos.avaliacaoErro, '');
  elementos.formAvaliacao.reset();
  delete elementos.formAvaliacao.dataset.editado;
  document.getElementById('avaliacao-titulo').textContent = livro.titulo;
  renderizarAvaliacoes();
  elementos.dialogoAvaliacao.showModal();
}

elementos.formAvaliacao.addEventListener('input', () => {
  elementos.formAvaliacao.dataset.editado = '1';
});

elementos.formAvaliacao.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  mostrarErro(elementos.avaliacaoErro, '');

  try {
    await publicarAvaliacao(
      estado.livroAberto.id,
      document.getElementById('avaliacao-nota').value,
      document.getElementById('avaliacao-comentario').value.trim()
    );
    delete elementos.formAvaliacao.dataset.editado;
  } catch (erro) {
    mostrarErro(elementos.avaliacaoErro, 'Não foi possível publicar a avaliação.');
  }
});

document.getElementById('avaliacao-fechar').addEventListener('click', () => elementos.dialogoAvaliacao.close());

elementos.dialogoAvaliacao.addEventListener('close', () => {
  estado.livroAberto = null;
});

elementos.busca.addEventListener('input', () => {
  clearTimeout(temporizadorBusca);
  temporizadorBusca = setTimeout(carregarLivros, 300);
});

elementos.filtroCategoria.addEventListener('change', carregarLivros);

async function iniciarApp() {
  observarAvaliacoes(
    (lista) => {
      estado.avaliacoes = lista;
      renderizarLivros();
      renderizarAvaliacoes();
    },
    () => mostrarStatus('Não foi possível carregar as avaliações do Firebase.')
  );

  if (estado.categorias.length === 0) {
    try {
      estado.categorias = await buscarCategorias();
      preencherCategorias();
    } catch (erro) {
      mostrarStatus('Erro ao carregar categorias: ' + erro.message);
    }
  }

  await carregarLivros();
}
