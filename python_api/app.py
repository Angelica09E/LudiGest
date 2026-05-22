import os
from datetime import datetime

from flask import Flask, jsonify, request
from config import get_connection


app = Flask(__name__)

SEED_USER = {
    "usuario": "13DPR2475A",
    "contrasena": "MELCHOR2475",
}


SCHEMA_STATEMENTS = [
    """
    CREATE TABLE IF NOT EXISTS usuarios (
      usuario VARCHAR(100) PRIMARY KEY,
      contrasena VARCHAR(255) NOT NULL
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS alumnos (
            matricula VARCHAR(50) PRIMARY KEY,
            nombre VARCHAR(150) NOT NULL,
            grado VARCHAR(20) NOT NULL,
            grupo VARCHAR(20) NOT NULL,
            eliminado TINYINT(1) NOT NULL DEFAULT 0
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS juegos (
            codigo VARCHAR(50) PRIMARY KEY,
            nombre VARCHAR(150) NOT NULL,
            categoria VARCHAR(100) NOT NULL,
            rango_edad VARCHAR(50) NOT NULL,
            stock INT NOT NULL,
            estado VARCHAR(50) NOT NULL,
            cantidad_prestada INT NOT NULL DEFAULT 0,
            eliminado TINYINT(1) NOT NULL DEFAULT 0
    )
    """,
    """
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
    )
    """,
]


def execute_script(statements):
    conn = get_connection()
    cursor = conn.cursor()

    for statement in statements:
        cursor.execute(statement)

    conn.commit()
    conn.close()


def table_has_column(cursor, table_name, column_name):
    cursor.execute(
        """
        SELECT COUNT(*)
        FROM information_schema.columns
        WHERE table_schema = DATABASE()
          AND table_name = ?
          AND column_name = ?
        """,
        (table_name, column_name),
    )
    return cursor.fetchone()[0] > 0


def migrate_legacy_schema_if_needed():
    conn = get_connection()
    cursor = conn.cursor()
    uses_legacy_ids = any(
        table_has_column(cursor, table_name, "id")
        for table_name in ["alumnos", "juegos", "prestamos"]
    )

    if not uses_legacy_ids:
        conn.close()
        return

    cursor.execute("SET FOREIGN_KEY_CHECKS = 0")
    cursor.execute("DROP TABLE IF EXISTS prestamos_nuevo")
    cursor.execute("DROP TABLE IF EXISTS juegos_nuevo")
    cursor.execute("DROP TABLE IF EXISTS alumnos_nuevo")

    cursor.execute(
        """
        CREATE TABLE alumnos_nuevo (
          matricula VARCHAR(50) PRIMARY KEY,
          nombre VARCHAR(150) NOT NULL,
          grado VARCHAR(20) NOT NULL,
          grupo VARCHAR(20) NOT NULL
        )
        """
    )
    cursor.execute(
        """
        CREATE TABLE juegos_nuevo (
          codigo VARCHAR(50) PRIMARY KEY,
          nombre VARCHAR(150) NOT NULL,
          categoria VARCHAR(100) NOT NULL,
          rango_edad VARCHAR(50) NOT NULL,
          stock INT NOT NULL,
          estado VARCHAR(50) NOT NULL,
          cantidad_prestada INT NOT NULL DEFAULT 0
        )
        """
    )
    cursor.execute(
        """
        CREATE TABLE prestamos_nuevo (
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
          CONSTRAINT fk_prestamos_alumnos_nuevo
            FOREIGN KEY (alumno_matricula) REFERENCES alumnos_nuevo(matricula)
            ON DELETE CASCADE,
          CONSTRAINT fk_prestamos_juegos_nuevo
            FOREIGN KEY (juego_codigo) REFERENCES juegos_nuevo(codigo)
            ON DELETE CASCADE
        )
        """
    )

    cursor.execute(
        """
        INSERT IGNORE INTO alumnos_nuevo (matricula, nombre, grado, grupo)
        SELECT matricula, nombre, grado, grupo
        FROM alumnos
        WHERE matricula IS NOT NULL
        """
    )
    cursor.execute(
        """
        INSERT IGNORE INTO juegos_nuevo (
          codigo, nombre, categoria, rango_edad, stock, estado, cantidad_prestada
        )
        SELECT codigo, nombre, categoria, rango_edad, stock, estado, cantidad_prestada
        FROM juegos
        WHERE codigo IS NOT NULL
        """
    )

    if table_has_column(cursor, "prestamos", "alumno_id"):
        cursor.execute(
            """
            INSERT IGNORE INTO prestamos_nuevo (
              folio, alumno_matricula, juego_codigo, fecha_prestamo, fecha_limite,
              duracion_dias, estado, hora_actividad, creado_en, devuelto_en
            )
            SELECT p.folio, a.matricula, j.codigo, p.fecha_prestamo, p.fecha_limite,
                   p.duracion_dias, p.estado, p.hora_actividad, p.creado_en, p.devuelto_en
            FROM prestamos p
            INNER JOIN alumnos a ON p.alumno_id = a.id
            INNER JOIN juegos j ON p.juego_id = j.id
            WHERE p.folio IS NOT NULL
            """
        )

    cursor.execute("DROP TABLE IF EXISTS prestamos")
    cursor.execute("DROP TABLE IF EXISTS juegos")
    cursor.execute("DROP TABLE IF EXISTS alumnos")
    cursor.execute("RENAME TABLE alumnos_nuevo TO alumnos")
    cursor.execute("RENAME TABLE juegos_nuevo TO juegos")
    cursor.execute("RENAME TABLE prestamos_nuevo TO prestamos")
    cursor.execute("SET FOREIGN_KEY_CHECKS = 1")
    conn.commit()
    conn.close()


