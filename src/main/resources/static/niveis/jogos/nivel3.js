// ===== NÍVEL 3: COMO SE PROTEGER? (3 missões práticas) =====
// Cada missão desenha uma cena, o jogador resolve, e a missão chama concluir(pontos, ok, explicação).

const MAX_POR_MISSAO = 30;

// ===== ELEMENTOS =====
const elNum = document.getElementById("num");
const elTotal = document.getElementById("total");
const elPts = document.getElementById("pts");
const elQ = document.getElementById("q");
const elCena = document.getElementById("cena");
const elFeedback = document.getElementById("feedback");
const btnProxima = document.getElementById("proxima");
const telaFinal = document.getElementById("telaFinal");
const elNota = document.getElementById("notaFinal");
const elMsg = document.getElementById("msgFinal");
const btnReiniciar = document.getElementById("reiniciar");

// ===== MISSÃO 1: SENHA FORTE =====
function missaoSenha(concluir) {
  let tentativas = 0;
  const pessoais = ["lucas", "gremio", "grêmio", "2008", "1203"];
  const comuns = ["123456", "qwerty", "senha", "abc123"];

  elCena.innerHTML = `
    <div class="cartao">
      <b>Perfil público do Lucas</b> (aparece nas redes sociais):<br>
      Nome: Lucas · Time: Grêmio · Nascimento: 12/03/2008
    </div>
    <input type="text" id="senha" placeholder="Digite a nova senha" autocomplete="off">
    <ul class="regras" id="regras"></ul>
    <div class="aviso" id="aviso"></div>
    <button id="confirmar">Confirmar senha</button>`;

  const inp = document.getElementById("senha");
  const lista = document.getElementById("regras");
  const aviso = document.getElementById("aviso");

  function regras(s) {
    return [
      ["Pelo menos 12 caracteres", s.length >= 12],
      ["Letras maiúsculas e minúsculas", /[a-z]/.test(s) && /[A-Z]/.test(s)],
      ["Pelo menos um número", /\d/.test(s)],
      ["Pelo menos um símbolo (!@#$...)", /[^A-Za-z0-9\s]/.test(s)],
    ];
  }

  function atualizar() {
    lista.innerHTML = regras(inp.value)
      .map((r) => `<li class="${r[1] ? "ok" : "nao"}">${r[0]}</li>`)
      .join("");
  }
  inp.addEventListener("input", atualizar);
  atualizar();

  document.getElementById("confirmar").addEventListener("click", () => {
    const s = inp.value;
    const baixa = s.toLowerCase();
    tentativas++;

    if (!regras(s).every((r) => r[1])) {
      aviso.textContent = "Sua senha ainda não cumpre todos os requisitos.";
    } else if (pessoais.some((p) => baixa.includes(p))) {
      aviso.textContent =
        "Cuidado: ela usa dados que qualquer pessoa vê no perfil do Lucas!";
    } else if (comuns.some((c) => baixa.includes(c))) {
      aviso.textContent =
        "Essa sequência é uma das primeiras que os golpistas testam.";
    } else {
      const pontos = Math.max(10, MAX_POR_MISSAO - (tentativas - 1) * 10);
      concluir(
        pontos,
        true,
        "Senha criada! Frases longas, com números e símbolos, e sem dados pessoais, são fáceis de lembrar e muito difíceis de adivinhar. E lembre: use uma senha diferente para cada serviço.",
      );
    }
  });
}

// ===== MISSÃO 2: SITE FALSO =====
function missaoSite(concluir) {
  elCena.innerHTML = `
    <div class="dica-clique">Clique nos elementos que parecem suspeitos (clique de novo para desmarcar).</div>
    <div class="navegador">
      <div class="barra">
        <span class="parte" data-s="1">🔓 http://</span><span class="parte" data-s="1">banco-segur0.com.br</span>/login
      </div>
      <div class="pagina">
        <div><span class="parte" data-s="0">🏦 Banco Seguro</span></div>
        <div><span class="parte" data-s="1">ATENÇÃO!! Sua conta sera bloqueada hoje. Atualise seus dados agora!</span></div>
        <div class="falso-campo">CPF</div>
        <div class="falso-campo">Senha</div>
        <div><span class="parte" data-s="0">Fale conosco · Política de privacidade</span></div>
      </div>
    </div>
    <div class="linha-botoes">
      <button id="digitar">Digitar meu CPF e minha senha</button>
      <button id="sair">Sair do site e não informar nada</button>
    </div>`;

  elCena
    .querySelectorAll(".parte")
    .forEach((p) =>
      p.addEventListener("click", () => p.classList.toggle("marcado")),
    );

  document
    .getElementById("digitar")
    .addEventListener("click", () =>
      concluir(
        0,
        false,
        "Você entregou seus dados a um site falso! Sinais de alerta: endereço sem HTTPS e sem cadeado, nome com letra trocada (segur0) e mensagem de urgência com erros de português.",
      ),
    );

  document.getElementById("sair").addEventListener("click", () => {
    const marcados = [...elCena.querySelectorAll(".parte.marcado")];
    const certos = marcados.filter((p) => p.dataset.s === "1").length;
    const errados = marcados.length - certos;
    const pontos = Math.max(0, certos * 10 - errados * 5);
    concluir(
      pontos,
      certos === 3 && errados === 0,
      `Boa decisão sair! Você achou ${certos} de 3 sinais de golpe` +
        (errados ? ` e marcou ${errados} item(ns) normal(is)` : "") +
        ". Os sinais eram: http:// sem cadeado, o endereço com 'segur0' (zero no lugar do o) e a mensagem urgente com erros. Sempre confira a URL, não só o cadeado.",
    );
  });
}

