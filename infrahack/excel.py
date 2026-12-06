#!/usr/bin/env python3
"""Junta los CSV de salida/<id>/ en un Excel (una hoja por tabla).
Uso: uv run --with openpyxl python3 -m infrahack.excel 2159410455"""
import csv
import sys
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Font
from openpyxl.utils import get_column_letter

ORDEN = ["organismos_resumen", "actor_x_componente", "actor_x_proyecto", "organismo_x_ronda",
         "organismo_x_gravedad", "organismo_x_sector", "organismo_x_componente", "organismo_x_capitulo",
         "organismo_x_tipo_solicitud", "organismo_normas", "componente_x_capitulo", "pac_x_componente",
         "pac_sector_x_componente", "pac_organizacion_x_componente", "observaciones"]


def main(id_exp):
    d = Path(__file__).resolve().parents[1] / "salida" / id_exp
    wb = Workbook()
    wb.remove(wb.active)
    for nombre in ORDEN:
        p = d / f"{nombre}.csv"
        if not p.exists():
            continue
        ws = wb.create_sheet(nombre[:31])
        for i, fila in enumerate(csv.reader(open(p, encoding="utf8"))):
            ws.append([int(v) if v.isdigit() and i > 0 else v for v in fila])
        for c in ws[1]:
            c.font = Font(bold=True)
        ws.freeze_panes = "B2"
        for col in range(1, ws.max_column + 1):
            ancho = max(len(str(ws.cell(r, col).value or "")) for r in range(1, min(ws.max_row, 200) + 1))
            ws.column_dimensions[get_column_letter(col)].width = min(max(ancho + 2, 6), 60)
    out = d / f"icsara_{id_exp}.xlsx"
    wb.save(out)
    print(out)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "2159410455")
