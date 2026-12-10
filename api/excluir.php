<?php
require __DIR__ . '/conexao.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder(['erro' => 'Método não permitido.'], 405);
}

$id = (int) (entradaJson()['id'] ?? 0);

if ($id <= 0) {
    responder(['erro' => 'Livro inválido.'], 422);
}

try {
    $consulta = $pdo->prepare('DELETE FROM livros WHERE id = :id');
    $consulta->execute([':id' => $id]);

    if ($consulta->rowCount() === 0) {
        responder(['erro' => 'Livro não encontrado.'], 404);
    }

    responder(['id' => $id, 'mensagem' => 'Livro excluído.']);
} catch (PDOException $e) {
    responder(['erro' => 'Erro ao excluir o livro.'], 500);
}
