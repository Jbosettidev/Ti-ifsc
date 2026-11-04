// Tela de perfil: busca os dados do usuário logado na API e preenche a página.
// Rodar sempre com o servidor Spring no ar; o login cria a sessão (cookie).
//
// O que vem de onde:
//   /usuarios/me                 -> nome, xpTotal e a chave da foto (avatarChave)
//   /usuarios/{id}/avatar        -> a imagem da foto (GET), envio (POST) e remoção (DELETE)
//   /api/progress?usuarioId=     -> lições concluídas e ofensiva (sequência) atual
//   /usuarios/{id}/ofensiva      -> maior ofensiva (recorde)
//   /api/levels?usuarioId=       -> total de lições e nível atual do curso
//   /usuarios/{id}/medalhas      -> conquistas

const XP_POR_NIVEL = 200;                  // regra assumida: 200 XP por nível (o curso todo vale ~1700 XP; ajuste se precisar)
const LIMITE_FOTO_MB = 2;                  // o servidor também recusa acima disso
const LADO_FOTO = 512;                     // a foto é recortada em quadrado e reduzida antes de enviar
const IMG_PADRAO = "/perfil-usuario/img/perfilicon.png";
const LOGIN_URL = "/TelasIniciais/login.html";
const IMG_MEDALHAS = "/tela-conquistas/img/";
const IMAGEM_POR_CODIGO = {                // mesmas imagens da tela de conquistas
    PRIMEIRA_MISSAO: "conquistas (3).png",
    TERMINAR_NIVEL_80: "conquistas (3).png",
    TERMINAR_NIVEL_100: "conquistas.png",
    JOGO_FINAL_PONTUACAO_MAXIMA: "conquistas.png",
    FINALIZAR_CURSO: "conquistas (4).png",
    OFENSIVA_7_DIAS: "conquistas.png",
    OFENSIVA_15_DIAS: "conquistas.png",
    OFENSIVA_30_DIAS: "conquistas.png",
};
const IMAGEM_PADRAO = "conquistas (4).png";

const $ = (id) => document.getElementById(id);
const setTexto = (id, texto) => { const el = $(id); if (el) el.textContent = texto; };

let usuarioAtual = null;

// ---------------------------------------------------------------- API

function irParaLogin() {
    localStorage.removeItem("userId");
    window.location.href = LOGIN_URL;
}

async function buscarJson(url) {
    const res = await fetch(url);
    if (res.status === 401) {                // sessão acabou: volta pro login
        irParaLogin();
        throw new Error("Sem sessão");
    }
    if (!res.ok) throw new Error("HTTP " + res.status);
    return res.json();
}

// Mensagem de erro que o backend manda ({ status, message, path }); se não vier, usa a padrão.
async function mensagemDoErro(res, padrao) {
    try {
        const corpo = await res.json();
        if (corpo && corpo.message) return corpo.message;
    } catch (e) { /* corpo vazio ou não-JSON */ }
    return padrao;
}

// ---------------------------------------------------------------- nome, XP e nível

function classificar(nivel) {
    if (nivel >= 6) return "Avançado";
    if (nivel >= 3) return "Intermediário";
    return "Iniciante";
}

function preencherUsuario(usuario) {
    const xp = usuario.xpTotal || 0;
    const nivel = Math.floor(xp / XP_POR_NIVEL) + 1;
    const xpNoNivel = xp % XP_POR_NIVEL;

    setTexto("nome", usuario.nome);               // troca o "NOME" pelo nome do usuário logado
    setTexto("nivel", "Nível " + nivel);
    $("barra-xp").max = XP_POR_NIVEL;
    $("barra-xp").value = xpNoNivel;
    setTexto("xp-texto", `${xpNoNivel} / ${XP_POR_NIVEL} XP para o próximo nível`);
    setTexto("xp-pct", Math.round((xpNoNivel * 100) / XP_POR_NIVEL) + "%");
    setTexto("xp-total", xp + " XP");
    setTexto("classificacao", classificar(nivel));
    mostrarAvatar(usuario);
}

// ---------------------------------------------------------------- foto de perfil

