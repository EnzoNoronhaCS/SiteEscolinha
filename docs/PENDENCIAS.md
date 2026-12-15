# Pendências

## Confirmar com a escola

- **Textos das turmas:** as descrições do que a criança faz em cada fase (Maternal I e II, Jardim I e II, reforço) foram escritas a partir das atividades que a escola já divulga. Vale a coordenação ler e ajustar.
- **Segurança:** o site fala em controle de acesso, câmeras, piso antiderrapante e equipe treinada. Confirmar que tudo isso está em funcionamento.
- **BNCC:** confirmar que a proposta pedagógica segue a BNCC, como o site diz.
- **Data de fundação:** o site usa "desde 2011" e `foundingDate` 2011-01-25. Confirmar a data.
- **Depoimentos:** as três avaliações são do Google, com o nome que o autor usa lá. Antes de publicar, confirmar que a escola quer exibir os nomes.
- **Foto da sala de informática:** tem um boneco de Papai Noel e "data" a foto. Trocar quando houver foto nova.
- **Ficha do Google Maps:** o alfinete da escola no Google aponta para o lado oposto da quadra. Pedir a correção em "Sugerir uma edição".

## Antes de publicar

1. Trocar `dominio` em `fonte/dados.json` pelo domínio real.
2. Tirar a linha `<meta name="robots" content="noindex, nofollow">` de `fonte/base.html`.
3. Trocar o `site/robots.txt` por `Allow: /` e a linha do `Sitemap:`.
4. Rodar `python3 ferramentas/montar-site.py`.
5. Escrever uma página de privacidade (o mapa do Google só carrega com clique, mas o site ainda usa links de WhatsApp e redes sociais).
6. Subir só o conteúdo de `site/`.