def migrate_add_deleted_column_if_needed():
    conn = get_connection()
    cursor = conn.cursor()

    if not table_has_column(cursor, "alumnos", "eliminado"):
        cursor.execute(
            "ALTER TABLE alumnos ADD COLUMN eliminado TINYINT(1) NOT NULL DEFAULT 0"
        )

    if not table_has_column(cursor, "prestamos", "eliminado"):
        cursor.execute(
            "ALTER TABLE prestamos ADD COLUMN eliminado TINYINT(1) NOT NULL DEFAULT 0"
        )

    if not table_has_column(cursor, "juegos", "eliminado"):
        cursor.execute(
            "ALTER TABLE juegos ADD COLUMN eliminado TINYINT(1) NOT NULL DEFAULT 0"
        )

    conn.commit()

    conn.close()


def init_database():
    execute_script(SCHEMA_STATEMENTS)
    migrate_legacy_schema_if_needed()
    migrate_add_deleted_column_if_needed()

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM usuarios")
    total = cursor.fetchone()[0]

    if total == 0:
        cursor.execute(
            "INSERT INTO usuarios (usuario, contrasena) VALUES (?, ?)",
            (SEED_USER["usuario"], SEED_USER["contrasena"]),
        )
        conn.commit()

    conn.close()


@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Methods"] = "GET,POST,PUT,DELETE,OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    return response


@app.route("/api/<path:_path>", methods=["OPTIONS"])
@app.route("/api", methods=["OPTIONS"])
def options(_path=None):
    return ("", 204)


def json_error(message, status_code=500):
    return jsonify({"message": message}), status_code


def map_student(row):
    return {
        "id": row[0],
        "enrollment": row[0],
        "name": row[1],
        "grade": row[2],
        "group": row[3],
        "gradeLabel": f"{row[2]} grado {row[3]}",
    }


def map_game(row):
    condition = "Dañado" if row[5] == "Danado" else row[5]

    return {
        "id": row[0],
        "code": row[0],
        "name": row[1],
        "category": row[2],
        "ageRange": row[3],
        "stock": row[4],
        "condition": condition,
        "borrowedCount": row[6],
        "deleted": bool(row[7]) if len(row) > 7 else False,
    }


def _date_to_text(value):
    return value.isoformat() if value else None


def map_loan(row):
    return {
        "id": row[0],
        "folio": row[0],
        "studentId": row[1],
        "gameId": row[2],
        "loanDate": _date_to_text(row[3]),
        "dueDate": _date_to_text(row[4]),
        "durationDays": row[5],
        "status": row[6],
        "activityTime": row[7],
        "createdAt": row[8].isoformat() if row[8] else None,
        "returnedAt": _date_to_text(row[9]),
        "deleted": bool(row[10]) if len(row) > 10 else False,
    }


def get_next_key(table_name, column_name, prefix, width):
    allowed_columns = {
        "juegos": "codigo",
        "prestamos": "folio",
    }

    if allowed_columns.get(table_name) != column_name:
        raise ValueError("Tabla o columna no permitida")

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(f"SELECT {column_name} FROM {table_name} WHERE {column_name} LIKE ?", (f"{prefix}%",))
    rows = cursor.fetchall()
    conn.close()

    max_value = 0
    for row in rows:
        try:
            value = int(str(row[0]).replace(prefix, ""))
            max_value = max(max_value, value)
        except ValueError:
            pass

    return f"{prefix}{str(max_value + 1).zfill(width)}"