function mostrarAvatar(usuario) {
    const img = $("avatar-img");
    const botaoRemover = $("avatar-remover");

    if (!usuario.avatarChave) {
        img.src = IMG_PADRAO;
        botaoRemover.hidden = true;
        return;
    }
    // A chave vai na URL só para o navegador buscar de novo quando a foto mudar (cada foto tem uma chave nova).
    img.onerror = () => {
        img.onerror = null;
        img.src = IMG_PADRAO;
        botaoRemover.hidden = true;
    };
    img.src = `/usuarios/${usuario.id}/avatar?v=${encodeURIComponent(usuario.avatarChave)}`;
    botaoRemover.hidden = false;
}

function mostrarStatusAvatar(texto, erro) {
    const el = $("avatar-status");
    el.textContent = texto;
    el.classList.toggle("erro", Boolean(erro));
}

function carregarImagem(arquivo) {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(arquivo);
        const img = new Image();
        img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("imagem ilegível")); };
        img.src = url;
    });
}

// Recorta o centro em quadrado e reduz para LADO_FOTO. Foto de celular tem vários MB; assim sobe em ~50 KB.
// Se o navegador não conseguir (formato estranho, sem canvas), manda o arquivo original e o servidor decide.
async function prepararFoto(arquivo) {
    try {
        const origem = await carregarImagem(arquivo);
        const lado = Math.min(origem.naturalWidth, origem.naturalHeight);
        const alvo = Math.min(lado, LADO_FOTO);
        const sx = (origem.naturalWidth - lado) / 2;
        const sy = (origem.naturalHeight - lado) / 2;

        const canvas = document.createElement("canvas");
        canvas.width = alvo;
        canvas.height = alvo;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fff";                   // PNG transparente vira JPEG: o fundo fica branco
        ctx.fillRect(0, 0, alvo, alvo);
        ctx.drawImage(origem, sx, sy, lado, lado, 0, 0, alvo, alvo);

        const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.88));
        if (blob) return new File([blob], "avatar.jpg", { type: "image/jpeg" });
    } catch (e) { /* cai no arquivo original */ }
    return arquivo;
}

async function enviarFoto(arquivo) {
    if (!arquivo || !usuarioAtual) return;
    const botao = $("avatar-editar");

    if (!arquivo.type.startsWith("image/")) {
        mostrarStatusAvatar("Escolha um arquivo de imagem (PNG, JPG, WEBP ou GIF).", true);
        return;
    }

    botao.disabled = true;
    mostrarStatusAvatar("Enviando foto...", false);
    try {
        const pronto = await prepararFoto(arquivo);
        if (pronto.size > LIMITE_FOTO_MB * 1024 * 1024) {
            mostrarStatusAvatar(`A foto deve ter no máximo ${LIMITE_FOTO_MB} MB.`, true);
            return;
        }

        const dados = new FormData();
        dados.append("arquivo", pronto);          // o backend lê o campo "arquivo"
        const res = await fetch(`/usuarios/${usuarioAtual.id}/avatar`, { method: "POST", body: dados });

        if (res.status === 401) { irParaLogin(); return; }
        if (!res.ok) {
            mostrarStatusAvatar(await mensagemDoErro(res, "Não foi possível enviar a foto."), true);
            return;
        }
        usuarioAtual = await res.json();
        mostrarAvatar(usuarioAtual);
        mostrarStatusAvatar("Foto atualizada!", false);
    } catch (e) {
        console.error(e);
        mostrarStatusAvatar("Erro de conexão com o servidor.", true);
    } finally {
        botao.disabled = false;
        $("avatar-input").value = "";             // deixa escolher o mesmo arquivo de novo
    }
}

async function removerFoto() {
    if (!usuarioAtual) return;
    const botao = $("avatar-remover");
    botao.disabled = true;
    try {
        const res = await fetch(`/usuarios/${usuarioAtual.id}/avatar`, { method: "DELETE" });
        if (res.status === 401) { irParaLogin(); return; }
        if (!res.ok) {
            mostrarStatusAvatar(await mensagemDoErro(res, "Não foi possível remover a foto."), true);
            return;
        }
        usuarioAtual.avatarChave = null;
        mostrarAvatar(usuarioAtual);
        mostrarStatusAvatar("Foto removida.", false);
    } catch (e) {
        console.error(e);
        mostrarStatusAvatar("Erro de conexão com o servidor.", true);
    } finally {
        botao.disabled = false;
    }
}

