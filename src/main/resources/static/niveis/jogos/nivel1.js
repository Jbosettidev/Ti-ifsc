
//As perguntas são em todo uma lista. A lista possui outras listas dentro, e a estrutura se resume em [Pergunta, Resposta-Correta, [Lista de Respostas incorretas], Explicação]
const Q = [
    ["Quem usa ferramentas prontas ou instruções achadas na internet para atacar, com pouca experiência?", "Script kiddie", ["White hat", "Hacktivista", "Black hat"], "Script kiddies são amadores que usam ferramentas existentes. Mesmo assim, os ataques podem ser devastadores."],
    ["Quem invade sistemas com autorização prévia para achar falhas e reportar ao dono?", "White hat", ["Black hat", "Gray hat", "Script kiddie"], "White hats testam sistemas com permissão e relatam tudo ao proprietário para melhorar a segurança."],
    ["Quem explora qualquer vulnerabilidade para ganho pessoal, financeiro ou político ilegal?", "Black hat", ["White hat", "Gray hat", "Hacktivista"], "Black hats tiram vantagem de falhas em benefício próprio e de forma ilegal."],
    ["Quem procura falhas e só reporta se isso servir aos seus objetivos?", "Gray hat", ["White hat", "Black hat", "Script kiddie"], "Gray hats ficam no meio-termo: alguns chegam a publicar a falha na internet para outros explorarem."],
    ["Quem ataca para fazer declarações políticas e chamar atenção para uma causa?", "Hacktivista", ["Gray hat", "Script kiddie", "Crime organizado"], "Hacktivistas usam ataques como forma de protesto político."],
    ["Quem é altamente treinado e age em nome do governo para espionar ou sabotar?", "Patrocinado pelo Estado", ["Hacktivista", "Script kiddie", "White hat"], "Invasores patrocinados pelo Estado são bem pagos e focam objetivos que beneficiam o seu governo, como derrubar uma rede elétrica."],
    ["Quem é sofisticado, organizado e vende o crime digital como serviço a outros criminosos?", "Crime organizado", ["Script kiddie", "White hat", "Gray hat"], "Hackers organizados incluem criminosos virtuais, hacktivistas, terroristas e invasores patrocinados pelo Estado."],
    ["Um curioso baixa um programa pronto e dispara contra um site só para mostrar que consegue. Qual é o perfil?", "Script kiddie", ["Patrocinado pelo Estado", "White hat", "Crime organizado"], "Usar ferramentas prontas, sem criar nada, é a marca dos script kiddies. O termo surgiu nos anos 90."],
    ["Alguém acha uma falha, não avisa a empresa e divulga na internet. Qual é o perfil?", "Gray hat", ["White hat", "Hacktivista", "Patrocinado pelo Estado"], "White hats reportam ao dono. Divulgar a falha sem avisar expõe o sistema a outros invasores, típico de gray hat."],
    ["Um grupo apaga a energia de uma cidade a mando de um governo. Quem é?", "Patrocinado pelo Estado", ["Script kiddie", "Gray hat", "Black hat comum"], "Sem energia, hospitais, transporte e comunicações param. Esse é o impacto de ataques patrocinados pelo Estado."]
];

//Aqui tem as constante com as medidas do jogo. W/H são o tamanho total do jogo em pixels, CW/CH é a largura/altura dos alienzinho ali, 
// G é tipo um padding entre cada card, FW é a largura da formação toda (4 cards + 3 espaços), Z é um zigue zague meio q vertical, diferença de altura entre
//alguns cards, SY é a altura da nave (H - 30)
const W = 480, H = 560, CW = 104, CH = 76, G = 4, FW = CW * 4 + G * 3, Z = 34, SY = H - 30;

const cv = document.getElementById('cv'), c = cv.getContext('2d');
//pega o elemento cv pelo id la no html e o "pincel" dele (o c). tudo que faz passa aqui pelo c

//DAQUI PRA BAIXO TEM UMAS LINHAS DE CODIGO PRA CONTROLE MOBILE

/* CONTROLES MOBILE */

