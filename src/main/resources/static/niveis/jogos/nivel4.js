// Perguntas do Nível 4: Já está infectado? Resgatando seu dispositivo
const Q = [
  [
    "Qual é o primeiro passo para descobrir se um dispositivo está infectado?",
    "Identificar os sinais de infecção",
    [
      "Formatar o dispositivo",
      "Instalar vários antivírus",
      "Apagar todos os arquivos",
    ],
    "Antes de tomar qualquer medida, é necessário observar sinais como lentidão incomum, anúncios repetidos, aplicativos abrindo sozinhos e mensagens que você não enviou.",
  ],

  [
    "Ao perceber que seu dispositivo pode estar infectado, qual deve ser sua primeira ação prática?",
    "Desligar o Wi-Fi e a rede móvel",
    [
      "Reiniciar o navegador",
      "Instalar novos aplicativos",
      "Continuar utilizando normalmente",
    ],
    "Desligar as conexões com a internet dificulta a comunicação do malware com servidores externos e reduz o risco de roubo ou envio de dados.",
  ],

  [
    "Por que devemos evitar acessar contas bancárias e outras contas online durante uma possível infecção?",
    "Para evitar o roubo de dados confidenciais",
    [
      "Para economizar bateria",
      "Para impedir atualizações automáticas",
      "Para liberar espaço de armazenamento",
    ],
    "Um dispositivo infectado pode permitir que criminosos obtenham informações confidenciais, como nomes de usuário e senhas.",
  ],

  [
    "Qual é a principal função do Modo de Segurança (Safe Mode)?",
    "Desativar temporariamente aplicativos e processos de terceiros",
    [
      "Apagar todos os arquivos do dispositivo",
      "Remover automaticamente qualquer vírus",
      "Aumentar a velocidade da internet",
    ],
    "O Modo de Segurança desativa temporariamente processos que não são essenciais ao sistema, facilitando a identificação de possíveis aplicativos maliciosos.",
  ],

  [
    "Ao procurar aplicativos suspeitos, qual informação pode ajudar a identificar o responsável pela infecção?",
    "A data de instalação dos aplicativos",
    [
      "A cor do ícone dos aplicativos",
      "A quantidade de fotos armazenadas",
      "O nível de bateria do dispositivo",
    ],
    "Ordenar os aplicativos pela data de instalação ajuda a encontrar aqueles instalados próximo ao momento em que os problemas começaram.",
  ],

  [
    "Depois de realizar uma limpeza manual, qual deve ser a próxima etapa?",
    "Executar um antivírus confiável",
    [
      "Desinstalar o sistema operacional",
      "Desligar o dispositivo permanentemente",
      "Excluir todos os contatos",
    ],
    "Um antivírus confiável pode identificar ameaças que permaneceram no dispositivo após a remoção manual dos aplicativos suspeitos.",
  ],

  [
    "Por que é importante limpar os dados e o cache de aplicativos suspeitos?",
    "Para remover conteúdos potencialmente prejudiciais",
    [
      "Para aumentar a resolução da tela",
      "Para melhorar a conexão Wi-Fi",
      "Para impedir que o sistema receba atualizações",
    ],
    "A limpeza dos dados e do cache pode remover conteúdos potencialmente prejudiciais associados aos aplicativos suspeitos.",
  ],

  [
    "Além dos aplicativos instalados, onde também podemos encontrar possíveis ameaças?",
    "Nos navegadores e em suas extensões",
    [
      "Somente na galeria de fotos",
      "Nas configurações de brilho",
      ["No papel de parede do dispositivo"].join(""),
    ],
    "Sites com permissões excessivas podem enviar notificações e anúncios suspeitos. Extensões maliciosas também podem comprometer a segurança do navegador.",
  ],

  [
    "Por que devemos manter o sistema operacional sempre atualizado?",
    "Para corrigir vulnerabilidades e melhorar a segurança",
    [
      "Para excluir automaticamente todos os arquivos antigos",
      "Para impedir a instalação de aplicativos",
      "Para aumentar o tamanho da memória RAM",
    ],
    "Atualizações frequentemente incluem correções de segurança, melhorias nas permissões dos aplicativos e correções de falhas do sistema.",
  ],

  [
    "Se todas as tentativas de remoção falharem, qual é o último recurso recomendado?",
    "Restaurar o dispositivo aos padrões de fábrica",
    [
      "Continuar utilizando o dispositivo infectado",
      "Instalar qualquer aplicativo de limpeza",
      "Desativar permanentemente o antivírus",
    ],
    "A restauração de fábrica pode remover malwares persistentes, mas também apaga dados e aplicativos. Por isso, deve ser utilizada como último recurso, após verificar se os arquivos importantes estão salvos.",
  ],
];

