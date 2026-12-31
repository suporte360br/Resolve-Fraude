// Pergunte ao Radar: envia a pergunta ao serviço de IA e mostra a resposta com os artigos usados
const CHAVE_PERGUNTA = 'radar-pergunta';

// Página inicial: leva a pergunta para o blog pelo navegador (sessionStorage), sem expor o texto no endereço
(() => {
  const form = document.querySelector('[data-leva-pergunta]');
  if (!form) return;
  const campo = form.querySelector('input');
  const levar = (texto) => {
    try { sessionStorage.setItem(CHAVE_PERGUNTA, texto); } catch (_) { /* sem sessionStorage: abre o blog sem a pergunta */ }
    location.href = form.action;
  };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const texto = campo.value.trim();
    if (texto.length < 5) { campo.focus(); return; }
    levar(texto);
  });
  form.parentElement.querySelectorAll('.blog-exemplos button').forEach((b) => b.addEventListener('click', () => levar(b.textContent)));
})();

(() => {
  const form = document.querySelector('[data-pergunta]');
  if (!form) return;
  const API = form.dataset.pergunta; // endereço do serviço
  const campo = form.querySelector('input');
  const botao = form.querySelector('button');
  const painel = document.querySelector('.radar-resposta');
  const titulos = new Map([...document.querySelectorAll('#artigos .post-card')].map((c) => [c.getAttribute('href').split('/').pop().replace('.html', ''), c.querySelector('h3').textContent]));
  const criar = (tag, texto, classe) => {
    const e = document.createElement(tag);
    if (texto) e.textContent = texto;
    if (classe) e.className = classe;
    return e;
  };

  function mostrar(titulo, paragrafos, artigos = [], nota = '') {
    const img = criar('img');
    Object.assign(img, { src: '../assets/img/radar-avatar.webp', alt: '', width: 64, height: 64 });
    const corpo = criar('div');
    corpo.append(criar('h2', titulo), ...paragrafos.map((p) => criar('p', p)));
    const lista = artigos.filter((a) => titulos.has(a));
    if (lista.length) {
      const ul = criar('ul');
      lista.forEach((a) => {
        const li = criar('li');
        const link = criar('a', titulos.get(a));
        link.href = `${a}.html`;
        li.append(link);
        ul.append(li);
      });
      corpo.append(criar('h3', 'Leia nos artigos'), ul);
    }
    if (nota) corpo.append(criar('p', nota, 'radar-nota'));
    painel.replaceChildren(img, corpo);
    painel.hidden = false;
    // resposta alta (celular): começa a leitura pelo início
    painel.scrollIntoView({ block: painel.offsetHeight > innerHeight * 0.6 ? 'start' : 'nearest' });
  }

  async function perguntar() {
    const pergunta = campo.value.trim();
    if (pergunta.length < 5) { campo.focus(); return; }
    botao.disabled = true;
    mostrar('Consultando os artigos...', ['Isso leva alguns segundos.']);
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pergunta }), signal: AbortSignal.timeout(30000) });
      const d = await r.json().catch(() => ({}));
      if (r.status === 429) mostrar('Limite de perguntas atingido', ['Você pode voltar amanhã ou buscar os artigos por palavra-chave logo abaixo.']);
      else if (!r.ok || typeof d.resposta !== 'string') throw new Error('falha');
      else mostrar(d.respondida ? 'O Radar responde' : 'Não encontrei isso nos artigos', d.resposta.split(/\n+/).filter(Boolean), Array.isArray(d.artigos) ? d.artigos : [], 'Resposta gerada por IA a partir dos nossos artigos. Pode conter erros e não substitui orientação profissional.');
    } catch {
      mostrar('Não consegui responder agora', ['Tente de novo em instantes ou busque os artigos por palavra-chave logo abaixo.']);
    } finally {
      botao.disabled = false;
    }
  }

  form.addEventListener('submit', (e) => { e.preventDefault(); perguntar(); });
  const fazer = (texto) => {
    campo.value = texto;
    campo.dispatchEvent(new Event('input'));
    perguntar();
  };
  document.querySelectorAll('.blog-exemplos button').forEach((b) => b.addEventListener('click', () => fazer(b.textContent)));

  // pergunta feita na página inicial (usada uma vez só)
  try {
    const trazida = sessionStorage.getItem(CHAVE_PERGUNTA);
    sessionStorage.removeItem(CHAVE_PERGUNTA);
    if (trazida) fazer(trazida.slice(0, 300));
  } catch (_) { /* sem sessionStorage */ }
})();
