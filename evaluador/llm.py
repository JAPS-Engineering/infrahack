"""Acceso al LLM con caché en disco: la misma consulta devuelve la misma respuesta (reproducible y barato).

Backends (variable ``LLM_BACKEND``):
- ``inkling`` (por defecto): endpoint compatible con OpenAI de ``extraer_api.llamar``; requiere
  OPENAI_BASE_URL / OPENAI_API_KEY en el entorno o en .env.
- ``claude``: ``claude -p`` en modo no interactivo (usa la sesión de Claude Code de la máquina).

El LLM nunca decide cumplimiento: solo propone reglas, extrae datos con cita y redacta.
"""
from __future__ import annotations

import hashlib
import json
import os
import subprocess
import sys
import tempfile
import threading
import time
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
CACHE = ROOT / "salida" / "cache_llm"
_lock = threading.Lock()
USO: dict[str, float] = {"llamadas": 0, "cache": 0, "tokens_entrada": 0, "tokens_salida": 0, "segundos": 0.0}


def backend() -> str:
    return os.environ.get("LLM_BACKEND", "inkling")


def _clave(prompt: str, max_tokens: int) -> str:
    modelo = os.environ.get("INKLING_MODEL", "") if backend() == "inkling" else os.environ.get("CLAUDE_MODEL", "")
    semilla = os.environ.get("LLM_SEMILLA", "")  # otra semilla = otra corrida (para medir reproducibilidad)
    base = f"{backend()}|{modelo}|{max_tokens}|{prompt}"
    return hashlib.sha256((base if not semilla else f"{semilla}|{base}").encode()).hexdigest()


def _inkling(prompt: str, max_tokens: int) -> tuple[str, dict[str, int]]:
    from infrahack.extraer_api import cargar_env, llamar

    cargar_env()
    if not os.environ.get("OPENAI_API_KEY"):
        raise RuntimeError("Falta OPENAI_API_KEY (inkling). Defínela en .env o usa LLM_BACKEND=claude.")
    res = llamar([{"role": "user", "content": prompt}], max_tokens)
    if res is None:
        raise RuntimeError("inkling no respondió")
    d, _ = res
    u = d.get("usage") or {}
    return d["choices"][0]["message"].get("content") or "", {
        "entrada": int(u.get("prompt_tokens", 0)), "salida": int(u.get("completion_tokens", 0))}


def _claude(prompt: str, max_tokens: int) -> tuple[str, dict[str, int]]:
    cmd = ["claude", "-p", "--output-format", "json", "--model", os.environ.get("CLAUDE_MODEL", "sonnet"),
           "--tools", "", "--no-session-persistence", "--strict-mcp-config", "--disable-slash-commands"]
    # cwd neutro: la sesión hija no debe asociarse al repo (ni a sus hooks de registro).
    neutro = Path(tempfile.gettempdir()) / "infrahack-llm"
    neutro.mkdir(exist_ok=True)
    r = subprocess.run(cmd, input=prompt, capture_output=True, text=True, timeout=1800, check=False, cwd=neutro)
    if r.returncode != 0:
        raise RuntimeError(f"claude -p falló ({r.returncode}): {r.stderr[-500:]}")
    d = json.loads(r.stdout)
    if d.get("is_error"):
        raise RuntimeError(f"claude -p devolvió error: {str(d.get('result'))[:300]}")
    u = d.get("usage") or {}
    return str(d.get("result", "")), {"entrada": int(u.get("input_tokens", 0)) + int(
        u.get("cache_read_input_tokens", 0)), "salida": int(u.get("output_tokens", 0))}


def texto(prompt: str, max_tokens: int = 30_000) -> str:
    """Respuesta de texto del LLM, desde la caché si ya se pidió exactamente lo mismo."""
    clave = _clave(prompt, max_tokens)
    p = CACHE / clave[:2] / f"{clave}.json"
    if p.exists():
        with _lock:
            USO["cache"] += 1
        return json.loads(p.read_text(encoding="utf8"))["respuesta"]
    t = time.time()
    resp, uso = (_claude if backend() == "claude" else _inkling)(prompt, max_tokens)
    with _lock:
        USO["llamadas"] += 1
        USO["tokens_entrada"] += uso["entrada"]
        USO["tokens_salida"] += uso["salida"]
        USO["segundos"] += time.time() - t
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps({"backend": backend(), "respuesta": resp, "uso": uso}, ensure_ascii=False),
                 encoding="utf8")
    return resp


def extraer_json(t: str) -> Any:
    """Primer objeto JSON del texto (tolera ``` y texto alrededor)."""
    i, j = t.find("{"), t.rfind("}")
    if i < 0 or j < i:
        raise json.JSONDecodeError("sin JSON", t, 0)
    return json.loads(t[i: j + 1])


def pedir_json(prompt: str, max_tokens: int = 30_000, intentos: int = 3) -> Any:
    """Pide JSON; si viene inválido, reintenta con una marca distinta (para no repetir la caché)."""
    for k in range(intentos):
        p = prompt if k == 0 else f"{prompt}\n\n(Intento {k + 1}: responde SOLO JSON válido.)"
        try:
            return extraer_json(texto(p, max_tokens))
        except json.JSONDecodeError:
            print(f"  JSON inválido, reintento {k + 1}", file=sys.stderr, flush=True)
    return {}
