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

//HORARIO E A SEGUIR
const FONTE = 'horario.csv';
const dia = document.getElementById('dia');
const caixa = document.getElementById('proximo');

if (dia || caixa) (async () => {
  const texto = await (await fetch(FONTE, {cache: 'no-cache'})).text();
  const linhas = texto.trim().split(/\r?\n/);
  const sep = linhas[0].includes(';') ? ';' : ',';
  const corte = new RegExp(`${sep}(?=(?:[^"]*"[^"]*")*[^"]*$)`);

  const eventos = linhas.slice(1).map(linha => {
    const [data = '', hora = '', nome = ''] = linha.split(corte)
      .map(c => c.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
    const [d, m, a] = data.split('/');
    const [h, min = '00'] = hora.split(':');
    return {nome, hora: `${h.padStart(2, '0')}:${min}`, quando: new Date(a, m - 1, d, h, min)};
  }).filter(e => e.nome && !isNaN(e.quando)).sort((a, b) => a.quando - b.quando);

  if (dia) {
    const dias = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
    const mostrar = () => {
      const tabela = document.createElement('table');
      tabela.className = 'horario';
      const linha = (a, b, tipo) => {
        const tr = tabela.insertRow();
        [a, b].forEach(v => tr.appendChild(document.createElement(tipo)).textContent = v);
      };
      linha('Hora', 'Atividade', 'th');
      eventos.filter(e => dias[e.quando.getDay()] === dia.value)
        .forEach(e => linha(e.hora, e.nome, 'td'));
      document.getElementById('tabelas').replaceChildren(tabela);
    };
    dia.addEventListener('change', mostrar);
    mostrar();
  }

  if (caixa) {
    const escrever = (id, t) => document.getElementById(id).textContent = t;
    const atualizar = () => {
      const agora = new Date();
      const prox = eventos.find(e => e.quando > agora);
      caixa.hidden = !prox;
      if (!prox) return;
      const min = Math.ceil((prox.quando - agora) / 60000);
      const d = Math.floor(min / 1440), h = Math.floor(min % 1440 / 60), m = min % 60;
      escrever('prox-nome', prox.nome);
      escrever('prox-hora', `${prox.quando.toLocaleDateString('pt-PT', {weekday: 'long'})}, ${prox.hora}`);
      escrever('prox-falta', `Faltam ${d ? d + 'd ' : ''}${h ? h + 'h ' : ''}${m}min`);
    };
    atualizar();
    setInterval(atualizar, 1000);
  }
})();
