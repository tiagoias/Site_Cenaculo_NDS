const cores = ['#ff3d7f', '#ff9f1c', '#2ec4b6', '#ffd166', '#9b5de5'];
for (let i = 0; i < 5; i++) {
  const p = document.createElement('span');
  p.className = 'petala';
  p.style.left = Math.random() * 100 + 'vw';
  p.style.animationDuration = 20 + Math.random() * 8 + 's';
  p.style.animationDelay = -Math.random() * 18 + 's';
  document.body.append(p);
}

const botaoFesta = document.createElement('button');
botaoFesta.id = 'botao-festa';
botaoFesta.textContent = '🍂';
document.body.append(botaoFesta);

let ligado = localStorage.getItem('festa') !== 'off';

function aplicar() {
  document.body.classList.toggle('sem-festa', !ligado);
  botaoFesta.setAttribute('aria-pressed', ligado);
  botaoFesta.title = botaoFesta.ariaLabel =
    ligado ? 'Desativar decorações' : 'Ativar decorações';
}

botaoFesta.addEventListener('click', () => {
  ligado = !ligado;
  localStorage.setItem('festa', ligado ? 'on' : 'off');
  aplicar();
});

aplicar();

function alinharBotao() {
  const r = document.querySelector('h1').getBoundingClientRect();
  botaoFesta.style.top = r.top + window.scrollY + r.height / 2 + 'px';
}
alinharBotao();
window.addEventListener('resize', alinharBotao);
document.fonts.ready.then(alinharBotao);