const controls = document.createElement('div');

controls.id = 'mobileControls';

Object.assign(controls.style, {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px',
    width: '100%',
    maxWidth: '480px',
    margin: '12px auto',
    padding: '0 8px',
    boxSizing: 'border-box',
    touchAction: 'none',
    userSelect: 'none'
});

function createControl(label, color = '#263858') {
    const btn = document.createElement('button');

    btn.textContent = label;

    Object.assign(btn.style, {
        flex: '1',
        height: '64px',
        border: '2px solid #8fa3d6',
        borderRadius: '12px',
        background: color,
        color: '#ffffff',
        fontSize: label === 'FIRE' ? '18px' : '30px',
        fontWeight: 'bold',
        touchAction: 'none',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        WebkitTapHighlightColor: 'transparent'
    });

    return btn;
}

const leftBtn = createControl('⬅');
const rightBtn = createControl('➡');
const fireBtn = createControl('FIRE', '#124e59');

controls.append(leftBtn, rightBtn, fireBtn);

cv.insertAdjacentElement('afterend', controls);

// Impede que os toques nos botões provoquem gestos do navegador.
controls.addEventListener('contextmenu', e => e.preventDefault());

function holdDirection(button, direction) {
    button.addEventListener('pointerdown', e => {
        e.preventDefault();

        button.setPointerCapture(e.pointerId);

        if (st && st.run) {
            st.keys[direction] = true;
        }
    });

    function release() {
        if (st) st.keys[direction] = false;
    }

    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);
}

holdDirection(leftBtn, 'ArrowLeft');
holdDirection(rightBtn, 'ArrowRight');

fireBtn.addEventListener('pointerdown', e => {
    e.preventDefault();

    if (st && st.run) fire();
});
//-----------------------------------------------

const $ = id => document.getElementById(id);
//so um atalho pra digitar menos ali com o ov
const ov = $('ov'), box = $('box');

//é o desenho do alien. aqui a gente desenhou usando coiso binário, 1 desenha e 0 deixa vazio. dps le e desenha os bixin num formato 3x3 (peguei pronto)
const SPR = ["00100000100", "00010001000", "00111111100", "01101110110", "11111111111", "10111111101", "10100000101", "00011011000"];

//um array pra ter 50 estrela no fundo, so pelo cenário mesmo 
const stars = Array.from({ length: 50 }, () => [Math.random() * W, Math.random() * H, Math.random() * 1.6 + .4]);

//define o status do jogo, null = nao começou ainda
let st = null;

//embaralha uma lista aí
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]] } return a };

//pega um texto e transforma em um numero de 0 a 359. esse numero vira uma cor. isso vai definir a cor de cada alienzinho la, sem ter q definir manualmente
const hue = t => [...t].reduce((h, ch) => h + ch.charCodeAt(0) * 7, 0) % 360;

//aqui é oq vai mostrar, conteudo, botao e oq acontece quando clica 
function show(html, label, fn) {
    box.innerHTML = html + '<button id="go">' + label + '</button>'; //monta o conteudo + o botao 
    ov.classList.remove('hide'); //tira a classe que escondia a camada
    const b = $('go'); b.onclick = () => { ov.classList.add('hide'); fn() }; b.focus(); //depois que clica coloca denovo o classe que escondia as coisa aí
}

function hud() { //aqui vai definir oq tem na tela
    $('shields').innerHTML = ['C', 'I', 'D'].map((l, i) => `<span class="sh ${i < st.hp ? '' : 'off'}" title="${['Confidencialidade', 'Integridade', 'Disponibilidade'][i]}">${l}</span>`).join('');
    //os escudo/vida do usuário, cada um é uma letra pra representar um dos pilares
    $('score').textContent = 'Pontos: ' + st.score; //so os pontos msm
}

