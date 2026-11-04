const $ = (s) => document.querySelector(s),
  cv = $("#cv"),
  g = cv.getContext("2d"),
  W = 800,
  H = 480,
  R0 = (a, b) => a + Math.random() * (b - a);
const T = {
  ph: {
    g: "✉",
    c: "#ff6b81",
    hp: 1,
    w: 34,
    vy: 42,
    f: 3.4,
    s: 10,
    a: 90,
    z: 1.4,
  },
  lk: { g: "🔗", c: "#fb923c", hp: 1, w: 30, vy: 105, s: 15, a: 20 },
  sc: { g: "⚠", c: "#fbbf24", hp: 4, w: 66, vy: 26, s: 30, a: 50, z: 0.8 },
  av: { g: "🛡", c: "#f87171", hp: 1, w: 34, vy: 50, f: 2.6, s: 12, a: 60 },
  wm: {
    g: "〰",
    c: "#86efac",
    hp: 2,
    w: 34,
    vy: 34,
    s: 15,
    a: 70,
    z: 2,
    sp: 1,
  },
  kl: {
    g: "⌨",
    c: "#f472b6",
    hp: 1,
    w: 32,
    vy: 62,
    f: 2.5,
    s: 15,
    aim: 1,
    a: 40,
  },
  sl: { g: "📷", c: "#a78bfa", hp: 3, w: 46, vy: 28, f: 2.8, s: 25, a: 60 },
  ad: { g: "$", c: "#fcd34d", hp: 1, w: 28, vy: 46, f: 2, s: 10, a: 100, z: 2 },
  tj: {
    g: "🐴",
    c: "#5eead4",
    hp: 2,
    w: 38,
    vy: 28,
    f: 2.2,
    s: 20,
    a: 50,
    rv: 1,
  },
  bd: {
    g: "🚪",
    c: "#94a3b8",
    hp: 2,
    w: 34,
    vy: 42,
    f: 2.6,
    s: 20,
    a: 80,
    st: 1,
  },
  bs: { g: "👾", c: "#ff6b81", hp: 1, w: 100, vy: 0, s: 500 },
};
const RD = [
  {
    n: "Phishing",
    obj: "Elimine as mensagens falsas antes que alcancem o sistema.",
    dica: "Envelopes disparam iscas em zigue-zague e links maliciosos mergulham em alta velocidade.",
    w: ["ph5", "ph5 lk3", "ph6 lk5"],
    o: "Golpe online de falsificação, baseado em “pescaria”: o criminoso tenta fisgar a vítima para obter informações sigilosas, como números de cartões e senhas.",
    c: "Usa e-mails falsos, sites clonados, mensagens em redes sociais ou SMS e links maliciosos. Os golpistas se passam por grandes empresas para ganhar confiança.",
    a: "Causa prejuízo financeiro e roubo de identidade. Os e-mails também podem trazer malwares, como worms, trojans e vírus.",
    p: "Desconfie de mensagens e links suspeitos, confira o remetente e nunca informe senhas ou dados de cartão por mensagem.",
    x: "Engenheiros sociais exploram a “vulnerabilidade humana”: confiança, curiosidade e medo. Às vezes, até profissionais têm dificuldade de detectar o golpe.",
    q: {
      p: "Qual é o principal objetivo de um golpe de phishing?",
      a: [
        "Acelerar o computador",
        "Obter informações sigilosas, como senhas e dados de cartão",
        "Apagar o antivírus",
      ],
      c: 1,
      f: "O phishing “pesca” dados sigilosos usando mensagens e sites falsos que parecem confiáveis.",
    },
  },
  {
    n: "Scareware",
    obj: "Destrua os alertas falsos. Cuidado: pop-ups grandes aguentam vários tiros!",
    dica: "Avisos assustadores aparecem na tela para distrair você. Não se deixe levar pelo pânico.",
    w: ["av5", "sc2 av4", "sc3 av5"],
    o: "Software falso de segurança, geralmente um antivírus falso, criado para intimidar e enganar o usuário.",
    c: "Usa propagandas enganosas e pop-ups alarmantes que imitam avisos legítimos. Botões falsos como “Fechar” ou “Resolver problema” podem instalar malwares ou levar a sites maliciosos.",
    a: "Causa pânico e decisões precipitadas, como fornecer dados pessoais ou pagar por serviços falsos. Não protege contra ameaças reais e pode deixar outros malwares entrarem.",
    p: "Não clique em pop-ups alarmantes nem em botões de “Fechar” suspeitos. Use apenas antivírus de fontes confiáveis.",
    x: "O scareware usa o medo e a urgência para fazer você agir sem pensar.",
    q: {
      p: "O que o scareware tenta provocar na vítima?",
      a: [
        "Medo e urgência, para que ela clique ou pague",
        "Sono",
        "Mais velocidade na internet",
      ],
      c: 0,
      f: "Ele simula problemas de segurança para causar pânico e levar a decisões precipitadas.",
    },
  },
  {
    n: "Worms",
    obj: "Elimine os worms rápido: se sobreviverem, eles se replicam!",
    dica: "Um worm que passa muito tempo vivo se divide em dois. Ele se espalha sozinho.",
    w: ["wm4", "wm5", "wm6"],
    o: "Malware independente que se replica automaticamente para se espalhar entre computadores.",
    c: "Propaga-se por anexos e spam de e-mail, mensagens instantâneas, USBs infectados e falhas de segurança. Ao abrir um arquivo infectado ou site malicioso, ele é baixado e passa a se replicar sem o usuário perceber.",
    a: "Consome recursos do sistema, como espaço no HD e largura de banda, pode apagar ou modificar arquivos e instalar outros malwares.",
    p: "Não abra anexos desconhecidos, evite USBs de origem duvidosa e mantenha o sistema atualizado.",
    x: "O worm se espalha sozinho, diferente do trojan, que depende de o usuário abrir o arquivo.",
    q: {
      p: "O que caracteriza um worm?",
      a: [
        "Precisa ser instalado manualmente pelo usuário",
        "Replica-se sozinho e se espalha entre computadores",
        "Só mostra anúncios",
      ],
      c: 1,
      f: "O worm é independente e se replica automaticamente, consumindo recursos do sistema e da rede.",
    },
  },
  {
    n: "Spyware",
    obj: "Elimine os espiões: keyloggers, screenloggers e adwares.",
    dica: "Keyloggers (⌨) atiram mirando em você, screenloggers (📷) são resistentes e adwares ($) se movem rápido.",
    w: ["kl5", "kl4 ad4", "kl3 sl2 ad4", "sl3 ad5"],
    o: "Programa que espiona o que você faz no dispositivo e envia as informações a outra pessoa ou organização, sem você perceber.",
    c: "Registra o que você digita, onde clica, os sites acessados e dados pessoais e bancários. Keylogger grava o teclado, screenlogger registra a tela e adware coleta a navegação para exibir anúncios personalizados.",
    a: "Compromete sua privacidade e pode expor senhas e dados bancários.",
    p: "Use teclado virtual e autenticação em dois fatores, e evite digitar senhas em computadores públicos.",
    x: "Alguns aplicativos bloqueiam prints quando detectam gravação de tela.",
    q: {
      p: "Qual tipo de spyware registra tudo o que você digita no teclado?",
      a: ["Adware", "Keylogger", "Screenlogger"],
      c: 1,
      f: "O keylogger é o “gravador de teclado”. O screenlogger registra a tela e o adware coleta dados de navegação para anúncios.",
    },
  },
  {
    n: "Trojan",
    obj: "Elimine os cavalos de Troia, mesmo os que parecem inofensivos.",
    dica: "Inimigos verdes com ✔ parecem seguros, mas depois de alguns segundos revelam sua verdadeira natureza.",
    w: ["tj4", "tj6", "tj8"],
    o: "Cavalo de Troia: malware escondido dentro de um arquivo ou programa que parece seguro, como na história da Guerra de Troia.",
    c: "É ativado quando a pessoa baixa e executa o arquivo. Chega por anexos suspeitos, downloads em sites desconhecidos, anúncios atrativos, links suspeitos e sites cheios de pop-ups.",
    a: "Tipos comuns: backdoor (porta secreta), downloader (instala outros malwares), spyware, banker (rouba dados bancários) e rootkit (esconde atividades do invasor).",
    p: "Baixe programas só de fontes oficiais e desconfie de anexos e ofertas muito atrativas.",
    x: "Diferente do worm, o trojan não se espalha sozinho: precisa que o usuário instale ou abra o arquivo.",
    q: {
      p: "O que diferencia um trojan de um worm?",
      a: [
        "O trojan se espalha sozinho",
        "O trojan precisa que o usuário abra ou instale o arquivo",
        "Não há diferença",
      ],
      c: 1,
      f: "O trojan se disfarça de arquivo seguro e depende do usuário; o worm se replica sozinho.",
    },
  },
  {
    n: "Ransomware",
    obj: "Derrote o chefe e destrua os cadeados antes que criptografem seus arquivos.",
    dica: "Cadeados que chegam ao chão criptografam um arquivo. Atire neles! Se os 5 arquivos forem bloqueados, a raid falha.",
    w: ["lk5", "ph4 lk4"],
    b: { hp: 30, files: 1, m: "lk", g: "🔒", n: "Chefe Ransomware" },
    o: "Malware que bloqueia o acesso ao computador ou aos arquivos. Os criminosos exigem um pagamento (resgate, “ransom”) para liberá-los.",
    c: "O usuário abre um link, arquivo ou e-mail malicioso. O programa é instalado sem perceber, criptografa os arquivos e exibe uma mensagem exigindo pagamento.",
    a: "Os arquivos ficam inacessíveis. Mesmo pagando o valor pedido, não há garantia de que serão devolvidos.",
    p: "Faça backup dos arquivos, não clique em anúncios ou links desconhecidos e não baixe programas de qualquer site.",
    x: "A palavra vem do inglês “ransom”, que significa resgate.",
    q: {
      p: "Qual ação ajuda a proteger seus arquivos contra ransomware?",
      a: [
        "Clicar em anúncios desconhecidos",
        "Fazer backup dos arquivos",
        "Baixar programas de qualquer site",
      ],
      c: 1,
      f: "Com backup você recupera os arquivos sem depender dos criminosos. Pagar o resgate não garante nada.",
    },
  },
  {
    n: "Backdoor",
    obj: "Encontre e elimine os invasores discretos e derrote o chefe final.",
    dica: "Os backdoors (🚪) piscam e quase desaparecem. Mire quando estiverem visíveis!",
    w: ["bd5", "bd6 ph3"],
    b: { hp: 30, m: "bd", g: "🕳", n: "Invasor Oculto" },
    o: "Programa ou mecanismo que cria uma “porta secreta” no sistema, permitindo acesso remoto sem que o usuário perceba.",
    c: "A porta fica aberta no computador ou celular. O invasor pode controlar o dispositivo, instalar outros malwares, como spyware, e receber informações em tempo real.",
    a: "Mesmo que o malware inicial seja removido, o invasor ainda pode acessar o sistema por essa porta oculta.",
    p: "Desconfie de programas “crack” e jogos grátis, mantenha o antivírus e o sistema atualizados e observe arquivos suspeitos.",
    x: "Na Segurança da Informação, backdoor é um programa que mantém o acesso de um atacante a um computador comprometido.",
    q: {
      p: "O que um invasor pode fazer ao utilizar um backdoor?",
      a: [
        "Acessar o dispositivo e instalar outros malwares",
        "Melhorar a segurança do computador",
        "Atualizar o sistema automaticamente",
      ],
      c: 0,
      f: "O backdoor mantém uma porta oculta aberta, permitindo controle remoto e a instalação de outros malwares.",
    },
  },
];
let mode = "menu",
  ri = 0,
  score = 0,
  sc0 = 0,
  prog = 0,
  sh = 5,
  files = 5,
  wi = 0,
  wd = 0,
  sp = 0,
  inv = 0,
  fc = 0,
  shk = 0,
  gt = 0,
  es = [],
  pb = [],
  eb = [],
  pt = [],
  q = [],
  px = W / 2,
  pf = 0,
  quizOk = 0,
  ans1 = 0,
  last = 0,
  mt,
  cache = {};
