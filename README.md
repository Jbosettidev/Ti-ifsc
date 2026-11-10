# SecureByte

### Web app de cibersegurança para adolescentes

Aprenda o **básico que importa** na internet: senhas, golpes, phishing e privacidade, em um só lugar.

> Projeto acadêmico (**Trabalho Integrador**). Linguagem acessível para jovens, focada no básico da segurança digital.

---

## O que o projeto entrega

| Foco | O que o usuário leva |
| ---- | -------------------- |
| 🎯 | **Hábitos seguros** de forma simples e por **níveis** |
| 🛡️ | Reconhecer **riscos comuns** (mensagens falsas, urgência falsa, clonagem de perfil) |
| 🎮 | **Atividades práticas** + **progresso** e **conquistas** |

| Tema | Por que importa |
| ---- | --------------- |
| 🔑 Senhas fortes e únicas | Menos contas comprometidas em cadeia |
| 🪝 Phishing e links suspeitos | Vetor muito comum em e-mail e redes |
| ⏱️ Urgência e "golpe do parente" | Engenharia social que mira jovens |
| 🔒 Privacidade e o que não postar | Menos exposição a abuso online |
| 📲 Apps oficiais e atualizações | Menos malware e apps falsos |

---

## Stack

- **Backend:** Java 21 + Spring Boot (Web MVC, JPA, validação), API REST
- **Banco:** PostgreSQL (Supabase na nuvem **ou** container local via Docker)
- **Frontend:** HTML/CSS estático servido pelo Spring Boot

---

## Antes de rodar: configurar o `.env`

O projeto lê as credenciais de variáveis de ambiente. Cada pessoa precisa criar o próprio `.env` com as **suas próprias credenciais** (banco de dados e storage).

1. Copie o arquivo de exemplo:

   | Sistema | Comando |
   | ------- | ------- |
   | Linux / macOS | `cp .env.example .env` |
   | Windows (PowerShell) | `Copy-Item .env.example .env` |
   | Windows (CMD) | `copy .env.example .env` |

2. Abra o `.env` e troque os placeholders (`<senha-do-banco>`, `<secret-key-s3>` etc.) pelas **suas próprias credenciais**. Crie um projeto no Supabase (ou use um PostgreSQL local) e gere suas chaves de acesso. Não use credenciais de outra pessoa.

---

## Opção 1: Rodar com Docker (recomendado)

Funciona igual em qualquer sistema. Só precisa do Docker e do projeto clonado.

```bash
git clone https://github.com/Jbosettidev/Ti-ifsc.git
cd Ti-ifsc
# configure o .env (seção acima)
docker compose up --build
```

Para parar:

```bash
docker compose down
```

### Instalando o Docker em cada sistema

#### 🪟 Windows

1. Instale o [Docker Desktop](https://www.docker.com/products/docker-desktop/).
2. Durante a instalação, mantenha a opção **WSL 2** marcada.
3. Abra o Docker Desktop e espere o status ficar **Running**.
4. Rode os comandos no **PowerShell** ou no terminal do WSL.

> Se der erro de virtualização, ative **Virtualization (VT-x / SVM)** na BIOS.

#### 🍎 macOS

1. Instale o [Docker Desktop](https://www.docker.com/products/docker-desktop/) (versão Apple Silicon ou Intel, conforme seu Mac).
2. Abra o app e espere o status **Running**.
3. Rode os comandos no **Terminal**.

Ou via Homebrew:

```bash
brew install --cask docker
```

#### 🐧 Linux

**Fedora:**

```bash
sudo dnf install docker docker-compose-plugin -y
sudo systemctl enable --now docker
sudo usermod -aG docker $USER      # depois, faça logout/login
```

**Ubuntu / Debian:**

```bash
sudo apt update
sudo apt install docker.io docker-compose-v2 -y
sudo systemctl enable --now docker
sudo usermod -aG docker $USER      # depois, faça logout/login
```

Teste com:

```bash
docker --version
docker compose version
```

---

## Opção 2: Rodar sem Docker (Java + Maven)

Útil para desenvolver e depurar. Requer **Java 21** e um banco PostgreSQL acessível (Supabase ou local).

### 1. Instale o Java 21 e o Maven

#### 🪟 Windows

```powershell
winget install EclipseAdoptium.Temurin.21.JDK
winget install Apache.Maven
```

Feche e abra o terminal depois da instalação.

#### 🍎 macOS

```bash
brew install openjdk@21 maven
```

#### 🐧 Linux

**Fedora:**

```bash
sudo dnf install java-21-openjdk-devel maven -y
```

**Ubuntu / Debian:**

```bash
sudo apt install openjdk-21-jdk maven -y
```

Confirme:

```bash
java -version      # deve mostrar 21
mvn -version
```

### 2. Carregue as variáveis do `.env` e rode

O Spring Boot não lê o `.env` sozinho, então exporte as variáveis antes de iniciar.

#### 🐧 Linux / 🍎 macOS

```bash
set -a
source .env
set +a
mvn spring-boot:run
```

#### 🪟 Windows (PowerShell)

```powershell
Get-Content .env | ForEach-Object {
  if ($_ -match '^\s*([^#=]+)=(.*)$') {
    [Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim(), 'Process')
  }
}
mvn spring-boot:run
```

Se o repositório tiver o wrapper do Maven, pode usar `./mvnw spring-boot:run` (Linux/macOS) ou `.\mvnw.cmd spring-boot:run` (Windows) no lugar de `mvn`.

### 3. Gerar o `.jar` (opcional)

```bash
mvn clean package -DskipTests
java -jar target/*.jar
```

---

## Acessando a aplicação

Com tudo rodando, abra no navegador:

```
http://localhost:8080
```

> Se você configurou outra porta (`server.port` ou `SERVER_PORT`), use a sua.

---

## Supabase (banco)

> ⚠️ Projetos gratuitos no Supabase **pausam após inatividade**. Se a API não conectar, acesse o painel do Supabase e retome o projeto.

---

## Problemas comuns

| Problema | Solução |
| -------- | ------- |
| `docker: command not found` | Docker não instalado ou terminal aberto antes da instalação. Reabra o terminal. |
| `permission denied` no Docker (Linux) | Rode `sudo usermod -aG docker $USER` e faça logout/login. |
| `port is already allocated` | Outra coisa usa a porta. Pare o processo ou mude a porta no `docker-compose.yml`. |
| `Connection refused` / timeout no banco | Projeto do Supabase pausado, ou credenciais erradas no `.env`. |
| `release version 21 not supported` | Java antigo. Instale o JDK 21 e confira com `java -version`. |
| App sobe mas dá erro de variável nula | `.env` não foi carregado. Refaça o passo de exportar as variáveis. |

---

## Segurança

- Cada pessoa usa o próprio `.env`, com as **suas próprias credenciais**.
- O `.env.example` traz apenas placeholders, sem valores reais.