// ===== MISSÃO 3: WI-FI PÚBLICO =====
function missaoWifi(concluir) {
  let pontos = 0;

  function passo1() {
    elCena.innerHTML = `
      <div class="cartao">📍 Você está no shopping. Qual rede você usa?</div>
      <div class="linha-botoes">
        <button data-p="0">📶 Shopping_FREE_WIFI (aberta, sem senha)</button>
        <button data-p="10">📶 Shopping Oficial (senha informada no balcão)</button>
        <button data-p="10">📱 Não conectar e usar meus dados móveis</button>
      </div>`;
    elCena.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        pontos += Number(b.dataset.p);
        passo2();
      }),
    );
  }

  function passo2() {
    elCena.innerHTML = `
      <div class="cartao">🔔 <b>Notificação do banco:</b> "Seu boleto vence hoje!" Você está em uma rede pública ou compartilhada. O que faz?</div>
      <div class="linha-botoes">
        <button id="a">Abrir o app do banco e pagar agora</button>
        <button id="b">Esperar chegar em casa ou usar meus dados móveis para pagar</button>
        <button id="c">Aproveitar o Wi-Fi para trocar a senha do e-mail</button>
      </div>`;
    document.getElementById("a").addEventListener("click", () => fim(0));
    document.getElementById("b").addEventListener("click", () => fim(20));
    document.getElementById("c").addEventListener("click", () => fim(0));
  }

  function fim(p) {
    pontos += p;
    concluir(
      pontos,
      pontos === MAX_POR_MISSAO,
      "Redes abertas e públicas são menos seguras e vulneráveis a ataques. Evite abrir o app do banco e trocar senhas enquanto estiver nelas. Prefira dados móveis ou uma rede de confiança.",
    );
  }

  passo1();
}

// ===== LISTA DE MISSÕES =====
const missoes = [
  {
    briefing:
      "Missão 1: o Lucas vai criar a senha do e-mail dele. Ajude-o a montar uma senha forte.",
    iniciar: missaoSenha,
  },
  {
    briefing:
      "Missão 2: você recebeu uma mensagem do banco com um link. Descubra se o site é verdadeiro antes de entrar.",
    iniciar: missaoSite,
  },
  {
    briefing:
      "Missão 3: você está no shopping e precisa de internet. Escolha com cuidado.",
    iniciar: missaoWifi,
  },
];

const mensagensFinais = [
  {
    min: 90,
    texto:
      "Excelente! Você resolveu tudo na prática e já é um(a) especialista em segurança digital.",
  },
  {
    min: 60,
    texto:
      "Muito bom! Você sabe bastante, mas vale revisar as explicações das missões em que perdeu pontos.",
  },
  {
    min: 0,
    texto:
      "Continue praticando! Releia as explicações e tente de novo. Segurança digital se aprende com o tempo.",
  },
];

// ===== CONTROLE DO JOGO =====
let indice = 0;
let pontos = 0;

function iniciarMissao() {
  const m = missoes[indice];
  elNum.textContent = indice + 1;
  elQ.textContent = m.briefing;
  elCena.className = "";
  elFeedback.className = "hide";
  btnProxima.classList.add("hide");
  m.iniciar(concluir);
}

function concluir(ganhos, ok, explicacao) {
  pontos += ganhos;
  elPts.textContent = pontos;
  elCena.className = "fim";
  elFeedback.className = ok ? "acerto" : "erro";
  elFeedback.innerHTML = `<strong>${ok ? "✅ Missão cumprida!" : "⚠️ Missão concluída"} +${ganhos} pontos</strong>${explicacao}`;
  btnProxima.textContent =
    indice === missoes.length - 1 ? "Ver resultado" : "Próxima missão";
  btnProxima.classList.remove("hide");
}

function proxima() {
  indice++;
  if (indice < missoes.length) iniciarMissao();
  else mostrarFinal();
}

function mostrarFinal() {
  const maximo = missoes.length * MAX_POR_MISSAO;
  const msg = mensagensFinais.find((m) => (pontos / maximo) * 100 >= m.min);
  elNota.textContent = `Você fez ${pontos} de ${maximo} pontos.`;
  elMsg.textContent = msg.texto;
  telaFinal.style.display = "flex";
  // Missões terminadas: grava a pontuação no desafio final do nível 3.
  DesafioFinal.registrarEm("salvo", { acertos: pontos, total: maximo });
}

function reiniciar() {
  indice = 0;
  pontos = 0;
  elPts.textContent = 0;
  telaFinal.style.display = "none";
  document.getElementById("salvo").textContent = "";
  iniciarMissao();
}

elTotal.textContent = missoes.length;
btnProxima.addEventListener("click", proxima);
btnReiniciar.addEventListener("click", reiniciar);
iniciarMissao();
    