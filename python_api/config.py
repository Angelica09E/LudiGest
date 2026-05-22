import os

import pyodbc


DB_DRIVER = os.getenv("DB_DRIVER", "MariaDB ODBC 3.2 Driver")
DB_SERVER = os.getenv("DB_SERVER", "db-server")
DB_PORT = os.getenv("DB_PORT", "3306")
DB_NAME = os.getenv("DB_NAME", "ludigest")
DB_USER = os.getenv("DB_USER", "root")
DB_PASSWORD = os.getenv("DB_PASSWORD", "rootpassword")


def _connection_string(database=None):
    parts = [
        f"DRIVER={{{DB_DRIVER}}}",
        f"SERVER={DB_SERVER}",
        f"PORT={DB_PORT}",
        f"USER={DB_USER}",
        f"PASSWORD={DB_PASSWORD}",
        "OPTION=3",
        "CHARSET=UTF8MB4",
    ]

    if database:
        parts.insert(3, f"DATABASE={database}")

    return ";".join(parts) + ";"


def create_database_if_needed():
    conn = pyodbc.connect(_connection_string(), autocommit=True)
    cursor = conn.cursor()
    cursor.execute(f"CREATE DATABASE IF NOT EXISTS {DB_NAME} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
    conn.close()


def get_connection():
    create_database_if_needed()
    return pyodbc.connect(_connection_string(DB_NAME))