//tela inicial
function intro() {
    st = null; $('q').textContent = 'Segurança digital: fase final'; //define o status de que o jogo ainda nao ta rodando e um textinho de titulo
    //aqui é o texto q aparece pro usuario 
    show('<h2>Invasores Digitais</h2><p>Leia a pergunta e atire no invasor certo.<br>Cada erro derruba um escudo: <b>C</b>onfidencialidade, <b>I</b>ntegridade e <b>D</b>isponibilidade.<br><br>Mover: setas ou arraste. Atirar: espaço ou toque.</p>', 'Jogar', start);
}

function start() {
    //i vai ser o numero da pergunta atual, score é a pontuação (q dps vai aumentar quando o usuário acerta), hit é a quantia de acertos, hp são as 
    //vidas/escudos, order embaralha as perguntas (slice faz uma copia pra nao bagunçar a original o tempo todo), x é a posição atual da nave, tx é a 
    //pra onde ela quer ir (target x), bul é o tiro (deixa null pq nao tem tiro na tela ainda; se nao deixa null fica voando tiro ali), keys sao as
    //teclas que estão sendo apertadas e run: false quer dizer q o jogo n ta rodando (deixa false pra quando tem explicação na tela, coisa assim)
    st = { i: 0, score: 0, hit: 0, hp: 3, order: shuffle(Q.slice()), x: W / 2, tx: W / 2, bul: null, keys: {}, run: false };
    hud(); loadQ(); //puxa as duas funções, hud e loadq pro jogo começar
}

function loadQ() { //load question, prepara a pergunta da vez
    const q = st.order[st.i]; st.q = q; //pega a pergunta atual ali  
    $('q').textContent = `(${st.i + 1}/${Q.length}) ${q[0]}`; //escreve no topo questão N/10, pega tudo oq ta na lista q
    st.cards = shuffle([q[1], ...q[2]]).map((t, k) => ({ t, ok: t === q[1], col: k, row: k % 2, dead: false, h: hue(t) }));
    //vai pegar as questões, embaralhar as alternativas etc e transformar cada resposta num card. t = texto, ok = resposta certa, col = posicao horizontal 
    //(0 a 3 pq é uma estrutura de lista), row = k%2 vai deixar alternando a posição, pra ter um "zigue zague", nao ficar tudo reto; dead = vivo ou morto, 
    //false pq ainda nao levou tiro, entao ta vivo ainda, h = a cor la 
    Object.assign(st, { fx: (W - FW) / 2, fy: 10, dir: 1, bul: null, run: true });
    //reseta a posição dos card e os caramba 
}

