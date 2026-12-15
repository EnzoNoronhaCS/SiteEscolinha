import html
import json
import re
from pathlib import Path
from urllib.parse import quote

RAIZ = Path(__file__).resolve().parent.parent
FONTE = RAIZ / 'fonte'
SITE = RAIZ / 'site'

MENU = [
    ('index.html', 'Início'),
    ('creche.html', 'Creche'),
    ('pre-escola.html', 'Pré-escola'),
    ('reforco-escolar.html', 'Reforço'),
    ('contato.html', 'Contato'),
]


def ler_pagina(caminho):
    texto = caminho.read_text(encoding='utf-8')
    cabeca, corpo = texto.split('\n---\n', 1)
    meta = {}
    for linha in cabeca.splitlines():
        chave, _, valor = linha.partition(':')
        meta[chave.strip()] = valor.strip()
    return meta, corpo.strip()


def link_whatsapp(dados, mensagem):
    return f"https://wa.me/{dados['whatsapp']}?text={quote(mensagem)}"


def montar_nav(arquivo):
    itens = []
    for destino, rotulo in MENU:
        atual = ' aria-current="page"' if destino == arquivo else ''
        itens.append(f'<li><a href="{destino}"{atual}>{rotulo}</a></li>')
    return '\n'.join(itens)


def montar_faq(dados):
    blocos = []
    for item in dados['faq']:
        blocos.append(
            '<details class="faq-item">'
            f'<summary>{html.escape(item["p"])}</summary>'
            f'<p>{html.escape(item["r"])}</p>'
            '</details>'
        )
    return '\n'.join(blocos)


def montar_bairros(dados):
    return ''.join(f'<li>{html.escape(b)}</li>' for b in dados['bairros'])


def jsonld_escola(dados):
    url = dados['dominio'] + '/'
    escola = {
        '@context': 'https://schema.org',
        '@type': ['Preschool', 'LocalBusiness'],
        '@id': url + '#escola',
        'name': dados['nome'],
        'legalName': dados['razao_social'],
        'foundingDate': dados['fundacao'],
        'url': url,
        'logo': url + 'imagens/logo.webp',
        'image': url + 'imagens/fachada.webp',
        'telephone': '+55-61-99971-0675',
        'email': dados['email'],
        'address': {
            '@type': 'PostalAddress',
            'streetAddress': dados['endereco'],
            'addressLocality': dados['bairro'],
            'addressRegion': dados['uf'],
            'postalCode': dados['cep'],
            'addressCountry': 'BR',
        },
        'geo': {'@type': 'GeoCoordinates', 'latitude': float(dados['lat']), 'longitude': float(dados['lng'])},
        'areaServed': [{'@type': 'Place', 'name': b} for b in dados['bairros']],
        'openingHoursSpecification': [{
            '@type': 'OpeningHoursSpecification',
            'dayOfWeek': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            'opens': '07:00',
            'closes': '18:00',
        }],
        'sameAs': [dados['instagram'], dados['facebook']],
    }
    return escola


def jsonld_faq(dados):
    return {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        'mainEntity': [
            {'@type': 'Question', 'name': i['p'], 'acceptedAnswer': {'@type': 'Answer', 'text': i['r']}}
            for i in dados['faq']
        ],
    }


def script_json(objeto):
    texto = json.dumps(objeto, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    return f'<script type="application/ld+json">{texto}</script>'


def preencher(texto, dados, extras):
    texto = re.sub(r'\{\{wa:(.+?)\}\}', lambda m: html.escape(link_whatsapp(dados, m.group(1))), texto)

    def trocar(m):
        chave = m.group(1)
        if chave in extras:
            return extras[chave]
        if chave in dados and isinstance(dados[chave], str):
            return html.escape(dados[chave])
        raise KeyError(f'marcador desconhecido: {{{{{chave}}}}}')

    return re.sub(r'\{\{([a-z_]+)\}\}', trocar, texto)


def main():
    dados = json.loads((FONTE / 'dados.json').read_text(encoding='utf-8'))
    base = (FONTE / 'base.html').read_text(encoding='utf-8')
    chamada = (FONTE / 'chamada.html').read_text(encoding='utf-8').strip()
    urls = []
    for origem in sorted((FONTE / 'paginas').glob('*.html')):
        meta, corpo = ler_pagina(origem)
        arquivo = origem.name
        jsonld = [jsonld_escola(dados)]
        if meta.get('faq') == 'sim':
            jsonld.append(jsonld_faq(dados))
        comuns = {'faq': montar_faq(dados), 'bairros': montar_bairros(dados), 'chamada': chamada}
        conteudo = preencher(preencher(corpo, dados, comuns), dados, comuns)
        pagina = preencher(base, dados, {
            'titulo': html.escape(meta['titulo']),
            'descricao': html.escape(meta['descricao']),
            'caminho': meta.get('caminho', ''),
            'nav': montar_nav(arquivo),
            'jsonld': '\n'.join(script_json(j) for j in jsonld),
            'conteudo': conteudo,
        })
        if '{{' in pagina:
            raise ValueError(f'{arquivo}: sobrou marcador sem preencher')
        (SITE / arquivo).write_text(pagina, encoding='utf-8')
        urls.append(dados['dominio'] + '/' + meta.get('caminho', ''))
        print(f'site/{arquivo}')
    sitemap = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    sitemap += [f'<url><loc>{u}</loc></url>' for u in sorted(urls, key=len)]
    sitemap.append('</urlset>')
    (SITE / 'sitemap.xml').write_text('\n'.join(sitemap) + '\n', encoding='utf-8')
    print('site/sitemap.xml')


if __name__ == '__main__':
    main()