const k = {};
const R = () => RD[ri],
  ov = (h) => {
    const o = $("#ov");
    o.innerHTML = "<div class=box>" + h + "</div>";
    o.classList.remove("hide");
    o.scrollTop = 0;
  },
  hov = () => $("#ov").classList.add("hide"),
  B = (f, t) => `<button onclick="${f}">${t}</button>`;
function S(id, t) {
  if (cache[id] !== t) {
    cache[id] = t;
    $(id).innerHTML = t;
  }
}
function msg(t) {
  const m = $("#mensagem");
  m.textContent = t;
  m.style.opacity = 1;
  clearTimeout(mt);
  mt = setTimeout(() => (m.style.opacity = 0), 1700);
}
function upd() {
  const r = R(),
    n = r.w.length + (r.b ? 1 : 0),
    pl = mode == "play" || mode == "pause";
  S("#hr", `Raid ${ri + 1}/7 — ${r.n}`);
  S(
    "#hw",
    pl ? (wi >= r.w.length ? "Chefe" : `Onda ${wi + 1}/${n}`) : "Onda –",
  );
  S("#hp", "Pontuação: " + score);
  S(
    "#shields",
    [...Array(5)]
      .map(
        (_, i) =>
          `<span class="sh${i < sh ? "" : " off"}" title="Escudo">🛡</span>`,
      )
      .join(""),
  );
  S(
    "#q",
    pl
      ? `${r.obj} Ameaças restantes: ${es.length + q.length}`
      : "Prepare-se para a próxima invasão.",
  );
}
function menu() {
  mode = "menu";
  $("#telaFinal").style.display = "none";
  ov(
    `<h2>Cyber Raids: Defesa Digital</h2><p>Nível 2 — Ameaças virtuais. Defenda o sistema de sete invasões e aprenda como se proteger.</p>` +
      B("novo()", "Jogar") +
      (prog > 0 && prog < 7
        ? B("intro(prog)", "Continuar (Raid " + (prog + 1) + ")")
        : "") +
      B("como()", "Como jogar"),
  );
}
function como() {
  ov(
    `<h2>Como jogar</h2><div class=grid><div class=card><b>Teclado</b>Setas ou A/D: mover a nave.<br>Barra de espaço: disparar.<br>Esc ou P: pausar.</div><div class=card><b>Celular</b>Toque e arraste na área de jogo para mover. A nave dispara enquanto você segura.</div><div class="card w"><b>Objetivo</b>Elimine todas as ondas de cada raid. Ameaças que tocam em você ou chegam ao fim da tela consomem 1 escudo. Sem escudos, a raid falha. Ao vencer, leia o relatório e responda ao desafio (+100 pontos).</div></div>` +
      B("menu()", "Voltar"),
  );
}
function sobre() {
  ov(+B("menu()", "Voltar"));
}
function novo() {
  score = 0;
  prog = 0;
  quizOk = 0;
  mode = "intro";
  ov(
    `<h2>Missão: rastros digitais</h2><p>Antes da batalha, entenda como os criminosos escolhem seus alvos:</p><div class=grid><div class=card><b>Big Data e mineração de dados</b>Análise de enormes volumes de dados para achar padrões. Pessoas de má-fé usam isso para captar informações pessoais.</div><div class=card><b>Engenharia social</b>Manipula pessoas de boa-fé explorando confiança, medo ou curiosidade, não falhas técnicas.</div><div class=card><b>Mergulho no lixo</b>Busca de documentos, senhas, pendrives e HDs descartados.</div><div class=card><b>Rastros digitais</b>Dados pequenos de redes sociais e registros online, quando agrupados, formam perfis completos.</div></div>` +
      B("intro(0)", "Iniciar Raid 1"),
  );
}
function intro(i) {
  ri = i;
  mode = "intro";
  sh = 5;
  es = [];
  q = [];
  ov(
    `<h2>Raid ${i + 1} — ${R().n}</h2><p><b>Objetivo:</b> ${R().obj}</p><p>${R().dica}</p>` +
      B(`startRaid(${i})`, "Iniciar raid"),
  );
  upd();
}
function startRaid(i) {
  ri = i;
  sc0 = score;
  sh = 5;
  files = 5;
  wi = -1;
  wd = 0;
  sp = 0;
  es = [];
  pb = [];
  eb = [];
  pt = [];
  q = [];
  inv = 0;
  fc = 0;
  px = W / 2;
  mode = "play";
  hov();
  nextWave();
  upd();
}
function nextWave() {
  const r = R(),
    n = r.w.length + (r.b ? 1 : 0);
  wi++;
  if (wi >= n) return win();
  const tk = wi < r.w.length ? r.w[wi].split(" ") : ["bs1"];
  q = [];
  tk.forEach((s) => {
    for (let i = 0; i < +s.slice(2); i++) q.push(s.slice(0, 2));
  });
  q.sort(() => Math.random() - 0.5);
  msg(wi < r.w.length ? `Onda ${wi + 1} de ${n}` : "Chefe: " + r.b.n);
}
function spawn(t, x, y, ch) {
  const d = T[t],
    e = {
      t,
      x: x ?? R0(50, W - 50),
      y: y ?? -20,
      hp: t == "bs" ? R().b.hp : d.hp,
      age: 0,
      ph: R0(0, 6),
      ft: R0(1, (d.f || 2) + 1),
      ch,
      rv: 0,
      mn: 5,
    };
  e.x0 = e.x;
  es.push(e);
}
const ebul = (x, y, vx, vy, lock) => eb.push({ x, y, vx, vy, lock });
function boom(x, y, c) {
  for (let i = 0; i < 10; i++)
    pt.push({ x, y, vx: R0(-120, 120), vy: R0(-120, 120), l: 0.5, c });
}
function hurt(m) {
  if (mode != "play" || inv > 0) return;
  sh--;
  inv = 1.2;
  shk = 0.3;
  if (m) msg(m);
  if (sh <= 0) lose("Seus escudos acabaram.");
}
function win() {
  mode = "win";
  const b = sh * 50;
  score += b;
  prog = Math.max(prog, ri + 1);
  ov(
    `<h2 class=v>Vitória! Raid concluída</h2><p>Ameaça neutralizada: ${R().n}.<br>Bônus de escudos: +${b} pontos. Pontuação: ${score}</p>` +
      B("relatorio()", "Ver relatório"),
  );
}
function lose(m) {
  if (mode != "play") return;
  mode = "over";
  score = sc0;
  ov(
    `<h2 class=d>Fim de jogo</h2><p>${m} A raid falhou, mas você pode tentar de novo.</p>` +
      B(`startRaid(${ri})`, "Tentar novamente") +
      B("menu()", "Menu inicial"),
  );
}
function relatorio() {
  mode = "rel";
  const r = R(),
    c = (t, x, w) => `<div class="card${w ? " w" : ""}"><b>${t}</b>${x}</div>`;
  ov(
    `<h2>Relatório: ${r.n}</h2><div class=grid>${c("O que é", r.o) + c("Como funciona", r.c) + c("Como afeta", r.a) + c("Como se proteger", r.p) + c("Curiosidade", r.x, 1)}</div>` +
      B("quiz()", "Responder desafio"),
  );
}
function quiz() {
  const Q = R().q;
  ans1 = 0;
  const o = Q.a.map((t, i) => i).sort(() => Math.random() - 0.5);
  ov(
    `<h2>Desafio de conhecimento</h2><p>${Q.p}</p>` +
      o
        .map(
          (i) =>
            `<button class=alt data-i="${i}" onclick="resp(${i})">${Q.a[i]}</button>`,
        )
        .join("") +
      `<p id=fb></p><div id=nx></div>`,
  );
}
function resp(i) {
  if (ans1) return;
  ans1 = 1;
  const Q = R().q,
    ok = i == Q.c;
  document.querySelectorAll(".alt").forEach((b) => {
    const n = +b.dataset.i;
    if (n == Q.c) {
      b.classList.add("ok");
      b.textContent = "✔ " + b.textContent;
    } else if (n == i) {
      b.classList.add("bad");
      b.textContent = "✖ " + b.textContent;
    }
  });
  if (ok) {
    score += 100;
    quizOk++; // acertos do desafio de conhecimento: é o que vale no desafio final do perfil
  }
  $("#fb").innerHTML =
    (ok ? "<b>Correto!</b> +100 pontos. " : "<b>Resposta incorreta.</b> ") +
    Q.f;
  $("#nx").innerHTML = B("prox()", ri < 6 ? "Próxima raid" : "Concluir missão");
}
function prox() {
  if (ri < 6) return intro(ri + 1);
  mode = "end";
  hov();
  $("#telaFinal").style.display = "flex";
  $("#cf").innerHTML =
    `<h1>Missão cumprida!</h1><p>Você defendeu o sistema das sete raids: phishing, scareware, worms, spyware, trojan, ransomware e backdoor.</p><p><b>Pontuação final: ${score}</b></p><p>Lembre-se: desconfie de mensagens e links suspeitos, faça backups e proteja seus rastros digitais.</p><p id=salvo class=salvo></p>` +
    B("menu()", "Jogar novamente");
  // Missão cumprida: grava no desafio final do nível 2 (acertos dos 7 desafios de conhecimento).
  DesafioFinal.registrarEm("salvo", { acertos: quizOk, total: RD.length });
}
function pausa() {
  document.activeElement && document.activeElement.blur();
  if (mode == "play") {
    mode = "pause";
    for (const c in k) k[c] = 0;
    pf = 0;
    ov(
      `<h2>Jogo pausado</h2><p>Setas ou A/D movem a nave. Espaço dispara. Esc retoma o jogo.</p>` +
        B("pausa()", "Continuar"),
    );
  } else if (mode == "pause") {
    mode = "play";
    hov();
  }
}
function update(dt) {
  gt += dt;
  inv -= dt;
  shk -= dt;
  const dm = 1 + ri * 0.07,
    r = R();
  const dir =
    (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0);
  px = Math.max(24, Math.min(W - 24, px + dir * 400 * dt));
  fc -= dt;
  if ((k.Space || pf) && fc <= 0) {
    fc = 0.26;
    pb.push({ x: px, y: H - 62 });
  }
  if (!q.length && !es.length) {
    if (wd == 0) wd = 1.4;
    else {
      wd -= dt;
      if (wd <= 0) {
        wd = 0;
        nextWave();
        if (mode != "play") return;
      }
    }
  }
  sp -= dt;
  if (q.length && sp <= 0) {
    sp = Math.max(0.35, 0.8 - ri * 0.04);
    spawn(q.pop());
  }
  for (const e of es) {
    e.age += dt;
    const d = T[e.t];
    if (e.t == "bs") {
      e.y = Math.min(e.y + 60 * dt, 75);
      e.x = W / 2 + Math.sin(e.age * 0.8) * 270;
      e.ft -= dt;
      if (e.ft <= 0) {
        e.ft = 1.6;
        for (let a = -1; a <= 1; a++)
          ebul(e.x, e.y + 40, a * 70, r.b.files ? 130 : 150, r.b.files);
      }
      e.mn -= dt;
      if (e.mn <= 0) {
        e.mn = 6;
        if (es.length < 7) spawn(r.b.m, e.x, e.y + 40);
      }
      continue;
    }
    let v = d.vy * dm;
    if (d.rv && e.age > 2.5) {
      if (!e.rv) {
        e.rv = 1;
        msg("Um cavalo de Troia foi revelado!");
      }
      v *= 2.2;
    }
    e.y += v * dt;
    e.x = Math.max(
      25,
      Math.min(
        W - 25,
        e.x0 + Math.sin(e.age * (d.z || 1.5) + e.ph) * (d.a || 40),
      ),
    );
    if (d.sp && !e.ch && e.age > 5 && es.length < 18) {
      e.ch = 1;
      spawn("wm", e.x - 25, e.y, 1);
      spawn("wm", e.x + 25, e.y, 1);
      msg("Um worm se replicou!");
    }
    if (d.f && (!d.rv || e.rv)) {
      e.ft -= dt;
      if (e.ft <= 0) {
        e.ft = (d.f * R0(0.7, 1.3)) / dm;
        let vx = 0,
          vy = 170;
        if (d.aim) {
          const dx = px - e.x,
            dy = H - 60 - e.y,
            l = Math.hypot(dx, dy) || 1;
          vx = (dx / l) * 190;
          vy = (dy / l) * 190;
        }
        ebul(e.x, e.y + 14, vx, vy);
      }
    }
    if (e.y > H - 48) {
      e.dead = 1;
      boom(e.x, H - 50, "#ff6b81");
      hurt("Uma ameaça alcançou o sistema!");
    }
  }
  for (const b of pb) {
    b.y -= 520 * dt;
    if (b.y < -10) b.dead = 1;
    if (b.dead) continue;
    for (const l of eb)
      if (
        l.lock &&
        !l.dead &&
        Math.abs(b.x - l.x) < 14 &&
        Math.abs(b.y - l.y) < 14
      ) {
        l.dead = b.dead = 1;
        score += 5;
        boom(l.x, l.y, "#5eead4");
      }
    if (b.dead) continue;
    for (const e of es) {
      if (e.dead) continue;
      const w = T[e.t].w;
      if (
        e.t == "bs"
          ? Math.abs(b.x - e.x) < 54 && Math.abs(b.y - e.y) < 34
          : Math.abs(b.x - e.x) < w / 2 + 4 &&
            Math.abs(b.y - e.y) < w * 0.35 + 6
      ) {
        b.dead = 1;
        e.hp--;
        boom(b.x, b.y, "#5eead4");
        if (e.hp <= 0) {
          e.dead = 1;
          score += T[e.t].s;
          boom(e.x, e.y, T[e.t].c);
          if (e.t == "bs") {
            es.forEach((o) => (o.dead = 1));
            eb.forEach((o) => (o.dead = 1));
          }
        }
        break;
      }
    }
  }
  for (const l of eb) {
    l.x += l.vx * dt;
    l.y += l.vy * dt;
    if (l.x < -20 || l.x > W + 20 || l.y > H + 20) l.dead = 1;
    if (l.lock && !l.dead && l.y > H - 30) {
      l.dead = 1;
      files--;
      msg("Um arquivo foi criptografado!");
      boom(l.x, H - 30, "#ff6b81");
      if (files <= 0) return lose("Todos os arquivos foram criptografados.");
    }
    if (!l.dead && Math.abs(l.x - px) < 18 && Math.abs(l.y - (H - 40)) < 18) {
      l.dead = 1;
      hurt("Você foi atingido!");
    }
  }
  for (const e of es)
    if (
      !e.dead &&
      e.t != "bs" &&
      Math.abs(e.x - px) < T[e.t].w / 2 + 14 &&
      Math.abs(e.y - (H - 40)) < T[e.t].w * 0.3 + 14
    ) {
      e.dead = 1;
      boom(e.x, e.y, "#ff6b81");
      hurt("Colisão com uma ameaça!");
    }
  for (const p of pt) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.l -= dt;
  }
  es = es.filter((e) => !e.dead);
  pb = pb.filter((b) => !b.dead);
  eb = eb.filter((l) => !l.dead);
  pt = pt.filter((p) => p.l > 0);
}
function rr(x, y, w, h) {
  g.beginPath();
  g.roundRect(x, y, w, h, 8);
  g.fill();
}
function draw() {
  g.save();
  g.clearRect(0, 0, W, H);
  g.fillStyle = "#17133b";
  g.fillRect(0, 0, W, H);
  if (shk > 0) g.translate(R0(-4, 4), R0(-4, 4));
  g.strokeStyle = "#7F77DD22";
  g.lineWidth = 1;
  for (let x = 0; x <= W; x += 50) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, H);
    g.stroke();
  }
  for (let y = (gt * 30) % 50; y <= H; y += 50) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(W, y);
    g.stroke();
  }
  g.fillStyle = "#5eead433";
  g.fillRect(0, H - 14, W, 2);
  const r = R();
  if (r.b && r.b.files && (mode == "play" || mode == "pause")) {
    g.font = "22px sans-serif";
    g.textAlign = "center";
    for (let i = 0; i < 5; i++)
      g.fillText(i < files ? "📄" : "🔒", W / 2 - 80 + i * 40, H - 20);
  }
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (const e of es) {
    const d = T[e.t],
      b = e.t == "bs",
      w = d.w,
      c = b ? "#ff6b81" : d.rv ? (e.rv ? "#ff6b81" : "#5eead4") : d.c;
    g.globalAlpha = d.st && !b ? (Math.sin(e.age * 2.5) > 0.2 ? 1 : 0.18) : 1;
    g.fillStyle = c;
    rr(e.x - w / 2, e.y - w * 0.35, w, w * 0.7);
    g.fillStyle = "#17133b";
    g.font = Math.round(w * 0.5) + "px sans-serif";
    g.fillText(
      b ? r.b.g : d.rv && !e.rv ? "✔" : d.rv ? "☠" : d.g,
      e.x,
      e.y + 1,
    );
    if (b || (e.hp > 1 && d.hp > 1)) {
      g.fillStyle = "#000a";
      g.fillRect(e.x - w / 2, e.y - w * 0.35 - 9, w, 5);
      g.fillStyle = "#5eead4";
      g.fillRect(
        e.x - w / 2,
        e.y - w * 0.35 - 9,
        (w * e.hp) / (b ? r.b.hp : d.hp),
        5,
      );
    }
    g.globalAlpha = 1;
  }
  for (const l of eb) {
    g.fillStyle = "#ff6b81";
    if (l.lock) {
      g.font = "22px sans-serif";
      g.fillText("🔒", l.x, l.y);
    } else {
      g.beginPath();
      g.arc(l.x, l.y, 5, 0, 7);
      g.fill();
    }
  }
  g.fillStyle = "#5eead4";
  for (const b of pb) g.fillRect(b.x - 2, b.y - 9, 4, 14);
  for (const p of pt) {
    g.globalAlpha = Math.max(0, p.l * 2);
    g.fillStyle = p.c;
    g.fillRect(p.x, p.y, 4, 4);
  }
  g.globalAlpha = 1;
  if (mode == "play" || mode == "pause") {
    if (inv <= 0 || Math.floor(inv * 10) % 2) {
      g.fillStyle = "#5eead4";
      g.beginPath();
      g.moveTo(px, H - 62);
      g.lineTo(px + 22, H - 26);
      g.lineTo(px, H - 34);
      g.lineTo(px - 22, H - 26);
      g.closePath();
      g.fill();
      g.fillStyle = "#EEEDFE";
      g.fillRect(px - 3, H - 52, 6, 10);
    }
    if (ri == 1 && mode == "play" && gt % 9 > 6.8) {
      g.fillStyle = "#fbbf24e0";
      g.fillRect(150, 170, 500, 110);
      g.fillStyle = "#26215c";
      g.font = "bold 26px sans-serif";
      g.fillText("⚠ ALERTA: SEU PC ESTÁ INFECTADO!", 400, 215);
      g.font = "16px sans-serif";
      g.fillText("É um aviso falso. Ignore e continue atirando!", 400, 255);
    }
  }
  g.restore();
}
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (t - last) / 1000 || 0);
  last = t;
  if (mode == "play") update(dt);
  draw();
  upd();
}
addEventListener("keydown", (e) => {
  k[e.code] = 1;
  if (mode == "play" && (e.code == "Space" || e.code.startsWith("Arrow")))
    e.preventDefault();
  if ((e.code == "Escape" || e.code == "KeyP") && !e.repeat) pausa();
});
addEventListener("keyup", (e) => (k[e.code] = 0));
addEventListener("blur", () => {
  for (const c in k) k[c] = 0;
  if (mode == "play") pausa();
});
const setX = (e) => {
  const r = cv.getBoundingClientRect();
  px = Math.max(24, Math.min(W - 24, ((e.clientX - r.left) / r.width) * W));
};
cv.addEventListener("pointerdown", (e) => {
  if (mode == "play") {
    pf = 1;
    setX(e);
  }
});
cv.addEventListener("pointermove", (e) => {
  if (pf) setX(e);
});
["pointerup", "pointercancel", "pointerleave"].forEach((n) =>
  cv.addEventListener(n, () => (pf = 0)),
);


