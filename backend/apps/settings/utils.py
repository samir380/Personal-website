import json
from pathlib import Path
from django.conf import settings


def _settings_file_path() -> Path:
    path = Path(settings.SETTINGS_JSON_FILE)
    path.parent.mkdir(parents=True, exist_ok=True)
    if not path.exists():
        path.write_text(json.dumps({}, indent=2), encoding='utf-8')
    return path


def read_settings() -> dict:
    path = _settings_file_path()
    try:
        return json.loads(path.read_text(encoding='utf-8')) or {}
    except json.JSONDecodeError:
        return {}


def write_settings(data: dict) -> None:
    path = _settings_file_path()
    path.write_text(json.dumps(data, indent=2), encoding='utf-8')


def get_setting(key: str, default=None):
    data = read_settings()
    return data.get(key, default)


def set_setting(key: str, value) -> None:
    data = read_settings()
    data[key] = value
    write_settings(data)


def list_settings() -> dict:
    return read_settings()
