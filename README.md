# SecureByte

### Web app de cibersegurança para adolescentes

O SecureByte é um aplicativo web responsivo que busca promover a conscientização sobre segurança digital por meio de conteúdos educativos, desafios interativos e gamificação.

O projeto tem como objetivo incentivar hábitos mais seguros na internet, abordando temas como senhas, golpes virtuais, phishing e privacidade digital.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Java](https://img.shields.io/badge/Java-21-orange)
![Spring%20Boot](https://img.shields.io/badge/Spring%20Boot-3.x-brightgreen)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-blue)

**Projeto acadêmico — Trabalho Integrador**

**Autores:**
- Antonio Roberto Curcino Filho
- Isadora Reginatto Pompermaier
- João Vitor Bosetti
- Kettlyn Tomkelski de Andrade
- Letycia Araldi
- Ynaiê Chiarello

**Instituição:** Instituto Federal de Santa Catarina (IFSC) — Câmpus Xanxerê.

---

## O que o projeto entrega

| Foco | O que o usuário leva |
|---|---|
| Hábitos seguros | Aprendizado de boas práticas digitais por níveis |
| Reconhecimento de riscos | Identificação de golpes, mensagens falsas e ameaças virtuais |
| Aprendizagem interativa | Atividades práticas, progresso e conquistas |

### Conteúdos abordados

| Tema | Objetivo |
|---|---|
| Senhas fortes e únicas | Incentivar a proteção das contas pessoais |
| Phishing e links suspeitos | Reconhecer tentativas de fraude |
| Engenharia social | Identificar manipulações e golpes virtuais |
| Privacidade digital | Incentivar o compartilhamento responsável de informações |
| Aplicativos e atualizações | Promover o uso seguro de softwares e dispositivos |

---

## Stack tecnológica

| Tecnologia | Aplicação no projeto |
|---|---|
| **Java 21** | Linguagem principal do backend |
| **Spring Boot** | Estruturação e execução da aplicação |
| **Spring Web** | Desenvolvimento dos endpoints e serviços REST |
| **Spring Data JPA** | Persistência e comunicação com o banco de dados |
| **PostgreSQL** | Armazenamento e gerenciamento dos dados |
| **HTML5** | Estrutura das páginas |
| **CSS3** | Estilização e responsividade da interface |
| **JavaScript** | Interatividade e funcionalidades do frontend |
| **Maven** | Gerenciamento de dependências e compilação |
| **Docker Compose** | Orquestração do ambiente de desenvolvimento |

---

## Requisitos

Antes de executar o projeto, tenha disponível:

- Git
- Docker e Docker Compose (opção 1).
- Java JDK 21 e Maven (opção 2).
- Acesso a uma instância PostgreSQL configurada.

## Configuração individual

Cada integrante deve configurar seu próprio ambiente de execução, utilizando suas próprias credenciais e os parâmetros necessários para conexão com o banco de dados.

Não utilize credenciais compartilhadas de outros integrantes.

---

## Opção 1 — Executar com Docker

Disponível para Linux e Windows, com Docker previamente configurado.

Clone o repositório:

```bash
git clone https://github.com/Jbosettidev/Ti-ifsc.git
cd Ti-ifsc
```

Configure seu ambiente e execute:

```bash
docker compose up --build
```

Para encerrar:

```bash
docker compose down
```

### Linux

Execute os comandos pelo terminal:

```bash
docker compose up --build
```

Caso necessário, utilize as permissões adequadas para executar comandos Docker.

### Windows

Execute os comandos pelo PowerShell ou terminal:

```powershell
docker compose up --build
```

Certifique-se de que o Docker esteja em execução antes de iniciar o projeto.

---

## Opção 2 — Executar sem Docker

Alternativa para desenvolvimento local e depuração.

**Requisitos:** Java 21, Maven e PostgreSQL configurado.

1. Clone o repositório e entre na pasta do projeto.
2. Configure as variáveis de ambiente necessárias para sua instalação.
3. Certifique-se de que o PostgreSQL esteja acessível e configurado.
4. Execute a aplicação:

Linux:

```bash
./mvnw spring-boot:run
```

Windows:

```powershell
.\mvnw.cmd spring-boot:run
```

Caso o projeto não possua o Maven Wrapper, utilize:

```bash
mvn spring-boot:run
```

---

## Acessando a aplicação

Após iniciar o projeto, acesse pelo navegador:

```text
http://localhost:8080
```

A porta poderá variar conforme a configuração da aplicação.

---

## Problemas comuns

| Problema | Possível solução |
|---|---|
| `docker: command not found` | Verifique a configuração do Docker e do terminal. |
| `permission denied` no Docker | Verifique as permissões do usuário no Linux. |
| `port is already allocated` | Verifique se outro processo está utilizando a porta. |
| `Connection refused` | Confira se o PostgreSQL está em execução e acessível. |
| `release version 21 not supported` | Verifique se o JDK 21 está configurado corretamente. |
| Erro de conexão com o banco | Confira os parâmetros de conexão configurados no ambiente. |

---

## Documentação

O trabalho acadêmico completo está disponível em PDF.

**Trabalho escrito:** `docs/securebyte-trabalho.pdf`

Para disponibilizá-lo no repositório, coloque o arquivo PDF nessa pasta, mantendo o nome indicado.

---

**SecureByte — Educação digital por meio da gamificação.**
