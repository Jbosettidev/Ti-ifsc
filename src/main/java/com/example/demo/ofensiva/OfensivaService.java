package com.example.demo.ofensiva;

import com.example.demo.user.Usuario;
import com.example.demo.user.UsuarioRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.ZoneId;

@Service
public class OfensivaService {

    /** Fuso usado em tudo que é "dia" (ofensiva, progresso). Sem isso o servidor em UTC virava o dia às 21h. */
    public static final ZoneId ZONA = ZoneId.of("America/Sao_Paulo");

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Transactional
    public void registrarAtividade(Long usuarioId, ZoneId zoneId) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        LocalDate hoje = LocalDate.now(zoneId);
        LocalDate ultima = usuario.getUltimaAtividade();

        if (ultima == null) {
            // Primeira atividade do usuário
            usuario.setOfensivaAtual(1);
            usuario.setMaiorOfensiva(Math.max(1, usuario.getMaiorOfensiva()));
        } else if (ultima.equals(hoje)) {
            // Já registrou atividade hoje; não altera a ofensiva
            return;
        } else if (ultima.equals(hoje.minusDays(1))) {
            // Atividade em dias consecutivos
            usuario.setOfensivaAtual(usuario.getOfensivaAtual() + 1);
            usuario.setMaiorOfensiva(Math.max(usuario.getMaiorOfensiva(), usuario.getOfensivaAtual()));
        } else {
            // Passou mais de um dia; reinicia a ofensiva
            usuario.setOfensivaAtual(1);
        }

        usuario.setUltimaAtividade(hoje);
        usuarioRepository.save(usuario);
    }
}