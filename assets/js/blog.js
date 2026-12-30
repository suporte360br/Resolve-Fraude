// Blog: filtro por tema e busca por palavra-chave (tudo no navegador)
(() => {
  const area = document.querySelector('[data-blog-filtros]');
  if (!area) return;
  const cards = [...document.querySelectorAll('#artigos .post-card')];
  const busca = document.querySelector('#busca-blog');
  const botoes = [...area.querySelectorAll('[data-tema]')];
  const contador = area.querySelector('.blog-contador');
  const achados = document.querySelector('.blog-achados');
  const vazio = document.querySelector('.blog-vazio');
  const normalizar = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  let tema = 'todos';
  // frase longa ou com "?" é pergunta para o Radar: não filtra os cartões
  const ehPergunta = (s) => s.includes('?') || s.trim().split(/\s+/).length > 3;

  // texto pesquisável de cada card (título, resumo, temas e palavras extras)
  cards.forEach((c) => { c.dataset.indice = normalizar(`${c.textContent} ${c.dataset.temas || ''} ${c.dataset.busca || ''}`); });

  function aplicar() {
    const termos = ehPergunta(busca.value) ? [] : normalizar(busca.value.trim()).split(/\s+/).filter(Boolean);
    let n = 0;
    cards.forEach((c) => {
      const okTema = tema === 'todos' || (c.dataset.temas || '').split(' ').includes(tema);
      const okBusca = termos.every((t) => c.dataset.indice.includes(t));
      const mostra = okTema && okBusca;
      c.hidden = !mostra;
      if (mostra) n++;
    });
    contador.textContent = n === cards.length ? `${n} artigos` : `${n} de ${cards.length} artigos`;
    vazio.hidden = n !== 0;
    // aviso junto do campo, porque os cartões ficam mais abaixo
    achados.hidden = !termos.length;
    achados.firstElementChild.textContent = n === 1 ? 'Ver 1 artigo encontrado' : `Ver ${n} artigos encontrados`;
    if (!n) achados.hidden = true;
    // guarda o estado no endereço, para compartilhar o filtro
    const p = new URLSearchParams();
    if (tema !== 'todos') p.set('tema', tema);
    if (busca.value.trim() && !ehPergunta(busca.value)) p.set('q', busca.value.trim());
    history.replaceState(null, '', `${location.pathname}${p.toString() ? `?${p}` : ''}#artigos`);
  }

  botoes.forEach((b) => b.addEventListener('click', () => {
    tema = b.dataset.tema;
    botoes.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    aplicar();
  }));
  busca.addEventListener('input', aplicar);
  document.querySelector('[data-limpar]').addEventListener('click', () => {
    busca.value = '';
    tema = 'todos';
    botoes.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.tema === 'todos')));
    aplicar();
    busca.focus();
  });

  // estado inicial vindo do endereço (?tema=...&q=...)
  const p = new URLSearchParams(location.search);
  if (p.get('q')) busca.value = p.get('q');
  const t = p.get('tema');
  if (t && botoes.some((b) => b.dataset.tema === t)) tema = t;
  botoes.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.tema === tema)));
  if (p.toString()) aplicar(); else contador.textContent = `${cards.length} artigos`;
})();