const W = 480, H = 560, CW = 104, CH = 116, G = 4, FW = CW * 4 + G * 3, Z = 34, SY = H - 30;

const cv = document.getElementById("cv"),
  c = cv.getContext("2d");

/* CONTROLES MOBILE */

const controls = document.createElement("div");

controls.id = "mobileControls";

Object.assign(controls.style, {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "12px",
  width: "100%",
  maxWidth: "480px",
  margin: "12px auto",
  padding: "0 8px",
  boxSizing: "border-box",
  touchAction: "none",
  userSelect: "none",
});

function createControl(label, color = "#263858") {
  const btn = document.createElement("button");

  btn.textContent = label;

  Object.assign(btn.style, {
    flex: "1",
    height: "64px",
    border: "2px solid #8fa3d6",
    borderRadius: "12px",
    background: color,
    color: "#ffffff",
    fontSize: label === "FIRE" ? "18px" : "30px",
    fontWeight: "bold",
    touchAction: "none",
    userSelect: "none",
    WebkitUserSelect: "none",
    WebkitTapHighlightColor: "transparent",
  });

  return btn;
}

const leftBtn = createControl("⬅");
const rightBtn = createControl("➡");
const fireBtn = createControl("FIRE", "#124e59");

controls.append(leftBtn, rightBtn, fireBtn);

cv.insertAdjacentElement("afterend", controls);

// Impede que os toques nos botões provoquem gestos do navegador.
controls.addEventListener("contextmenu", (e) => e.preventDefault());

function holdDirection(button, direction) {
  button.addEventListener("pointerdown", (e) => {
    e.preventDefault();

    button.setPointerCapture(e.pointerId);

    if (st && st.run) {
      st.keys[direction] = true;
    }
  });

  function release() {
    if (st) st.keys[direction] = false;
  }

  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
}

holdDirection(leftBtn, "ArrowLeft");
holdDirection(rightBtn, "ArrowRight");

fireBtn.addEventListener("pointerdown", (e) => {
  e.preventDefault();

  if (st && st.run) fire();
});

// -----------------------------------------------

const $ = (id) => document.getElementById(id);
const ov = $("ov"),
  box = $("box");

// Desenho do alien
const SPR = [
  "00100000100",
  "00010001000",
  "00111111100",
  "01101110110",
  "11111111111",
  "10111111101",
  "10100000101",
  "00011011000",
];

// Estrelas do cenário
const stars = Array.from({ length: 50 }, () => [
  Math.random() * W,
  Math.random() * H,
  Math.random() * 1.6 + 0.4,
]);

// Status do jogo
let st = null;

// Embaralha uma lista
const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Gera uma cor a partir de um texto
const hue = (t) => [...t].reduce((h, ch) => h + ch.charCodeAt(0) * 7, 0) % 360;

// Exibe uma tela com botão
function show(html, label, fn) {
  box.innerHTML = html + '<button id="go">' + label + "</button>";
  ov.classList.remove("hide");

  const b = $("go");
  b.onclick = () => {
    ov.classList.add("hide");
    fn();
  };

  b.focus();
}

// Atualiza as informações da tela
function hud() {
  $("shields").innerHTML = ["C", "I", "D"]
    .map(
      (l, i) =>
        `<span class="sh ${i < st.hp ? "" : "off"}" title="${["Confidencialidade", "Integridade", "Disponibilidade"][i]}">${l}</span>`,
    )
    .join("");

  $("score").textContent = "Pontos: " + st.score;
}

