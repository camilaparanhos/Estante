<?php
require __DIR__ . '/conexao.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder(['erro' => 'Método não permitido.'], 405);
}

$dados = entradaJson();
$id = (int) ($dados['id'] ?? 0);
$titulo = trim($dados['titulo'] ?? '');
$autor = trim($dados['autor'] ?? '');
$categoriaId = (int) ($dados['categoria_id'] ?? 0);
$ano = ($dados['ano'] ?? '') === '' ? null : (int) $dados['ano'];

if ($titulo === '' || $autor === '') {
    responder(['erro' => 'Informe título e autor.'], 422);
}

if ($categoriaId <= 0) {
    responder(['erro' => 'Selecione uma categoria.'], 422);
}

if ($ano !== null && ($ano < 1000 || $ano > (int) date('Y') + 1)) {
    responder(['erro' => 'Ano inválido.'], 422);
}

try {
    if ($id > 0) {
        $consulta = $pdo->prepare(
            'UPDATE livros SET titulo = :titulo, autor = :autor, ano = :ano, categoria_id = :categoria WHERE id = :id'
        );
        $consulta->execute([
            ':titulo' => $titulo,
            ':autor' => $autor,
            ':ano' => $ano,
            ':categoria' => $categoriaId,
            ':id' => $id
        ]);
        responder(['id' => $id, 'mensagem' => 'Livro atualizado.']);
    }

    $consulta = $pdo->prepare(
        'INSERT INTO livros (titulo, autor, ano, categoria_id) VALUES (:titulo, :autor, :ano, :categoria)'
    );
    $consulta->execute([
        ':titulo' => $titulo,
        ':autor' => $autor,
        ':ano' => $ano,
        ':categoria' => $categoriaId
    ]);
    responder(['id' => (int) $pdo->lastInsertId(), 'mensagem' => 'Livro cadastrado.'], 201);
} catch (PDOException $e) {
    responder(['erro' => 'Erro ao salvar o livro.'], 500);
}