def calculate_days(start_date, end_date):
    start = datetime.fromisoformat(start_date)
    end = datetime.fromisoformat(end_date)
    return max(1, round((end - start).total_seconds() / 86400))


def fetch_one(query, params, mapper):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(query, params)
    row = cursor.fetchone()
    conn.close()
    return mapper(row) if row else None


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"ok": True, "database": os.getenv("DB_SERVER", "localhost"), "name": "ludigest"})


@app.route("/api/bootstrap", methods=["GET"])
def bootstrap():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT matricula, nombre, grado, grupo
        FROM alumnos
        WHERE eliminado = 0
        ORDER BY nombre
        """
    )
    students = [map_student(row) for row in cursor.fetchall()]

    cursor.execute(
        """
        SELECT codigo, nombre, categoria, rango_edad, stock, estado, cantidad_prestada, eliminado
        FROM juegos
        ORDER BY nombre
        """
    )
    games = [map_game(row) for row in cursor.fetchall()]

    cursor.execute(
        """
        SELECT folio, alumno_matricula, juego_codigo, fecha_prestamo, fecha_limite,
               duracion_dias, estado, hora_actividad, creado_en, devuelto_en, eliminado
        FROM prestamos
        WHERE eliminado = 0
        ORDER BY creado_en DESC
        """
    )
    loans = [map_loan(row) for row in cursor.fetchall()]

    conn.close()
    return jsonify({"students": students, "games": games, "loans": loans})


@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT usuario FROM usuarios WHERE usuario = ? AND contrasena = ?",
        (data.get("username"), data.get("password")),
    )
    row = cursor.fetchone()
    conn.close()

    if not row:
        return json_error("Usuario o contrasena incorrectos", 401)

    return jsonify({"username": row[0]})


@app.route("/api/students", methods=["GET"])
def get_students():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT matricula, nombre, grado, grupo
        FROM alumnos
        WHERE eliminado = 0
        ORDER BY nombre
        """
    )
    students = [map_student(row) for row in cursor.fetchall()]
    conn.close()
    return jsonify(students)


@app.route("/api/students/<student_id>", methods=["GET"])
def get_student(student_id):
    student = fetch_one(
        "SELECT matricula, nombre, grado, grupo FROM alumnos WHERE matricula = ? AND eliminado = 0",
        (student_id,),
        map_student,
    )

    if not student:
        return json_error("Alumno no encontrado", 404)

    return jsonify(student)


@app.route("/api/students", methods=["POST"])
def create_student():
    data = request.get_json() or {}
    enrollment = data.get("enrollment")

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO alumnos (matricula, nombre, grado, grupo) VALUES (?, ?, ?, ?)",
        (enrollment, data.get("name"), data.get("grade"), data.get("group")),
    )
    conn.commit()
    conn.close()

    student = fetch_one(
        "SELECT matricula, nombre, grado, grupo FROM alumnos WHERE matricula = ? AND eliminado = 0",
        (enrollment,),
        map_student,
    )
    return jsonify(student), 201


@app.route("/api/students/<student_id>", methods=["PUT"])
def update_student(student_id):
    data = request.get_json() or {}
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "UPDATE alumnos SET nombre = ?, grado = ?, grupo = ? WHERE matricula = ?",
        (data.get("name"), data.get("grade"), data.get("group"), student_id),
    )
    conn.commit()
    conn.close()

    student = fetch_one(
        "SELECT matricula, nombre, grado, grupo FROM alumnos WHERE matricula = ? AND eliminado = 0",
        (student_id,),
        map_student,
    )
    return jsonify(student)


@app.route("/api/students/<student_id>", methods=["DELETE"])
def delete_student(student_id):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT COUNT(*)
        FROM prestamos
        WHERE alumno_matricula = ?
          AND eliminado = 0
          AND estado <> 'DEVUELTO'
        """,
        (student_id,),
    )
    active_loans = cursor.fetchone()[0]

    if active_loans > 0:
        conn.close()
        return json_error(
            "No se puede eliminar el alumno porque tiene prestamos activos o no devueltos",
            400,
        )

    cursor.execute("DELETE FROM alumnos WHERE matricula = ?", (student_id,))
    conn.commit()
    conn.close()
    return ({"message": "Eliminado correctamente"})


@app.route("/api/games", methods=["GET"])
def get_games():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT codigo, nombre, categoria, rango_edad, stock, estado, cantidad_prestada, eliminado
        FROM juegos
        WHERE eliminado = 0
        ORDER BY nombre
        """
    )
    games = [map_game(row) for row in cursor.fetchall()]
    conn.close()
    return jsonify(games)