function criarControlesMobile() {
  const controles = document.createElement("div");
  controles.id = "mobileControls";

  controles.innerHTML = `
    <div class="grupoMovimento">
      <button id="btnEsquerda" aria-label="Mover para esquerda">◀</button>
      <button id="btnDireita" aria-label="Mover para direita">▶</button>
    </div>
    <button id="btnFogo" aria-label="Atirar">🔥 ATIRAR</button>
  `;

  cv.insertAdjacentElement("afterend", controles);

  function segurarBotao(botao, codigo) {
    const pressionar = (e) => {
      e.preventDefault();
      k[codigo] = 1;
    };

    const soltar = (e) => {
      e.preventDefault();
      k[codigo] = 0;
    };

    botao.addEventListener("pointerdown", pressionar);
    botao.addEventListener("pointerup", soltar);
    botao.addEventListener("pointercancel", soltar);
    botao.addEventListener("lostpointercapture", soltar);
    botao.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  const esquerda = $("#btnEsquerda");
  const direita = $("#btnDireita");
  const fogo = $("#btnFogo");

  segurarBotao(esquerda, "ArrowLeft");
  segurarBotao(direita, "ArrowRight");

  fogo.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    pf = 1;
  });

  ["pointerup", "pointercancel", "lostpointercapture"].forEach((evento) => {
    fogo.addEventListener(evento, (e) => {
      e.preventDefault();
      pf = 0;
    });
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      k.ArrowLeft = 0;
      k.ArrowRight = 0;
      pf = 0;
    }
  });
}

criarControlesMobile();

menu();
requestAnimationFrame(loop);
