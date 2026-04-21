CREATE DATABASE IF NOT EXISTS agenda_contactos
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE agenda_contactos;

-- Tabla de categorías (separada para poder añadir más fácilmente)
CREATE TABLE categorias (
  id     INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL
);

INSERT INTO categorias (nombre) VALUES
  ('Familia'),
  ('Amigo'),
  ('Trabajo'),
  ('Otro');

-- Tabla principal de contactos
CREATE TABLE contactos (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  nombre           VARCHAR(100)  NOT NULL,
  telefono         VARCHAR(20)   NOT NULL,
  telefono2        VARCHAR(20)   NULL,
  email            VARCHAR(150)  NULL,
  direccion        VARCHAR(255)  NULL,
  fecha_nacimiento DATE          NULL,
  categoria_id     INT           NULL,
  favorito         TINYINT(1)    NOT NULL DEFAULT 0,
  imagen_url       VARCHAR(500)  NULL,
  notas            TEXT          NULL,
  creado_en        DATETIME      DEFAULT CURRENT_TIMESTAMP,
  editado_en       DATETIME      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE SET NULL
);

-- Contactos de prueba variados
INSERT INTO contactos (nombre, telefono, telefono2, email, direccion, fecha_nacimiento, categoria_id, favorito, notas) VALUES
  ('María García',   '612 345 678', NULL,          'maria@gmail.com',   'Calle Mayor 12, Sevilla',  '1990-03-15', 1, 1, 'Hermana mayor'),
  ('Carlos López',   '699 111 222', '954 222 333', 'carlos@trabajo.es', 'Av. Constitución 5',       '1985-07-22', 3, 0, 'Jefe de proyecto'),
  ('Ana Martínez',   '654 987 321', NULL,          'ana.m@gmail.com',   NULL,                       '1995-11-08', 2, 1, 'Amiga del máster'),
  ('Luis Fernández', '677 543 210', NULL,          NULL,                'Calle Sierpes 30, Sevilla', '1988-01-30', 4, 0, 'Fontanero de confianza');