@app.route("/api/games/<game_id>", methods=["GET"])
def get_game(game_id):
    game = fetch_one(
        """
        SELECT codigo, nombre, categoria, rango_edad, stock, estado, cantidad_prestada, eliminado
        FROM juegos WHERE codigo = ? AND eliminado = 0
        """,
        (game_id,),
        map_game,
    )

    if not game:
        return json_error("Juego no encontrado", 404)

    return jsonify(game)


@app.route("/api/games/next-code", methods=["GET"])
def get_next_game_code():
    return jsonify({"code": get_next_key("juegos", "codigo", "J-", 3)})


@app.route("/api/games", methods=["POST"])
def create_game():
    data = request.get_json() or {}
    game_code = data.get("code") or get_next_key("juegos", "codigo", "J-", 3)
    condition = data.get("condition")
    if condition == "Danado":
        condition = "Dañado"

    if condition not in ["Bueno", "Dañado"]:
        return json_error("El estado fisico del juego solo puede ser Bueno o Dañado", 400)

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        INSERT INTO juegos (codigo, nombre, categoria, rango_edad, stock, estado, cantidad_prestada)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (
            game_code,
            data.get("name"),
            data.get("category"),
            data.get("ageRange"),
            int(data.get("stock") or 0),
            condition,
            0,
        ),
    )
    conn.commit()
    conn.close()

    game = fetch_one(
        """
        SELECT codigo, nombre, categoria, rango_edad, stock, estado, cantidad_prestada, eliminado
        FROM juegos WHERE codigo = ?
        """,
        (game_code,),
        map_game,
    )
    return jsonify(game), 201


@app.route("/api/games/<game_id>", methods=["PUT"])
def update_game(game_id):
    data = request.get_json() or {}
    condition = data.get("condition")
    if condition == "Danado":
        condition = "Dañado"

    if condition not in ["Bueno", "Dañado"]:
        return json_error("El estado fisico del juego solo puede ser Bueno o Dañado", 400)

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        UPDATE juegos
        SET nombre = ?, categoria = ?, rango_edad = ?, stock = ?, estado = ?
        WHERE codigo = ?
        """,
        (
            data.get("name"),
            data.get("category"),
            data.get("ageRange"),
            int(data.get("stock") or 0),
            condition,
            game_id,
        ),
    )
    conn.commit()
    conn.close()

    game = fetch_one(
        """
        SELECT codigo, nombre, categoria, rango_edad, stock, estado, cantidad_prestada, eliminado
        FROM juegos WHERE codigo = ? AND eliminado = 0
        """,
        (game_id,),
        map_game,
    )
    return jsonify(game)


@app.route("/api/games/<game_id>", methods=["DELETE"])
def delete_game(game_id):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT COUNT(*)
        FROM prestamos
        WHERE juego_codigo = ?
          AND eliminado = 0
          AND estado <> 'DEVUELTO'
        """,
        (game_id,),
    )
    active_loans = cursor.fetchone()[0]

    if active_loans > 0:
        conn.close()
        return json_error(
            "No se puede eliminar el juego porque esta prestado o no ha sido devuelto",
            400,
        )

    cursor.execute("DELETE FROM juegos WHERE codigo = ?", (game_id,))
    conn.commit()
    conn.close()
    return ({"message": "Eliminado correctamente"})