function resolve(card) {
    st.run = false; st.bul = null;
    const q = st.q; let html;
    if (card && card.ok) {
        st.score += 100; st.hit++;
        html = `<h2 class="ok">Acertou!</h2><p>${q[3]}</p>`;
    } else {
        st.hp--; if (card) card.dead = true;
        const why = card ? `Você atirou em <b>${card.t}</b>.` : 'Os invasores chegaram à sua base.';
        html = `<h2 class="bad">Escudo perdido</h2><p>${why}<br>Resposta certa: <b>${q[1]}</b>.</p><p>${q[3]}</p>`;
    }
    hud();
    const over = st.hp <= 0, last = st.i + 1 >= Q.length;
    show(html, over || last ? 'Ver resultado' : 'Continuar', () => {
        if (over || last) return end(!over);
        st.i++; loadQ();
    });
}
function end(win) {
    const n = st.hit;
    show(`<h2>${win ? 'Nível 1 concluído!' : 'Sistema comprometido'}</h2><p>Você identificou <b>${n} de ${Q.length}</b> invasores.<br>${n >= 8 ? 'Você domina os tipos de invasores.' : 'Revise os tipos de invasores e tente de novo.'}</p><p id="salvo" class="salvo"></p>`, 'Jogar de novo', start);
    // Vitória (chegou ao fim com pelo menos um escudo): grava o resultado no desafio final do nível 1.
    if (win) DesafioFinal.registrarEm('salvo', { acertos: n, total: Q.length });
}
function fire() {
    if (!st || !st.run || st.bul) return;
    st.bul = { x: st.x, y: SY - 20 };
}
function update() {
    if (!st || !st.run) return;
    const s = st;

    const movingLeft = s.keys.ArrowLeft || s.keys.a;
    const movingRight = s.keys.ArrowRight || s.keys.d;

    if (movingLeft !== movingRight) {
        s.tx += movingLeft ? -8 : 8;
        s.tx = Math.max(20, Math.min(W - 20, s.tx));
    }

    s.x += (s.tx - s.x) * .35;
    const sp = 1.2 + s.i * .08;
    s.fx += s.dir * sp; s.fy += .08;
    if (s.fx <= 0 || s.fx >= W - FW) { s.dir *= -1; s.fx = Math.max(0, Math.min(W - FW, s.fx)); s.fy += 4 }
    if (s.fy + CH + Z >= SY - 30) return resolve(null);
    if (s.bul) {
        s.bul.y -= 10;
        if (s.bul.y < 0) s.bul = null;
        else for (const k of s.cards) {
            if (k.dead) continue;
            const x = s.fx + k.col * (CW + G), y = s.fy + k.row * Z;
            if (s.bul.x > x && s.bul.x < x + CW && s.bul.y > y && s.bul.y < y + CH) { return resolve(k) }
        }
    }
}
function wrap(t, max) {
    const w = t.split(' '), out = []; let l = '';
    for (const p of w) { const n = l ? l + ' ' + p : p; if (c.measureText(n).width > max && l) { out.push(l); l = p } else l = n }
    out.push(l); return out;
}
function draw() {
    c.clearRect(0, 0, W, H);
    c.fillStyle = '#8fa3d6';
    for (const s of stars) { c.globalAlpha = .3 + s[2] / 3; c.fillRect(s[0], s[1], s[2], s[2]) }
    c.globalAlpha = 1;
    if (st && st.cards) {
        c.font = 'bold 13px "Trebuchet MS",sans-serif'; c.textAlign = 'center';
        for (const k of st.cards) {
            const x = st.fx + k.col * (CW + G), y = st.fy + k.row * Z;
            c.globalAlpha = k.dead ? .25 : 1;
            c.fillStyle = '#1a2744'; c.strokeStyle = `hsl(${k.h} 70% 65%)`; c.lineWidth = 2;
            c.beginPath(); c.roundRect(x, y, CW, CH, 12); c.fill(); c.stroke();
            c.fillStyle = `hsl(${k.h} 70% 65%)`;
            const ax = x + CW / 2 - SPR[0].length * 1.5;
            SPR.forEach((r, j) => { for (let i = 0; i < r.length; i++)if (r[i] === '1') c.fillRect(ax + i * 3, y + 7 + j * 3, 3, 3) });
            c.fillStyle = '#eef2ff';
            wrap(k.t, CW - 16).forEach((ln, j, a) => c.fillText(ln, x + CW / 2, y + 46 + j * 16 - (a.length > 1 ? 0 : -8)));
        }
        c.globalAlpha = 1;
        c.fillStyle = '#ffb347';
        c.beginPath(); c.moveTo(st.x, SY - 22); c.lineTo(st.x + 22, SY + 8); c.lineTo(st.x + 8, SY + 2); c.lineTo(st.x - 8, SY + 2); c.lineTo(st.x - 22, SY + 8); c.closePath(); c.fill();
        if (st.bul) { c.fillStyle = '#5eead4'; c.fillRect(st.bul.x - 2, st.bul.y, 4, 14) }
    }
}
function loop() { update(); draw(); requestAnimationFrame(loop) }


addEventListener('keydown', e => {
    if (['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
    }

    if (e.key === ' ') fire();

    if (st) {
        st.keys[e.key] = true;
    }
});

addEventListener('keyup', e => {
    if (st) {
        st.keys[e.key] = false;
    }
});

addEventListener('keyup', e => { if (st) st.keys[e.key] = false });


// Arrastar na tela move a nave e tocar atira (como diz o texto da tela inicial)
DesafioFinal.controlarPorToque(cv, W,
    x => { if (st) st.tx = Math.max(20, Math.min(W - 20, x)); },
    () => { if (st && st.run) fire(); });

intro(); loop();