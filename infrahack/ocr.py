#!/usr/bin/env python3
"""OCR local con VLM (GPU) para PDFs escaneados del SEIA.

Uso:
  .venv-ocr/bin/python -m infrahack.ocr --modelo paddle  salida_dir  a.pdf b.pdf ...
  .venv-ocr/bin/python -m infrahack.ocr --modelo lighton salida_dir  a.pdf ...

Genera <salida_dir>/<nombre>.txt (páginas separadas por '\f') y muestra el tiempo por página.
"""
import argparse
import sys
import time
from pathlib import Path

import pypdfium2 as pdfium
import torch
from transformers import AutoModelForImageTextToText, AutoProcessor

MODELOS = {
    "paddle": ("PaddlePaddle/PaddleOCR-VL-1.6", "OCR:"),
    "lighton": ("lightonai/LightOnOCR-2-1B", None),
}
LADO_MAX = 1540  # px del lado mayor de la página renderizada


def paginas(pdf):
    doc = pdfium.PdfDocument(str(pdf))
    for i in range(len(doc)):
        pg = doc[i]
        w, h = pg.get_size()
        escala = LADO_MAX / max(w, h)
        yield pg.render(scale=escala).to_pil().convert("RGB")


class OCR:
    def __init__(self, clave):
        repo, self.prompt = MODELOS[clave]
        self.dev = "cuda" if torch.cuda.is_available() else "cpu"
        dtype = torch.bfloat16 if self.dev == "cuda" else torch.float32
        if clave == "lighton":
            from transformers import LightOnOcrForConditionalGeneration, LightOnOcrProcessor
            self.proc = LightOnOcrProcessor.from_pretrained(repo)
            self.model = LightOnOcrForConditionalGeneration.from_pretrained(repo, dtype=dtype).to(self.dev).eval()
        else:
            self.proc = AutoProcessor.from_pretrained(repo)
            self.model = AutoModelForImageTextToText.from_pretrained(
                repo, dtype=dtype, attn_implementation="sdpa").to(self.dev).eval()

    @torch.inference_mode()
    def __call__(self, img, max_new_tokens=4096):
        contenido = [{"type": "image", "image": img}]
        if self.prompt:
            contenido.append({"type": "text", "text": self.prompt})
        msgs = [{"role": "user", "content": contenido}]
        inp = self.proc.apply_chat_template(msgs, add_generation_prompt=True, tokenize=True,
                                            return_dict=True, return_tensors="pt").to(self.dev)
        if "pixel_values" in inp:
            inp["pixel_values"] = inp["pixel_values"].to(self.model.dtype)
        out = self.model.generate(**inp, max_new_tokens=max_new_tokens, do_sample=False)
        return self.proc.decode(out[0][inp["input_ids"].shape[1]:], skip_special_tokens=True).strip()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--modelo", choices=MODELOS, default="paddle")
    ap.add_argument("salida")
    ap.add_argument("pdfs", nargs="+")
    a = ap.parse_args()
    out = Path(a.salida)
    out.mkdir(parents=True, exist_ok=True)
    t0 = time.time()
    ocr = OCR(a.modelo)
    print(f"modelo {a.modelo} cargado en {time.time() - t0:.1f}s ({ocr.dev})", flush=True)
    total_pg, total_t = 0, 0.0
    for pdf in map(Path, a.pdfs):
        textos = []
        for n, img in enumerate(paginas(pdf), 1):
            t = time.time()
            textos.append(ocr(img))
            dt = time.time() - t
            total_pg += 1
            total_t += dt
            print(f"  {pdf.stem[:60]} p{n}: {len(textos[-1])} chars, {dt:.1f}s", flush=True)
        (out / (pdf.stem + ".txt")).write_text("\f".join(textos), encoding="utf8")
    if torch.cuda.is_available():
        print(f"VRAM máx: {torch.cuda.max_memory_allocated() / 2**30:.2f} GB")
    print(f"{total_pg} páginas en {total_t:.0f}s ({total_t / max(total_pg, 1):.1f}s/pág)")


if __name__ == "__main__":
    sys.exit(main())
