CREATE DATABASE IF NOT EXISTS ludigest
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ludigest;

CREATE TABLE IF NOT EXISTS usuarios (
  usuario VARCHAR(100) PRIMARY KEY,
  contrasena VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS alumnos (
  matricula VARCHAR(50) PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  grado VARCHAR(20) NOT NULL,
  grupo VARCHAR(20) NOT NULL,
  eliminado TINYINT(1) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS juegos (
  codigo VARCHAR(50) PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  categoria VARCHAR(100) NOT NULL,
  rango_edad VARCHAR(50) NOT NULL,
  stock INT NOT NULL,
  estado VARCHAR(50) NOT NULL,
  cantidad_prestada INT NOT NULL DEFAULT 0,
  eliminado TINYINT(1) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS prestamos (
  folio VARCHAR(50) PRIMARY KEY,
  alumno_matricula VARCHAR(50) NOT NULL,
  juego_codigo VARCHAR(50) NOT NULL,
  fecha_prestamo DATE NOT NULL,
  fecha_limite DATE NOT NULL,
  duracion_dias INT NOT NULL,
  estado VARCHAR(30) NOT NULL,
  hora_actividad VARCHAR(50) NOT NULL,
  creado_en DATETIME NOT NULL,
  devuelto_en DATE NULL,
  eliminado TINYINT(1) NOT NULL DEFAULT 0,
  CONSTRAINT fk_prestamos_alumnos
    FOREIGN KEY (alumno_matricula) REFERENCES alumnos(matricula)
    ON DELETE CASCADE,
  CONSTRAINT fk_prestamos_juegos
    FOREIGN KEY (juego_codigo) REFERENCES juegos(codigo)
    ON DELETE CASCADE
);

INSERT INTO usuarios (usuario, contrasena)
SELECT '13DPR2475A', 'MELCHOR2475'
WHERE NOT EXISTS (
  SELECT 1 FROM usuarios WHERE usuario = '13DPR2475A'
);