function ligarFoto() {
    const input = $("avatar-input");
    $("avatar-editar").addEventListener("click", () => input.click());
    input.addEventListener("change", () => enviarFoto(input.files[0]));
    $("avatar-remover").addEventListener("click", removerFoto);
}

// ---------------------------------------------------------------- lições, ofensiva e curso

function preencherResumo(resumo, maiorOfensiva) {
    const ofensiva = resumo.ofensiva || 0;        // dias seguidos fazendo atividades
    setTexto("licoes", resumo.licoesConcluidas);
    setTexto("ofensiva", ofensiva);
    // O recorde nunca fica abaixo da sequência atual (usuário antigo pode ter recorde ainda zerado no banco).
    setTexto("recorde", Math.max(maiorOfensiva || 0, ofensiva));
}

function preencherCurso(resumo, niveis) {
    const total = niveis.reduce((soma, n) => soma + (n.licoes ? n.licoes.length : 0), 0);
    const feitas = Math.min(resumo.licoesConcluidas, total);
    const pct = total ? Math.round((feitas * 100) / total) : 0;

    // Nível atual = o último nível que já está desbloqueado para o usuário.
    const desbloqueados = niveis.filter((n) => !n.bloqueado);
    const atual = desbloqueados[desbloqueados.length - 1];
    const concluido = total > 0 && feitas >= total;

    $("barra-curso").value = pct;
    setTexto("curso-pct", pct + "%");
    setTexto("curso-texto", `${feitas} de ${total} lições concluídas`);
    setTexto("curso-nome", concluido
        ? "SecureByte — curso concluído! 🎉"
        : atual ? `SecureByte — Nível ${atual.ordem}: ${atual.titulo}` : "SecureByte");
}

// ---------------------------------------------------------------- medalhas

function preencherMedalhas(medalhas) {
    const todas = medalhas.filter((m) => m.concluida);
    // As 3 mais recentes (updatedAt vem do backend; sem ele mantém a ordem da lista).
    const recentes = todas
        .slice()
        .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")))
        .slice(0, 3);
    const figura = $("medalhas");
    figura.innerHTML = "";

    setTexto("conquistas-link", todas.length > 0 ? `Ver todas (${todas.length}) →` : "Ver todas →");

    if (recentes.length === 0) {
        figura.textContent = "Nenhuma conquista ainda.";
        return;
    }
    recentes.forEach((m) => {
        const img = document.createElement("img");
        img.src = IMG_MEDALHAS + (IMAGEM_POR_CODIGO[m.medalha.codigo] || IMAGEM_PADRAO);
        img.alt = m.medalha.nome;
        img.title = m.medalha.nome;
        img.width = 90;
        figura.appendChild(img);
    });
}

// ---------------------------------------------------------------- carga da tela

async function carregarPerfil() {
    ligarFoto();

    const usuario = await buscarJson("/usuarios/me");
    usuarioAtual = usuario;
    localStorage.setItem("userId", usuario.id);
    preencherUsuario(usuario);                       // nome, XP e foto já aparecem

    // O resto é independente: se uma chamada falhar, as outras seguem.
    const id = usuario.id;
    const [resumo, niveis, medalhas, ofensiva] = await Promise.allSettled([
        buscarJson(`/api/progress?usuarioId=${id}`),
        buscarJson(`/api/levels?usuarioId=${id}`),
        buscarJson(`/usuarios/${id}/medalhas`),
        buscarJson(`/usuarios/${id}/ofensiva`),
    ]);

    if (resumo.status === "fulfilled") {
        preencherResumo(resumo.value, ofensiva.status === "fulfilled" ? ofensiva.value.maiorOfensiva : 0);
    }
    if (resumo.status === "fulfilled" && niveis.status === "fulfilled") {
        preencherCurso(resumo.value, niveis.value);
    }
    if (medalhas.status === "fulfilled") {
        preencherMedalhas(medalhas.value);
    } else {
        setTexto("medalhas", "Nenhuma conquista ainda.");
    }
}

carregarPerfil().catch(console.error);
