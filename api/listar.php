<?php
require __DIR__ . '/conexao.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    responder(['erro' => 'Método não permitido.'], 405);
}

$busca = trim($_GET['busca'] ?? '');
$categoriaId = (int) ($_GET['categoria_id'] ?? 0);

$sql = 'SELECT l.id, l.titulo, l.autor, l.ano, l.categoria_id, c.nome AS categoria
        FROM livros l
        INNER JOIN categorias c ON c.id = l.categoria_id
        WHERE 1 = 1';
$parametros = [];

if ($busca !== '') {
    $sql .= ' AND (l.titulo LIKE :busca_titulo OR l.autor LIKE :busca_autor)';
    $parametros[':busca_titulo'] = '%' . $busca . '%';
    $parametros[':busca_autor'] = '%' . $busca . '%';
}

if ($categoriaId > 0) {
    $sql .= ' AND l.categoria_id = :categoria';
    $parametros[':categoria'] = $categoriaId;
}

$sql .= ' ORDER BY l.titulo';

try {
    $consulta = $pdo->prepare($sql);
    $consulta->execute($parametros);
    responder($consulta->fetchAll());
} catch (PDOException $e) {
    responder(['erro' => 'Erro ao listar livros.'], 500);
}
