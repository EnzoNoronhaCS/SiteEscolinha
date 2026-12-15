import argparse
import unicodedata
from pathlib import Path

from PIL import Image, ImageOps

RAIZ = Path(__file__).resolve().parent.parent
ORIGEM = RAIZ / 'fotos-originais'
DESTINO = RAIZ / 'site' / 'imagens'
EXTENSOES = {'.jpg', '.jpeg', '.png', '.webp', '.heic'}


def nome_limpo(nome):
    sem_acento = unicodedata.normalize('NFKD', nome).encode('ascii', 'ignore').decode()
    partes = ''.join(c if c.isalnum() else '-' for c in sem_acento.lower()).split('-')
    return '-'.join(p for p in partes if p)


def main():
    parser = argparse.ArgumentParser(description='Converte fotos de fotos-originais/ para webp em site/imagens/, sem EXIF nem GPS.')
    parser.add_argument('--largura', type=int, default=1280)
    parser.add_argument('--sobrescrever', action='store_true')
    args = parser.parse_args()
    if not ORIGEM.is_dir():
        raise SystemExit(f'Pasta não encontrada: {ORIGEM}')
    for foto in sorted(ORIGEM.iterdir()):
        if foto.suffix.lower() not in EXTENSOES:
            continue
        saida = DESTINO / f'{nome_limpo(foto.stem)}.webp'
        if saida.exists() and not args.sobrescrever:
            print(f'pulei (já existe): {saida.name}')
            continue
        with Image.open(foto) as imagem:
            imagem = ImageOps.exif_transpose(imagem).convert('RGB')
            if imagem.width > args.largura:
                altura = round(imagem.height * args.largura / imagem.width)
                imagem = imagem.resize((args.largura, altura), Image.LANCZOS)
            imagem.save(saida, 'WEBP', quality=80, method=6)
        print(f'{foto.name} -> site/imagens/{saida.name} ({imagem.width}x{imagem.height}, {saida.stat().st_size // 1024} KB)')


if __name__ == '__main__':
    main()
