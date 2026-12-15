(() => {
  'use strict';

  const raiz = document.documentElement;
  raiz.classList.add('js');

  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)');
  const ponteiroFino = matchMedia('(hover: hover) and (pointer: fine)');
  const podeAnimar = () => !semMovimento.matches && ponteiroFino.matches;
  const $ = (seletor, base = document) => base.querySelector(seletor);
  const $$ = (seletor, base = document) => [...base.querySelectorAll(seletor)];

  function iniciarTopo() {
    const topo = $('[data-topo]');
    if (!topo) return;
    let agendado = false;
    const atualizar = () => {
      topo.classList.toggle('rolou', scrollY > 24);
      agendado = false;
    };
    addEventListener('scroll', () => {
      if (!agendado) {
        agendado = true;
        requestAnimationFrame(atualizar);
      }
    }, { passive: true });
    atualizar();
  }

  function iniciarMenu() {
    const botao = $('[data-menu-botao]');
    const menu = $('[data-menu]');
    if (!botao || !menu) return;
    const rotulo = $('.menu-rotulo', botao);
    const definir = aberto => {
      menu.classList.toggle('aberto', aberto);
      botao.setAttribute('aria-expanded', String(aberto));
      if (rotulo) rotulo.textContent = aberto ? 'Fechar' : 'Menu';
    };
    botao.addEventListener('click', () => definir(botao.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', evento => {
      if (evento.key === 'Escape' && menu.classList.contains('aberto')) {
        definir(false);
        botao.focus();
      }
    });
    document.addEventListener('click', evento => {
      if (menu.classList.contains('aberto') && !menu.contains(evento.target) && !botao.contains(evento.target)) definir(false);
    });
    matchMedia('(min-width: 861px)').addEventListener('change', evento => {
      if (evento.matches) definir(false);
    });
  }

  function iniciarRevelar() {
    const alvos = $$('[data-revelar]');
    if (!alvos.length) return;
    if (!('IntersectionObserver' in window) || semMovimento.matches) {
      alvos.forEach(alvo => alvo.classList.add('visivel'));
      return;
    }
    const grupos = new Map();
    alvos.forEach(alvo => {
      const pai = alvo.parentElement;
      const indice = grupos.get(pai) || 0;
      alvo.style.setProperty('--atraso', `${Math.min(indice, 5) * 0.08}s`);
      grupos.set(pai, indice + 1);
    });
    const observador = new IntersectionObserver(entradas => {
      entradas.forEach(entrada => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add('visivel');
          observador.unobserve(entrada.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    alvos.forEach(alvo => observador.observe(alvo));
  }

  function iniciarMagnetico() {
    $$('[data-magnetico]').forEach(botao => {
      botao.addEventListener('pointermove', evento => {
        if (!podeAnimar()) return;
        const caixa = botao.getBoundingClientRect();
        const x = evento.clientX - (caixa.left + caixa.width / 2);
        const y = evento.clientY - (caixa.top + caixa.height / 2);
        botao.style.setProperty('--tx', `${(x * 0.25).toFixed(1)}px`);
        botao.style.setProperty('--ty', `${(y * 0.35).toFixed(1)}px`);
      });
      botao.addEventListener('pointerleave', () => {
        botao.style.setProperty('--tx', '0px');
        botao.style.setProperty('--ty', '0px');
      });
    });
  }

  function iniciarHolofote() {
    $$('[data-holofote]').forEach(area => {
      area.addEventListener('pointermove', evento => {
        if (!podeAnimar()) return;
        const caixa = area.getBoundingClientRect();
        area.style.setProperty('--mx', `${evento.clientX - caixa.left}px`);
        area.style.setProperty('--my', `${evento.clientY - caixa.top}px`);
        area.classList.add('holofote-ligado');
      });
      area.addEventListener('pointerleave', () => area.classList.remove('holofote-ligado'));
    });
  }

  function iniciarInclinar() {
    const limite = 6;
    $$('[data-inclinar]').forEach(cartao => {
      cartao.addEventListener('pointermove', evento => {
        if (!podeAnimar()) return;
        const caixa = cartao.getBoundingClientRect();
        const px = (evento.clientX - caixa.left) / caixa.width - 0.5;
        const py = (evento.clientY - caixa.top) / caixa.height - 0.5;
        cartao.classList.add('inclinando');
        cartao.style.setProperty('--ry', `${(px * limite * 2).toFixed(2)}deg`);
        cartao.style.setProperty('--rx', `${(-py * limite * 2).toFixed(2)}deg`);
      });
      cartao.addEventListener('pointerleave', () => {
        cartao.classList.remove('inclinando');
        cartao.style.setProperty('--rx', '0deg');
        cartao.style.setProperty('--ry', '0deg');
      });
    });
  }

  function iniciarGaleria() {
    const trilho = $('[data-trilho]');
    if (!trilho) return;
    const barra = $('[data-progresso]');
    const setas = $$('[data-rolar]');
    const passo = () => {
      const item = trilho.firstElementChild;
      return item ? item.getBoundingClientRect().width + 20 : 320;
    };
    setas.forEach(seta => seta.addEventListener('click', () => {
      trilho.scrollBy({ left: Number(seta.dataset.rolar) * passo(), behavior: semMovimento.matches ? 'auto' : 'smooth' });
    }));
    const atualizar = () => {
      const maximo = trilho.scrollWidth - trilho.clientWidth;
      const proporcao = maximo > 0 ? trilho.scrollLeft / maximo : 0;
      const visivel = trilho.scrollWidth > 0 ? Math.max(0.15, trilho.clientWidth / trilho.scrollWidth) : 1;
      if (barra) {
        barra.style.width = `${visivel * 100}%`;
        barra.style.marginLeft = `${proporcao * (1 - visivel) * 100}%`;
      }
      setas.forEach(seta => {
        const direcao = Number(seta.dataset.rolar);
        seta.disabled = direcao < 0 ? trilho.scrollLeft <= 2 : trilho.scrollLeft >= maximo - 2;
      });
    };
    trilho.addEventListener('scroll', atualizar, { passive: true });
    addEventListener('resize', atualizar);
    atualizar();
  }

  function iniciarAnos() {
    const agora = new Date();
    $$('[data-ano]').forEach(elemento => { elemento.textContent = agora.getFullYear(); });
    const anoMatricula = agora.getMonth() >= 6 ? agora.getFullYear() + 1 : agora.getFullYear();
    $$('[data-ano-matricula]').forEach(elemento => { elemento.textContent = `Matrículas abertas para ${anoMatricula}`; });
  }

  function iniciarMapa() {
    const mapa = $('[data-mapa]');
    const botao = $('[data-mapa-botao]');
    if (!mapa || !botao) return;
    botao.addEventListener('click', () => {
      const quadro = document.createElement('iframe');
      quadro.src = mapa.dataset.mapa;
      quadro.title = 'Mapa da localização da escola';
      quadro.loading = 'lazy';
      quadro.referrerPolicy = 'no-referrer-when-downgrade';
      mapa.replaceChildren(quadro);
      mapa.classList.add('carregado');
    });
  }

  function iniciarCopiar() {
    const aviso = $('[data-copiar-aviso]');
    $$('[data-copiar]').forEach(botao => {
      const texto = botao.dataset.copiar;
      const avisar = deuCerto => {
        if (!aviso) return;
        aviso.classList.toggle('erro', !deuCerto);
        aviso.textContent = deuCerto ? 'Endereço copiado.' : `Não deu para copiar. O endereço é: ${texto}`;
      };
      const copiarSemApi = () => {
        const campo = document.createElement('textarea');
        campo.value = texto;
        campo.setAttribute('readonly', '');
        campo.style.position = 'fixed';
        campo.style.opacity = '0';
        document.body.append(campo);
        campo.select();
        let deuCerto = false;
        try { deuCerto = document.execCommand('copy'); } catch { deuCerto = false; }
        campo.remove();
        return deuCerto;
      };
      botao.addEventListener('click', async () => {
        if (navigator.clipboard && isSecureContext) {
          try {
            await navigator.clipboard.writeText(texto);
            avisar(true);
            return;
          } catch {}
        }
        avisar(copiarSemApi());
      });
    });
  }

  function iniciarFormulario() {
    const formulario = $('[data-formulario]');
    if (!formulario) return;
    const numero = document.body.dataset.whatsapp;
    const previa = $('[data-previa]');
    const grupoTurma = $('.campo-turmas', formulario);
    const valor = nome => {
      const campo = formulario.elements[nome];
      return campo ? String(campo.value || '').trim() : '';
    };
    const montar = () => {
      const partes = ['Olá! Vim pelo site da Escola Castelinho da Criança.'];
      partes.push(`Meu nome é ${valor('nome') || '[seu nome]'}.`);
      if (valor('crianca')) partes.push(`Sou responsável por ${valor('crianca')}.`);
      partes.push(`Tenho interesse na turma ${valor('turma') || '[escolha a turma]'}.`);
      let texto = partes.join(' ');
      if (valor('duvida')) texto += `\n\nMinha dúvida: ${valor('duvida')}`;
      return texto;
    };
    const mostrarErro = (campoId, erroId, comErro) => {
      const erro = document.getElementById(erroId);
      if (erro) erro.hidden = !comErro;
      if (campoId === 'turma') {
        if (grupoTurma) grupoTurma.classList.toggle('com-erro', comErro);
      } else {
        const campo = document.getElementById(campoId);
        if (campo) campo.setAttribute('aria-invalid', String(comErro));
      }
    };
    const atualizar = () => { if (previa) previa.textContent = montar(); };
    formulario.addEventListener('input', evento => {
      if (evento.target.name === 'nome' && valor('nome')) mostrarErro('f-nome', 'f-nome-erro', false);
      if (evento.target.name === 'turma') mostrarErro('turma', 'f-turma-erro', false);
      atualizar();
    });
    formulario.addEventListener('submit', evento => {
      evento.preventDefault();
      const semNome = !valor('nome');
      const semTurma = !valor('turma');
      mostrarErro('f-nome', 'f-nome-erro', semNome);
      mostrarErro('turma', 'f-turma-erro', semTurma);
      if (semNome) { formulario.elements.nome.focus(); return; }
      if (semTurma) { const primeira = $('input[name="turma"]', formulario); if (primeira) primeira.focus(); return; }
      if (!numero) return;
      open(`https://wa.me/${numero}?text=${encodeURIComponent(montar())}`, '_blank', 'noopener');
    });
    atualizar();
  }

  iniciarTopo();
  iniciarMenu();
  iniciarRevelar();
  iniciarMagnetico();
  iniciarHolofote();
  iniciarInclinar();
  iniciarGaleria();
  iniciarAnos();
  iniciarMapa();
  iniciarCopiar();
  iniciarFormulario();
})();
