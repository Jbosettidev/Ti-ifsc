package com.example.demo.user;

import com.example.demo.ofensiva.OfensivaDTO;
import com.example.demo.ofensiva.OfensivaService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.ZoneId;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/usuarios")
public class UsuarioController {

    private final UsuarioServices usuarioServices;

    public UsuarioController(UsuarioServices usuarioServices) {
        this.usuarioServices = usuarioServices;
    }

    @Autowired
    private OfensivaService ofensivaService;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private AvatarServices avatarServices;

    /** Tela de segurança: senha atual obrigatória; novaSenha e novoEmail são opcionais (pelo menos um). */
    public record AtualizarSegurancaRequest(String senha, String novaSenha, String novoEmail) {}

    /** Tela de exclusão: senha obrigatória; motivo e comentário são só para registro. */
    public record ExcluirContaRequest(String senha, String motivo, String comentario) {}

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Usuario criarUsuario(@Valid @RequestBody Usuario usuario) {
        return usuarioServices.salvar(usuario);
    }

    @GetMapping("/me")
    public Usuario meuUsuario(Authentication authentication) {
        return usuarioServices.buscarPorEmail(authentication.getName());
    }

    @GetMapping("/{id}")
    public Usuario buscarPorId(@PathVariable Long id, Authentication authentication) {
        return usuarioServices.buscarDoUsuario(id, authentication.getName());
    }

    @PatchMapping("/{id}")
    public Usuario atualizar(@PathVariable Long id, @RequestBody Usuario dados, Authentication authentication) {
        return usuarioServices.atualizarParcial(id, dados, authentication.getName());
    }

    @PatchMapping("/{id}/seguranca")
    public Usuario atualizarSeguranca(@PathVariable Long id,
                                      @RequestBody AtualizarSegurancaRequest req,
                                      Authentication authentication,
                                      HttpServletRequest request) {
        String emailAntigo = authentication.getName();
        Usuario usuario = usuarioServices.atualizarSeguranca(
                id, req.senha(), req.novaSenha(), req.novoEmail(), emailAntigo);

        // Credenciais mudaram: encerra a sessão para exigir novo login com os dados atualizados.
        boolean emailMudou = !usuario.getEmail().equalsIgnoreCase(emailAntigo);
        boolean senhaMudou = req.novaSenha() != null && !req.novaSenha().isBlank();
        if (emailMudou || senhaMudou) {
            encerrarSessao(request);
        }
        return usuario;
    }

    /** Foto de perfil: recebe o arquivo (campo "arquivo"), guarda no bucket e devolve o usuário atualizado. */
    @PostMapping(value = "/{id}/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Usuario> enviarAvatar(@PathVariable Long id,
                                                @RequestParam("arquivo") MultipartFile arquivo,
                                                Authentication authentication) {
        return ResponseEntity.ok(avatarServices.salvar(id, arquivo, authentication.getName()));
    }

    /** Devolve a imagem da foto de perfil (o <img> do perfil aponta direto para cá). */
    @GetMapping("/{id}/avatar")
    public ResponseEntity<byte[]> buscarAvatar(@PathVariable Long id, Authentication authentication) {
        AvatarServices.Avatar avatar = avatarServices.buscar(id, authentication.getName());
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(avatar.contentType()))
                // O endereço muda a cada foto nova (avatarChave), então pode ficar um tempo no cache do navegador.
                .cacheControl(CacheControl.maxAge(1, TimeUnit.HOURS).cachePrivate())
                .body(avatar.bytes());
    }

    @DeleteMapping("/{id}/avatar")
    public ResponseEntity<Void> removerAvatar(@PathVariable Long id, Authentication authentication) {
        avatarServices.remover(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletarUsuario(@PathVariable Long id,
                               @RequestBody ExcluirContaRequest req,
                               Authentication authentication,
                               HttpServletRequest request) {
        String chaveDaFoto = usuarioServices.buscarDoUsuario(id, authentication.getName()).getAvatarChave();
        usuarioServices.deletar(id, req.senha(), req.motivo(), req.comentario(), authentication.getName());
        avatarServices.apagarArquivo(chaveDaFoto); // só chega aqui se a senha estava certa e a conta foi apagada
        encerrarSessao(request); // a conta não existe mais, então a sessão também acaba
    }

    private void encerrarSessao(HttpServletRequest request) {
        SecurityContextHolder.clearContext();
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
    }

    @PostMapping("/{id}/atividade")
    public ResponseEntity<Void> registrarAtividade(@PathVariable Long id) {
        ofensivaService.registrarAtividade(id, ZoneId.of("America/Sao_Paulo"));
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{id}/ofensiva")
    public ResponseEntity<OfensivaDTO> consultarOfensiva(@PathVariable Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        OfensivaDTO dto = new OfensivaDTO(
                usuario.getOfensivaAtual(),
                usuario.getMaiorOfensiva(),
                usuario.getUltimaAtividade()
        );
        return ResponseEntity.ok(dto);
    }
}