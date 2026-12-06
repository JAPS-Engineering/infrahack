#!/usr/bin/env python3
"""Ejecuta los revisores (y opcionalmente el consolidador) de una prueba con agentes de Codex (`codex exec`).

  python3 -m infrahack.revisores_codex <carpeta_prueba> --grupos grupos.json [--paralelo 3] [--consolidar] [--juez]

grupos.json: {"G1_nombre": {"archivos": ["eia/a.txt", ...], "foco": "texto", "brief": "brief_revisor.md"}, ...}
Mientras corren los revisores, <carpeta>/real se mueve fuera (prueba/_ocultos/) para que no se pueda leer.
Registra tokens y tiempo por agente en <carpeta>/codex_uso.json.
"""
import argparse
import json
import re
import shutil
import subprocess
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def correr(carpeta, nombre, prompt, log):
    t0 = time.time()
    r = subprocess.run(["codex", "exec", "--skip-git-repo-check", "-s", "workspace-write", "-C", str(carpeta), prompt],
                       capture_output=True, text=True, timeout=5400)
    salida = r.stdout + r.stderr
    log.write_text(salida, encoding="utf8")
    m = re.findall(r"tokens used\s*\n\s*([\d,\.]+)", salida)
    tokens = int(m[-1].replace(",", "").replace(".", "")) if m else None
    return {"agente": nombre, "segundos": round(time.time() - t0), "tokens": tokens, "rc": r.returncode,
            "ultima_linea": salida.strip().splitlines()[-1][:200] if salida.strip() else ""}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("carpeta")
    ap.add_argument("--grupos", required=True)
    ap.add_argument("--paralelo", type=int, default=3)
    ap.add_argument("--consolidar", action="store_true")
    ap.add_argument("--juez", action="store_true", help="al final, juez con Codex (con real/ ya restaurado)")
    ap.add_argument("--solo", nargs="*", help="correr solo estos grupos")
    a = ap.parse_args()
    carpeta = Path(a.carpeta).resolve()
    grupos = json.loads(Path(a.grupos).read_text(encoding="utf8"))
    if a.solo:
        grupos = {k: v for k, v in grupos.items() if k in a.solo}
    logs = carpeta / "logs_codex"
    logs.mkdir(exist_ok=True)
    oculto = ROOT / "prueba" / "_ocultos" / carpeta.name
    if (carpeta / "real").exists():
        oculto.parent.mkdir(parents=True, exist_ok=True)
        shutil.move(str(carpeta / "real"), str(oculto))
    uso = []
    try:
        def tarea(item):
            nombre, g = item
            archivos = "\n".join(f"- {carpeta / f}" for f in g["archivos"])
            prompt = (f"Lee y sigue al pie de la letra {carpeta / g.get('brief', 'brief_revisor.md')} "
                      f"(primero lee completo el perfil que indica).\n\nGRUPO: {nombre}\n"
                      f"Archivos asignados (léelos completos, por tramos si son largos):\n{archivos}\n\n"
                      f"Foco: {g.get('foco', '')}\n\nSalida: {carpeta / 'sim' / (nombre + '.jsonl')}\n"
                      "No modifiques ningún otro archivo.")
            return correr(carpeta, nombre, prompt, logs / f"{nombre}.log")
        with ThreadPoolExecutor(a.paralelo) as ex:
            for r in ex.map(tarea, grupos.items()):
                uso.append(r)
                print(json.dumps(r, ensure_ascii=False), flush=True)
        if a.consolidar:
            subprocess.run(["python3", "-m", "infrahack.verificar_obs", str(carpeta)], check=False)
            r = correr(carpeta, "consolidador",
                       f"Lee y sigue al pie de la letra {carpeta / 'brief_consolidador.md'}. No modifiques otros archivos "
                       "que los de salida que indica.", logs / "consolidador.log")
            uso.append(r)
            print(json.dumps(r, ensure_ascii=False), flush=True)
    finally:
        # no devolver real/ mientras quede algún agente de Codex revisando esta carpeta
        while subprocess.run(["pgrep", "-f", f"codex exec.*-C {carpeta}"], capture_output=True).returncode == 0:
            time.sleep(30)
        if oculto.exists() and not (carpeta / "real").exists():
            shutil.move(str(oculto), str(carpeta / "real"))
        previo = json.loads((carpeta / "codex_uso.json").read_text()) if (carpeta / "codex_uso.json").exists() else []
        (carpeta / "codex_uso.json").write_text(json.dumps(previo + uso, ensure_ascii=False, indent=1), encoding="utf8")
    if a.juez:
        r = correr(carpeta, "juez", f"Lee y sigue al pie de la letra {carpeta / 'brief_juez.md'}. Escribe solo los archivos "
                   "de salida que indica (evaluacion.md y evaluacion.json).", logs / "juez.log")
        uso.append(r)
        print(json.dumps(r, ensure_ascii=False), flush=True)
        previo = json.loads((carpeta / "codex_uso.json").read_text())
        (carpeta / "codex_uso.json").write_text(json.dumps(previo + [r], ensure_ascii=False, indent=1), encoding="utf8")
    tot = sum(u["tokens"] or 0 for u in uso)
    print(f"TOTAL tokens Codex: {tot:,} en {len(uso)} agentes")


if __name__ == "__main__":
    main()
