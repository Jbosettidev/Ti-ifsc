package com.example.demo.user;

import com.example.demo.excessoes.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.ResponseBytes;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.S3Exception;

import java.io.IOException;

/**
 * Classe nova: foto de perfil guardada no bucket do Supabase (o S3Client já existia no S3Config,
 * mas ninguém usava). Ficou separada do UsuarioServices porque aqui o dado vai para um
 * armazenamento externo, e no UsuarioServices vai para o banco.
 * No banco fica só a chave do arquivo (Usuario.avatarChave).
 */
@Service
public class AvatarServices {

    private static final long TAMANHO_MAXIMO = 2L * 1024 * 1024; // 2 MB

    /** Imagem já lida do bucket, pronta para o controller devolver. */
    public record Avatar(byte[] bytes, String contentType) {}

    private final S3Client s3Client;
    private final UsuarioServices usuarioServices;
    private final UsuarioRepository usuarioRepository;
    private final String bucket;

    public AvatarServices(S3Client s3Client,
                          UsuarioServices usuarioServices,
                          UsuarioRepository usuarioRepository,
                          @Value("${supabase.storage.bucket}") String bucket) {
        this.s3Client = s3Client;
        this.usuarioServices = usuarioServices;
        this.usuarioRepository = usuarioRepository;
        this.bucket = bucket;
    }

    /** Envia a foto para o bucket, aponta o usuário para ela e apaga a foto anterior. */
    public Usuario salvar(Long id, MultipartFile arquivo, String emailAutenticado) {
        Usuario usuario = usuarioServices.buscarDoUsuario(id, emailAutenticado);

        if (arquivo == null || arquivo.isEmpty()) {
            throw new IllegalArgumentException("Envie uma imagem");
        }
        if (arquivo.getSize() > TAMANHO_MAXIMO) {
            throw new IllegalArgumentException("A imagem deve ter no máximo 2 MB");
        }

        byte[] bytes;
        try {
            bytes = arquivo.getBytes();
        } catch (IOException e) {
            throw new IllegalArgumentException("Não foi possível ler a imagem");
        }

        // O tipo vem dos primeiros bytes do arquivo, não do Content-Type (que o navegador/cliente pode forjar).
        String tipo = detectarTipo(bytes);
        if (tipo == null) {
            throw new IllegalArgumentException("Formato inválido. Use PNG, JPG, WEBP ou GIF");
        }

        String chaveAntiga = usuario.getAvatarChave();
        // Chave nova a cada envio: o endereço muda e o navegador nunca mostra a foto antiga do cache.
        String chaveNova = "usuarios/" + id + "/avatar-" + System.currentTimeMillis() + "." + extensao(tipo);

        s3Client.putObject(
                PutObjectRequest.builder().bucket(bucket).key(chaveNova).contentType(tipo).build(),
                RequestBody.fromBytes(bytes));

        usuario.setAvatarChave(chaveNova);
        Usuario salvo = usuarioRepository.save(usuario);

        apagarSemFalhar(chaveAntiga);
        return salvo;
    }

    /** Lê a foto do usuário logado no bucket. 404 se ele não tem foto. */
    public Avatar buscar(Long id, String emailAutenticado) {
        Usuario usuario = usuarioServices.buscarDoUsuario(id, emailAutenticado);
        String chave = usuario.getAvatarChave();
        if (chave == null) {
            throw new ResourceNotFoundException("Usuário sem foto de perfil");
        }
        try {
            ResponseBytes<GetObjectResponse> objeto = s3Client.getObjectAsBytes(
                    GetObjectRequest.builder().bucket(bucket).key(chave).build());
            String tipo = objeto.response().contentType();
            return new Avatar(objeto.asByteArray(), tipo != null ? tipo : "image/jpeg");
        } catch (S3Exception e) {
            if (e.statusCode() == 404) {
                throw new ResourceNotFoundException("Foto de perfil não encontrada");
            }
            throw e;
        }
    }

    /** Remove a foto (bucket + banco); o perfil volta a mostrar a imagem padrão. */
    public void remover(Long id, String emailAutenticado) {
        Usuario usuario = usuarioServices.buscarDoUsuario(id, emailAutenticado);
        String chave = usuario.getAvatarChave();
        if (chave == null) {
            return;
        }
        usuario.setAvatarChave(null);
        usuarioRepository.save(usuario);
        apagarSemFalhar(chave);
    }

    /** Apaga um arquivo do bucket sem nunca lançar erro (usado ao trocar a foto e ao excluir a conta). */
    public void apagarArquivo(String chave) {
        apagarSemFalhar(chave);
    }

    // Apagar a foto velha é só limpeza: se falhar, o envio da nova não pode falhar junto.
    private void apagarSemFalhar(String chave) {
        if (chave == null) {
            return;
        }
        try {
            s3Client.deleteObject(DeleteObjectRequest.builder().bucket(bucket).key(chave).build());
        } catch (RuntimeException e) {
            System.err.println("Não foi possível apagar a foto antiga " + chave + ": " + e.getMessage());
        }
    }

    /** Reconhece PNG, JPEG, GIF e WEBP pelos bytes iniciais. Devolve null se não for nenhum deles. */
    static String detectarTipo(byte[] b) {
        if (b.length >= 8 && (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G'
                && b[4] == 0x0D && b[5] == 0x0A && b[6] == 0x1A && b[7] == 0x0A) {
            return "image/png";
        }
        if (b.length >= 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) {
            return "image/jpeg";
        }
        if (b.length >= 6 && b[0] == 'G' && b[1] == 'I' && b[2] == 'F' && b[3] == '8'
                && (b[4] == '7' || b[4] == '9') && b[5] == 'a') {
            return "image/gif";
        }
        if (b.length >= 12 && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F'
                && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') {
            return "image/webp";
        }
        return null;
    }

    private static String extensao(String tipo) {
        return switch (tipo) {
            case "image/png" -> "png";
            case "image/gif" -> "gif";
            case "image/webp" -> "webp";
            default -> "jpg";
        };
    }
}
