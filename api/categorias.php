<?php
require __DIR__ . '/conexao.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    responder(['erro' => 'Método não permitido.'], 405);
}

try {
    $consulta = $pdo->query('SELECT id, nome FROM categorias ORDER BY nome');
    responder($consulta->fetchAll());
} catch (PDOException $e) {
    responder(['erro' => 'Erro ao listar categorias.'], 500);
}
