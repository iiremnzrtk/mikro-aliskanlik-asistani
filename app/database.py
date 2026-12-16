"""MySQL bağlantı yönetimi için güvenli, parametreli PyMySQL yardımcısı."""

from contextlib import contextmanager
import os
from typing import Generator

from dotenv import load_dotenv
import pymysql
from pymysql.connections import Connection
from pymysql.cursors import DictCursor

load_dotenv()


def _get_db_config() -> dict:
    """Ortam değişkenlerinden veritabanı bağlantı ayarlarını okur."""
    return {
        "host": os.getenv("DB_HOST", "127.0.0.1"),
        "port": int(os.getenv("DB_PORT", "3306")),
        "user": os.getenv("DB_USER", "root"),
        "password": os.getenv("DB_PASSWORD", ""),
        "database": os.getenv("DB_NAME", "mikro_aliskanlik_db"),
        "charset": "utf8mb4",
        "cursorclass": DictCursor,
        "autocommit": False,
    }


@contextmanager
def get_db() -> Generator[Connection, None, None]:
    """Her istekte güvenli bir PyMySQL bağlantısı açar, işlem bitince kapatır."""
    conn = pymysql.connect(**_get_db_config())
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