@app.route("/api/loans", methods=["GET"])
def get_loans():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT folio, alumno_matricula, juego_codigo, fecha_prestamo, fecha_limite,
               duracion_dias, estado, hora_actividad, creado_en, devuelto_en, eliminado
        FROM prestamos
        WHERE eliminado = 0
        ORDER BY creado_en DESC
        """
    )
    loans = [map_loan(row) for row in cursor.fetchall()]
    conn.close()
    return jsonify(loans)


@app.route("/api/loans/<loan_id>", methods=["GET"])
def get_loan(loan_id):
    loan = fetch_one(
        """
        SELECT folio, alumno_matricula, juego_codigo, fecha_prestamo, fecha_limite,
               duracion_dias, estado, hora_actividad, creado_en, devuelto_en, eliminado
        FROM prestamos WHERE folio = ? AND eliminado = 0
        """,
        (loan_id,),
        map_loan,
    )

    if not loan:
        return json_error("Prestamo no encontrado", 404)

    return jsonify(loan)


@app.route("/api/loans/next-folio", methods=["GET"])
def get_next_loan_folio():
    return jsonify({"folio": get_next_key("prestamos", "folio", "P-", 4)})


@app.route("/api/loans", methods=["POST"])
def create_loan():
    data = request.get_json() or {}
    folio = data.get("folio") or get_next_key("prestamos", "folio", "P-", 4)
    now = datetime.now()

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT stock, cantidad_prestada, estado FROM juegos WHERE codigo = ? AND eliminado = 0",
        (data.get("gameId"),),
    )
    game_row = cursor.fetchone()
    if not game_row:
        conn.close()
        return json_error("Juego no encontrado", 404)

    stock, cantidad_prestada, estado = game_row
    if estado in ["Danado", "Dañado"]:
        conn.close()
        return json_error("No se puede prestar un juego danado", 400)

    available = stock - cantidad_prestada
    if available <= 0:
        conn.close()
        return json_error('No hay unidades disponibles para este juego', 400)
    cursor.execute(
        """
        INSERT INTO prestamos (
          folio, alumno_matricula, juego_codigo, fecha_prestamo, fecha_limite,
          duracion_dias, estado, hora_actividad, creado_en, devuelto_en
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            folio,
            data.get("studentId"),
            data.get("gameId"),
            data.get("loanDate"),
            data.get("dueDate"),
            calculate_days(data.get("loanDate"), data.get("dueDate")),
            "ACTIVO",
            "Ahora",
            now,
            None,
        ),
    )
    cursor.execute(
        "UPDATE juegos SET cantidad_prestada = cantidad_prestada + 1 WHERE codigo = ?",
        (data.get("gameId"),),
    )
    conn.commit()
    conn.close()

    loan = fetch_one(
        """
        SELECT folio, alumno_matricula, juego_codigo, fecha_prestamo, fecha_limite,
               duracion_dias, estado, hora_actividad, creado_en, devuelto_en, eliminado
        FROM prestamos WHERE folio = ?
        """,
        (folio,),
        map_loan,
    )
    return jsonify(loan), 201


@app.route("/api/loans/<loan_id>/return", methods=["PUT"])
def return_loan(loan_id):
    now = datetime.now()
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT juego_codigo, estado FROM prestamos WHERE folio = ? AND eliminado = 0", (loan_id,))
    loan_row = cursor.fetchone()

    if not loan_row:
        conn.close()
        return json_error("Prestamo no encontrado", 404)

    game_id, current_status = loan_row
    if current_status == "DEVUELTO":
        conn.close()
        return json_error("El prestamo ya fue devuelto", 400)

    cursor.execute(
        """
        UPDATE prestamos
        SET estado = ?, devuelto_en = ?, hora_actividad = ?, creado_en = ?
        WHERE folio = ?
        """,
        ("DEVUELTO", now.date(), "Ahora", now, loan_id),
    )
    cursor.execute(
        """
        UPDATE juegos
        SET cantidad_prestada = GREATEST(cantidad_prestada - 1, 0)
        WHERE codigo = ?
        """,
        (game_id,),
    )
    conn.commit()
    conn.close()

    loan = fetch_one(
        """
        SELECT folio, alumno_matricula, juego_codigo, fecha_prestamo, fecha_limite,
               duracion_dias, estado, hora_actividad, creado_en, devuelto_en, eliminado
        FROM prestamos WHERE folio = ?
        """,
        (loan_id,),
        map_loan,
    )
    return jsonify(loan)


@app.route("/api/loans/<loan_id>", methods=["DELETE"])
def delete_loan(loan_id):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT estado FROM prestamos WHERE folio = ? AND eliminado = 0",
        (loan_id,),
    )
    row = cursor.fetchone()

    if not row:
        conn.close()
        return json_error("Prestamo no encontrado", 404)

    if row[0] != "DEVUELTO":
        conn.close()
        return json_error("No se puede eliminar un prestamo que no ha sido devuelto", 400)

    cursor.execute("DELETE FROM prestamos WHERE folio = ?", (loan_id,))
    conn.commit()
    conn.close()
    return ({"message": "Eliminado correctamente"})


@app.errorhandler(Exception)
def handle_error(error):
    return json_error(str(error), 500)


if __name__ == "__main__":
    init_database()
    app.run(
        host=os.getenv("FLASK_HOST", "0.0.0.0"),
        port=int(os.getenv("FLASK_PORT", "5000")),
        debug=os.getenv("FLASK_DEBUG", "false").lower() == "true",
    )
