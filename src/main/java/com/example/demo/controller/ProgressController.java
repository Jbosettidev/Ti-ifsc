package com.example.demo.controller;

import com.example.demo.dto.ProgressRequestDTO;
import com.example.demo.excessoes.ResourceNotFoundException;
import com.example.demo.medalha.MedalhaServices;
import com.example.demo.ofensiva.OfensivaService;
import com.example.demo.model.Lesson;
import com.example.demo.model.Level;
import com.example.demo.repository.LessonRepository;
import com.example.demo.repository.LevelRepository;
import com.example.demo.user.UserLessonProgress;
import com.example.demo.user.UserLessonProgressRepository;
import com.example.demo.user.Usuario;
import com.example.demo.user.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/progress")
@RequiredArgsConstructor
public class ProgressController {

    private final UserLessonProgressRepository progressoRepository;
    private final LessonRepository lessonRepository;
    private final LevelRepository levelRepository;
    private final UsuarioRepository usuarioRepository;
    private final MedalhaServices medalhaServices;
    private final OfensivaService ofensivaService;

    /** Resumo do desempenho do usuário; a tela de conquistas usa para mostrar o % de acertos. */
    public record ResumoProgressoResponse(int licoesConcluidas, int totalAcertos, int totalPerguntas, int ofensiva) {}
    @GetMapping
    public ResponseEntity<ResumoProgressoResponse> resumirProgresso(@RequestParam(defaultValue = "1") Long usuarioId) {
        List<UserLessonProgress> concluidas = progressoRepository.findByUsuario_Id(usuarioId);
        int acertos = concluidas.stream()
                .mapToInt(p -> p.getTotalAcertos() == null ? 0 : p.getTotalAcertos()).sum();
        int perguntas = concluidas.stream()
                .mapToInt(p -> p.getTotalPerguntas() == null ? 0 : p.getTotalPerguntas()).sum();
        int ofensiva = medalhaServices.calcularOfensiva(usuarioId);
        return ResponseEntity.ok(new ResumoProgressoResponse(concluidas.size(), acertos, perguntas, ofensiva));    
    }

    // usuarioId com padrão 1 só até o front mandar o usuário logado.
    @PostMapping
    public ResponseEntity<Void> salvarProgresso(@RequestBody ProgressRequestDTO dto,
                                                @RequestParam(defaultValue = "1") Long usuarioId) {

        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado"));
        Lesson licao = lessonRepository.findById(dto.getLessonId())
                .orElseThrow(() -> new ResourceNotFoundException("Lição não encontrada"));

        if (licao.isDesafioFinal()) {
            // Desafio final (jogo): pode ser jogado de novo, mas só grava se o resultado melhorar.
            int total = dto.getTotalPerguntas() == null ? 0 : Math.max(0, dto.getTotalPerguntas());
            int acertos = dto.getTotalAcertos() == null ? 0 : Math.max(0, Math.min(dto.getTotalAcertos(), total));
            if (!salvarDesafioFinal(usuario, licao, acertos, total)) {
                return ResponseEntity.ok().build();
            }
            medalhaServices.avaliarMedalhaDeJogoFinal(usuarioId, acertos, total);
        } else {
            // Lição já concluída: é só revisão, não grava de novo nem soma XP.
            if (progressoRepository.existsByUsuario_IdAndLessonId(usuarioId, licao.getId())) {
                return ResponseEntity.ok().build();
            }
            gravarProgresso(usuario, licao, dto.getXpGanho(), dto.getTotalAcertos(), dto.getTotalPerguntas());
        }

        // Fez atividade hoje: atualiza ofensiva guardada no usuário (maior ofensiva, última atividade).
        ofensivaService.registrarAtividade(usuarioId, OfensivaService.ZONA);

        // Medalhas
        medalhaServices.avaliarPrimeiraMissao(usuarioId);
        medalhaServices.avaliarOfensiva(usuarioId);
        avaliarSeNivelFoiCompletado(usuarioId, licao);

        return ResponseEntity.ok().build();
    }

    /** Grava o resultado da lição e soma o XP no total do usuário (o perfil lê usuario.xpTotal). */
    private void gravarProgresso(Usuario usuario, Lesson licao, Integer xp, Integer acertos, Integer perguntas) {
        UserLessonProgress progresso = new UserLessonProgress();
        progresso.setUsuario(usuario);
        progresso.setLessonId(licao.getId());
        progresso.setXpGanho(xp);
        progresso.setTotalAcertos(acertos);
        progresso.setTotalPerguntas(perguntas);
        progresso.setConcluidoEm(LocalDateTime.now(OfensivaService.ZONA));
        progressoRepository.save(progresso);

        usuario.setXpTotal(usuario.getXpTotal() + (xp == null ? 0 : xp));
        usuarioRepository.save(usuario);
    }

    /**
     * Desafio final: a primeira vez grava; nas próximas só atualiza se o aproveitamento for maior
     * (e soma apenas a diferença de XP, então jogar de novo não rende XP em dobro).
     * O XP é calculado aqui, proporcional aos acertos, e não vem do navegador.
     * Retorna true se gravou algo.
     */
    private boolean salvarDesafioFinal(Usuario usuario, Lesson licao, int acertos, int total) {
        if (total <= 0) return false; // resultado inválido

        int xpDoDesafio = licao.getXpTotal() == null ? 0 : licao.getXpTotal();
        int xp = Math.round(xpDoDesafio * acertos / (float) total);

        UserLessonProgress anterior = progressoRepository
                .findTopByUsuario_IdAndLessonIdOrderByConcluidoEmDesc(usuario.getId(), licao.getId());
        if (anterior == null) {
            gravarProgresso(usuario, licao, xp, acertos, total);
            return true;
        }

        double novoAproveitamento = acertos * 100.0 / total;
        if (novoAproveitamento <= anterior.calcularAproveitamento()) return false; // não melhorou

        int xpAnterior = anterior.getXpGanho() == null ? 0 : anterior.getXpGanho();
        anterior.setXpGanho(xp);
        anterior.setTotalAcertos(acertos);
        anterior.setTotalPerguntas(total);
        anterior.setConcluidoEm(LocalDateTime.now(OfensivaService.ZONA));
        progressoRepository.save(anterior);

        usuario.setXpTotal(usuario.getXpTotal() + Math.max(0, xp - xpAnterior));
        usuarioRepository.save(usuario);
        return true;
    }

    private void avaliarSeNivelFoiCompletado(Long usuarioId, Lesson licaoConcluida) {
        Level nivel = licaoConcluida.getLevel();
        if (nivel == null) return;

        boolean nivelCompleto = nivel.getLicoes().stream()
                .allMatch(l -> progressoRepository.existsByUsuario_IdAndLessonId(usuarioId, l.getId()));
        if (!nivelCompleto) return;

        List<UserLessonProgress> progressosDoNivel = nivel.getLicoes().stream()
                .map(l -> progressoRepository.findTopByUsuario_IdAndLessonIdOrderByConcluidoEmDesc(usuarioId, l.getId()))
                .collect(Collectors.toList());
        medalhaServices.avaliarMedalhasDeNivel(usuarioId, progressosDoNivel);

        Level ultimoNivel = levelRepository.findTopByOrderByOrdemDesc();
        if (nivel.getOrdem().equals(ultimoNivel.getOrdem())) {
            medalhaServices.avaliarMedalhaDeCurso(usuarioId);
        }
    }
}