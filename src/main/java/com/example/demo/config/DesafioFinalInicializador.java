package com.example.demo.config;

import com.example.demo.model.Lesson;
import com.example.demo.model.Level;
import com.example.demo.repository.LessonRepository;
import com.example.demo.repository.LevelRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Objects;

/**
 * Classe nova: garante que cada nível que tem jogo (static/niveis/jogos/nivelN.html) tenha uma
 * Lesson marcada com desafioFinal = true. O jogo grava o resultado nessa lição pelo mesmo
 * POST /api/progress das outras lições, e com isso XP, medalhas e desbloqueio do próximo nível
 * funcionam sem endpoint novo. Roda no start e é idempotente (não duplica); fica em config
 * porque, como o MedalhaServices.criarMedalhasPadrao, só prepara dados que a aplicação precisa.
 */
@Component
@RequiredArgsConstructor
public class DesafioFinalInicializador implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DesafioFinalInicializador.class);
    private static final int XP_DESAFIO_FINAL = 100;

    private final LevelRepository levelRepository;
    private final LessonRepository lessonRepository;

    @Override
    public void run(ApplicationArguments args) {
        try {
            List<Lesson> todas = lessonRepository.findAll();
            for (Level nivel : levelRepository.findAll()) {
                if (nivel.getOrdem() == null || !existeJogo(nivel.getOrdem())) continue;

                List<Lesson> doNivel = todas.stream()
                        .filter(l -> l.getLevel() != null && Objects.equals(l.getLevel().getId(), nivel.getId()))
                        .toList();
                if (doNivel.stream().anyMatch(Lesson::isDesafioFinal)) continue;

                int proximaOrdem = doNivel.stream()
                        .map(Lesson::getOrdem)
                        .filter(Objects::nonNull)
                        .max(Integer::compare)
                        .orElse(0) + 1;

                Lesson desafio = new Lesson();
                desafio.setTitulo("Desafio final");
                desafio.setOrdem(proximaOrdem);
                desafio.setXpTotal(XP_DESAFIO_FINAL);
                desafio.setDesafioFinal(true);
                desafio.setLevel(nivel);
                lessonRepository.save(desafio);
                log.info("Desafio final criado para o nível {}", nivel.getOrdem());
            }
        } catch (RuntimeException e) {
            // Não derruba a aplicação: no pior caso o botão do desafio fica travado no front.
            log.warn("Não foi possível preparar os desafios finais: {}", e.getMessage());
        }
    }

    private boolean existeJogo(int ordemDoNivel) {
        return new ClassPathResource("static/niveis/jogos/nivel" + ordemDoNivel + ".html").exists();
    }
}
