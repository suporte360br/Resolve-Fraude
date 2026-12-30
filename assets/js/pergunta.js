// Pergunte ao Radar: envia a pergunta ao serviço de IA e mostra a resposta com os artigos usados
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
    painel.scrollIntoView({ block: 'nearest' });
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
  document.querySelectorAll('.blog-exemplos button').forEach((b) => b.addEventListener('click', () => {
    campo.value = b.textContent;
    campo.dispatchEvent(new Event('input'));
    perguntar();
  }));
})();
