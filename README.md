# Castelinho da Criança · site novo

Site institucional da Escola Castelinho da Criança, no Paranoá (Brasília-DF), feito do zero em HTML, CSS e JavaScript puros.

**Versão de testes, não publicada.** Usa o domínio fictício `castelinho.test`, tem `noindex` em todas as páginas e o `robots.txt` bloqueia buscadores.

## Estrutura

```
fonte/         onde se edita: dados da escola, partes comuns e o miolo de cada página
site/          o site pronto (é o que vai para a hospedagem)
ferramentas/   montar-site.py (gera site/*.html) e converter-fotos.py
docs/          fotos em uso e pendências com a escola
```

## Rodar localmente

```sh
python3 ferramentas/montar-site.py
cd site
python3 -m http.server
```

Abra http://localhost:8000. Também funciona abrindo `site/index.html` direto no navegador.

## Editar

- Telefone, endereço, bairros e perguntas frequentes: `fonte/dados.json`.
- Texto de uma página: `fonte/paginas/<pagina>.html`.
- Cabeçalho e rodapé: `fonte/base.html` (vale para as 5 páginas).
- Depois de qualquer mudança em `fonte/`, rode `python3 ferramentas/montar-site.py`.
- Visual e interações: `site/estilo.css` e `site/script.js`.

## Fotos novas

Coloque as fotos da câmera em `fotos-originais/` e rode `python3 ferramentas/converter-fotos.py`. Elas saem em `site/imagens/` como webp, sem EXIF nem GPS. A pasta `fotos-originais/` nunca vai para o GitHub.

## Licença

Código de Enzo Noronha Costa Sousa. Fotos, logo e dados pertencem à Escola Castelinho da Criança. Veja `LICENSE`.