// Tela inicial
function intro() {
  st = null;

  $("q").textContent = "Segurança digital: Nível 4";

  show(
    "<h2>Resgatando seu dispositivo</h2><p>Seu dispositivo foi infectado! Sua missão é identificar as ameaças e escolher as medidas corretas para recuperar sua segurança digital.<br><br>Leia a pergunta e atire no invasor correspondente.<br><br>Cada erro derruba um escudo: <b>C</b>onfidencialidade, <b>I</b>ntegridade e <b>D</b>isponibilidade.<br><br>Mover: setas ou arraste. Atirar: espaço ou toque.</p>",
    "Jogar",
    start,
  );
}

// Inicia o jogo
function start() {
  st = {
    i: 0,
    score: 0,
    hit: 0,
    hp: 3,
    order: shuffle(Q.slice()),
    x: W / 2,
    tx: W / 2,
    bul: null,
    keys: {},
    run: false,
  };

  hud();
  loadQ();
}

// Carrega a pergunta atual
function loadQ() {
  const q = st.order[st.i];

  st.q = q;

  $("q").textContent = `(${st.i + 1}/${Q.length}) ${q[0]}`;

  st.cards = shuffle([q[1], ...q[2]]).map((t, k) => ({
    t,
    ok: t === q[1],
    col: k,
    row: k % 2,
    dead: false,
    h: hue(t),
  }));

  Object.assign(st, {
    fx: (W - FW) / 2,
    fy: 10,
    dir: 1,
    bul: null,
    run: true,
  });
}

// Verifica a resposta
function resolve(card) {
  st.run = false;
  st.bul = null;

  const q = st.q;
  let html;

  if (card && card.ok) {
    st.score += 100;
    st.hit++;

    html = `<h2 class="ok">Acertou!</h2><p>${q[3]}</p>`;
  } else {
    st.hp--;

    if (card) card.dead = true;

    const why = card
      ? `Você atirou em <b>${card.t}</b>.`
      : "Os invasores chegaram à sua base.";

    html = `<h2 class="bad">Escudo perdido</h2><p>${why}<br>Resposta certa: <b>${q[1]}</b>.</p><p>${q[3]}</p>`;
  }

  hud();

  const over = st.hp <= 0;
  const last = st.i + 1 >= Q.length;

  show(html, over || last ? "Ver resultado" : "Continuar", () => {
    if (over || last) return end(!over);

    st.i++;
    loadQ();
  });
}

// Resultado final
function end(win) {
  const n = st.hit;

  show(
    `<h2>${win ? "Nível 4 concluído!" : "Sistema comprometido"}</h2><p>Você identificou corretamente <b>${n} de ${Q.length}</b> situações.<br>${n >= 8 ? "Você conhece os procedimentos para recuperar um dispositivo infectado!" : "Revise as etapas de recuperação de dispositivos e tente novamente."}</p><p id="salvo" class="salvo"></p>`,
    "Jogar de novo",
    start,
  );

  // Vitória (chegou ao fim com pelo menos um escudo): grava o resultado no desafio final do nível 4.
  if (win) DesafioFinal.registrarEm("salvo", { acertos: n, total: Q.length });
}

// Dispara o tiro
function fire() {
  if (!st || !st.run || st.bul) return;

  st.bul = {
    x: st.x,
    y: SY - 20,
  };
}

