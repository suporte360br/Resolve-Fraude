// Menu mobile
const botaoMenu = document.querySelector('.menu-btn');
const menu = document.getElementById('menu');
if (botaoMenu && menu) {
  botaoMenu.addEventListener('click', () => {
    const aberto = menu.classList.toggle('aberto');
    botaoMenu.setAttribute('aria-expanded', aberto);
  });
  menu.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') menu.classList.remove('aberto');
  });
}

// Formulário de contato: monta um e-mail pronto (o site é estático, sem servidor)
const EMAIL_DESTINO = 'contato@resolvefraude.com.br';
const form = document.getElementById('form-contato');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const assunto = `Contato pelo site - ${d.get('nome')}`;
    const corpo = [
      `Nome: ${d.get('nome')}`,
      `Empresa: ${d.get('empresa')}`,
      `Telefone: ${d.get('telefone')}`,
      `E-mail: ${d.get('email')}`,
      '',
      d.get('mensagem'),
    ].join('\n');
    window.location.href = `mailto:${EMAIL_DESTINO}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
  });
}

const ano = document.getElementById('ano');
if (ano) ano.textContent = new Date().getFullYear();

// Vídeos do YouTube: só carregam o player (youtube-nocookie) quando a pessoa clica
document.querySelectorAll('[data-youtube]').forEach((el) => {
  el.addEventListener('click', (e) => {
    if (el.classList.contains('tocando')) return;
    e.preventDefault();
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${el.dataset.youtube}?autoplay=1&rel=0&playsinline=1`;
    f.title = el.dataset.titulo || 'Vídeo';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    el.replaceChildren(f);
    el.classList.add('tocando');
    el.removeAttribute('href');
  });
});

// Radar flutuante: chamada discreta para a autoavaliação (não é um chat)
(() => {
  const caminho = location.pathname;
  if (caminho.startsWith('/autoavaliacao') || caminho.startsWith('/radar') || document.querySelector('.cabecalho') === null) return;
  try { if (sessionStorage.getItem('radar-fechado')) return; } catch (_) { /* sem sessionStorage: mostra mesmo assim */ }
  const box = document.createElement('aside');
  box.className = 'radar-flutuante';
  box.setAttribute('aria-label', 'Recado do Radar, mascote da Resolve Fraude');
  box.innerHTML = '<div class="radar-flutuante-balao"><strong>Olá, eu sou o Radar!</strong><span class="radar-flutuante-pergunta">Você sabe se sua empresa está preparada para prevenir fraudes? </span><a href="/autoavaliacao/">Faça nossa autoavaliação gratuita</a>.<button type="button" class="radar-flutuante-fechar" aria-label="Fechar recado do Radar">&times;</button></div><img class="radar-flutuante-avatar" src="/assets/img/radar-avatar.webp" width="64" height="64" alt="">';
  box.querySelector('button').addEventListener('click', () => {
    box.remove();
    try { sessionStorage.setItem('radar-fechado', '1'); } catch (_) { /* ignora */ }
  });
  setTimeout(() => {
    document.body.appendChild(box);
    requestAnimationFrame(() => box.classList.add('visivel'));
  }, 6000);
})();
