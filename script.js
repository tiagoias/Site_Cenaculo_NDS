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

const dia = document.getElementById('dia');
if (dia) {
  const mostrar = () => document.querySelectorAll('.horario')
    .forEach(t => t.hidden = t.id !== dia.value);
  dia.addEventListener('change', mostrar);
  mostrar();
}

//PROXIMO
if (document.getElementById('proximo')) (async () => {
  const html = await (await fetch('horario.html', {cache: 'no-cache'})).text();
  const doc = new DOMParser().parseFromString(html, 'text/html');

  const eventos = [...doc.querySelectorAll('.horario')].flatMap(tabela =>
    [...tabela.querySelectorAll('tr')].filter(tr => tr.querySelector('td')).map(tr => {
      const [hora, nome] = [...tr.cells].map(td => td.textContent.trim());
      return {nome, hora, quando: new Date(`${tabela.dataset.data}T${hora.padStart(5, '0')}`)};
    })
  ).sort((a, b) => a.quando - b.quando);

  const escrever = (id, texto) => document.getElementById(id).textContent = texto;

  function atualizar() {
    const agora = new Date();
    const prox = eventos.find(e => e.quando > agora);
    document.getElementById('proximo').hidden = !prox;
    if (!prox) return;

    const min = Math.ceil((prox.quando - agora) / 60000);
    const d = Math.floor(min / 1440), h = Math.floor(min % 1440 / 60), m = min % 60;

    escrever('prox-nome', prox.nome);
    escrever('prox-hora', `${prox.quando.toLocaleDateString('pt-PT', {weekday: 'long'})}, ${prox.hora}`);
    escrever('prox-falta', `Faltam ${d ? d + 'd ' : ''}${h ? h + 'h ' : ''}${m}min`);
  }

  atualizar();
  setInterval(atualizar, 1000);
})();