// Atualiza a movimentação e os elementos
function update() {
  if (!st || !st.run) return;

  const s = st;

  const movingLeft = s.keys.ArrowLeft || s.keys.a;
  const movingRight = s.keys.ArrowRight || s.keys.d;

  if (movingLeft !== movingRight) {
    s.tx += movingLeft ? -8 : 8;
    s.tx = Math.max(20, Math.min(W - 20, s.tx));
  }

  s.x += (s.tx - s.x) * 0.35;

  const sp = 1.2 + s.i * 0.08;

  s.fx += s.dir * sp;
  s.fy += 0.08;

  if (s.fx <= 0 || s.fx >= W - FW) {
    s.dir *= -1;
    s.fx = Math.max(0, Math.min(W - FW, s.fx));
    s.fy += 4;
  }

  if (s.fy + CH + Z >= SY - 30) {
    return resolve(null);
  }

  if (s.bul) {
    s.bul.y -= 10;

    if (s.bul.y < 0) {
      s.bul = null;
    } else {
      for (const k of s.cards) {
        if (k.dead) continue;

        const x = s.fx + k.col * (CW + G);
        const y = s.fy + k.row * Z;

        if (
          s.bul.x > x &&
          s.bul.x < x + CW &&
          s.bul.y > y &&
          s.bul.y < y + CH
        ) {
          return resolve(k);
        }
      }
    }
  }
}

// Quebra textos em linhas
function wrap(t, max) {
  const w = t.split(" ");
  const out = [];
  let l = "";

  for (const p of w) {
    const n = l ? l + " " + p : p;

    if (c.measureText(n).width > max && l) {
      out.push(l);
      l = p;
    } else {
      l = n;
    }
  }

  out.push(l);

  return out;
}

// Desenha os elementos do jogo
function draw() {
  c.clearRect(0, 0, W, H);

  c.fillStyle = "#8fa3d6";

  for (const s of stars) {
    c.globalAlpha = 0.3 + s[2] / 3;
    c.fillRect(s[0], s[1], s[2], s[2]);
  }

  c.globalAlpha = 1;

  if (st && st.cards) {
    c.font = 'bold 13px "Trebuchet MS",sans-serif';
    c.textAlign = "center";

    for (const k of st.cards) {
      const x = st.fx + k.col * (CW + G);
      const y = st.fy + k.row * Z;

      c.globalAlpha = k.dead ? 0.25 : 1;

      c.fillStyle = "#1a2744";
      c.strokeStyle = `hsl(${k.h} 70% 65%)`;
      c.lineWidth = 2;

      c.beginPath();
      c.roundRect(x, y, CW, CH, 12);
      c.fill();
      c.stroke();

      c.fillStyle = `hsl(${k.h} 70% 65%)`;

      const ax = x + CW / 2 - SPR[0].length * 1.5;

      SPR.forEach((r, j) => {
        for (let i = 0; i < r.length; i++) {
          if (r[i] === "1") {
            c.fillRect(ax + i * 3, y + 7 + j * 3, 3, 3);
          }
        }
      });

      c.fillStyle = "#eef2ff";

      wrap(k.t, CW - 16).forEach((ln, j, a) => {
        c.fillText(ln, x + CW / 2, y + 46 + j * 16 - (a.length > 1 ? 0 : -8));
      });
    }

    c.globalAlpha = 1;

    // Nave do jogador
    c.fillStyle = "#ffb347";

    c.beginPath();
    c.moveTo(st.x, SY - 22);
    c.lineTo(st.x + 22, SY + 8);
    c.lineTo(st.x + 8, SY + 2);
    c.lineTo(st.x - 8, SY + 2);
    c.lineTo(st.x - 22, SY + 8);
    c.closePath();
    c.fill();

    // Projétil
    if (st.bul) {
      c.fillStyle = "#5eead4";
      c.fillRect(st.bul.x - 2, st.bul.y, 4, 14);
    }
  }
}

// Loop principal
function loop() {
  update();
  draw();

  requestAnimationFrame(loop);
}

// Controles do teclado
addEventListener("keydown", (e) => {
  if (["ArrowLeft", "ArrowRight", " "].includes(e.key)) {
    e.preventDefault();
  }

  if (e.key === " ") fire();

  if (st) {
    st.keys[e.key] = true;
  }
});

addEventListener("keyup", (e) => {
  if (st) {
    st.keys[e.key] = false;
  }
});

// Arrastar na tela move a nave e tocar atira (como diz o texto da tela inicial)
DesafioFinal.controlarPorToque(
  cv,
  W,
  (x) => {
    if (st) st.tx = Math.max(20, Math.min(W - 20, x));
  },
  () => {
    if (st && st.run) fire();
  },
);

// Inicia a tela e o loop
intro();
loop();
