const acorde = /^[A-G][#b♯♭]?(maj|min|dim|aug|sus|add|m|M|º|°|ø|\+|-|#|b|\d|\/[A-G][#b]?|\/|\([^)\s]*\))*$/;

document.querySelectorAll('script[type="text/plain"]').forEach((bloco, i) => {
  const titulo = bloco.dataset.titulo;
  const sec = document.createElement('section');
  sec.id = 'musica-' + (i + 1);
  const h = document.createElement('h2');
  h.textContent = titulo;
  const pre = document.createElement('pre');

  bloco.textContent.replace(/\p{Cf}/gu, '').trim().split('\n').forEach(linha => {
    const span = document.createElement('span');
    const resto = linha.replace(/\[.*?\]|\(\s*(\d+\s*x|x\s*\d+)\s*\)|^[^:]*:/gi, ' ').replace(/(^|\s)(\||-|–|%|\d+x|x\d+)(?=\s|$)/gi, ' ').trim();
    if (resto && resto.split(/\s+/).every(p => acorde.test(p))) span.className = 'acordes';
    span.textContent = linha + '\n';
    pre.append(span);
  });

  sec.append(h, pre);
  document.getElementById('musicas').append(sec);

  const li = document.createElement('li');
  const a = document.createElement('a');
  a.href = '#' + sec.id;
  a.textContent = titulo;
  li.append(a);
  document.getElementById('indice').append(li);
});

const topo = document.getElementById('topo');
addEventListener('scroll', () => topo.classList.toggle('visivel', scrollY > 200));
topo.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));