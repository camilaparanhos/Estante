
CREATE TABLE IF NOT EXISTS categorias (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(60) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS livros (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(150) NOT NULL,
  autor VARCHAR(120) NOT NULL,
  ano SMALLINT UNSIGNED NULL,
  categoria_id INT UNSIGNED NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_livros_categoria FOREIGN KEY (categoria_id) REFERENCES categorias(id)
) ENGINE=InnoDB;

INSERT IGNORE INTO categorias (nome) VALUES
('Romance'), ('Ficção científica'), ('Fantasia'), ('Técnico'), ('Biografia'), ('História'), ('Poesia');

INSERT INTO livros (titulo, autor, ano, categoria_id) VALUES
('Dom Casmurro', 'Machado de Assis', 1899, 1),
('Duna', 'Frank Herbert', 1965, 2),
('O Hobbit', 'J. R. R. Tolkien', 1937, 3),
('Código Limpo', 'Robert C. Martin', 2008, 4);
