// Liga os jogos do desafio final ao backend. Os 4 jogos (nivel1.html ... nivel4.html) usam este arquivo.
//
// Como funciona:
//  - o nível do jogo vem do nome do arquivo (nivel2.html = nível 2);
//  - GET /api/levels?usuarioId= devolve os níveis; a lição com desafioFinal = true é onde o resultado é gravado;
//  - POST /api/progress?usuarioId= grava acertos/total. O XP é calculado no servidor e jogar de novo
//    só atualiza se o resultado melhorar (o servidor confere);
//  - o link "Voltar" aponta para a tela do nível (niveis/nivel.html?levelId=...).
//
// Nada aqui assume usuário 1: sem login, o jogo roda normal, só não salva.

(function () {
    const usuarioId = localStorage.getItem("userId");
    const ordem = (location.pathname.match(/nivel(\d+)\.html/) || [])[1];
    const levelIdDaUrl = new URLSearchParams(location.search).get("levelId");

    let descoberta = null;

    async function buscarJson(url) {
        const res = await fetch(url);
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
    }

    // Acha o nível deste jogo e a lição do desafio final dele (uma consulta só por página).
    function descobrir() {
        if (!descoberta) {
            descoberta = (async () => {
                if (!usuarioId) throw new Error("sem-login");
                const niveis = await buscarJson(`/api/levels?usuarioId=${usuarioId}`);
                const nivel = niveis.find((n) => String(n.ordem) === ordem);
                if (!nivel) throw new Error("sem-nivel");
                const licao = (nivel.licoes || []).find((l) => l.desafioFinal);
                if (!licao) throw new Error("sem-desafio");
                return { nivel, licao };
            })();
        }
        return descoberta;
    }

    // Grava o resultado. Devolve { salvo, texto } (o texto é pra mostrar na tela).
    async function registrar(resultado) {
        try {
            const { licao } = await descobrir();
            if (licao.bloqueada) {
                return { salvo: false, texto: "Conclua todas as lições do nível para registrar seu resultado no desafio final." };
            }
            const res = await fetch(`/api/progress?usuarioId=${usuarioId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    lessonId: licao.id,
                    totalAcertos: resultado.acertos,
                    totalPerguntas: resultado.total,
                }),
            });
            if (!res.ok) throw new Error("HTTP " + res.status);
            return { salvo: true, texto: "Resultado enviado! Seu melhor resultado fica salvo no perfil." };
        } catch (e) {
            if (e.message === "sem-login") {
                return { salvo: false, texto: "Entre na sua conta para salvar o resultado." };
            }
            console.error("Falha ao salvar o desafio final:", e);
            return { salvo: false, texto: "Não foi possível salvar o resultado agora." };
        }
    }

    // Atalho: mostra "Salvando..." no elemento e troca pelo resultado quando o servidor responder.
    async function registrarEm(idDoElemento, resultado) {
        const el = document.getElementById(idDoElemento);
        if (el) el.textContent = "Salvando resultado...";
        const r = await registrar(resultado);
        const alvo = document.getElementById(idDoElemento); // o jogo pode ter redesenhado a tela enquanto esperava
        if (alvo) {
            alvo.textContent = r.texto;
            alvo.classList.toggle("falhou", !r.salvo);
        }
        return r;
    }

    // Arrastar na área do jogo move a nave; tocar atira (é o que o texto de ajuda dos jogos promete).
    function controlarPorToque(canvas, largura, mover, atirar) {
        let ativo = false;
        const posicaoX = (e) => {
            const r = canvas.getBoundingClientRect();
            return ((e.clientX - r.left) / r.width) * largura;
        };
        canvas.addEventListener("pointerdown", (e) => {
            ativo = true;
            if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
            mover(posicaoX(e));
            atirar();
        });
        canvas.addEventListener("pointermove", (e) => {
            if (ativo) mover(posicaoX(e));
        });
        ["pointerup", "pointercancel", "lostpointercapture"].forEach((nome) =>
            canvas.addEventListener(nome, () => { ativo = false; }));
    }

    // Link "Voltar": vai para a tela do nível. Com ?levelId= na URL já aponta certo na hora;
    // sem ele, descobre pelo backend.
    function ligarVoltar() {
        const link = document.getElementById("voltar-nivel");
        if (!link) return;
        if (levelIdDaUrl) {
            link.href = `/niveis/nivel.html?levelId=${encodeURIComponent(levelIdDaUrl)}`;
            return;
        }
        descobrir()
            .then(({ nivel }) => { link.href = `/niveis/nivel.html?levelId=${nivel.id}`; })
            .catch(() => { /* fica no link padrão (home) */ });
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ligarVoltar);
    else ligarVoltar();

    window.DesafioFinal = { registrar, registrarEm, controlarPorToque };
})();
