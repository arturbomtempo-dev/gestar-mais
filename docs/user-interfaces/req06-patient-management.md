# Gerenciamento de Paciente

## Cadastro de paciente

### 1. Leiaute sugerido

#### Etapa 1 - Dados Pessoais

![Wireframe](./images/req06/registration-step-1.png)

#### Etapa 2 - Local de Residência

![Wireframe](./images/req06/registration-step-2.png)

#### Etapa 3 - Dados de Acesso

![Wireframe](./images/req06/registration-step-3.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada a partir do menu principal do sistema, por meio da opção “Cadastrar Paciente”.
- **Destino:** após o cadastro bem-sucedido, o sistema redireciona a usuária para a tela de Login, onde a paciente poderá entrar no sistema com suas credenciais recém-criadas.

### 3. Campos

| Nº  | Nome               | Descrição                                                           | Valores válidos | Formato                                  | Tipo    | Restrições                                                                        |
| --- | ------------------ | ------------------------------------------------------------------- | --------------- | ---------------------------------------- | ------- | --------------------------------------------------------------------------------- |
| 1   | Imagem             | Imagem da paciente                                                  | -               | PNG, JPG, JPEG e WEBP                    | Arquivo | -                                                                                 |
| 2   | Nome               | Nome completo da paciente                                           | -               | -                                        | Texto   | Obrigatório, mínimo 3 caracteres                                                  |
| 3   | Data de nascimento | Data de nascimento da paciente                                      | -               | DD/MM/AAAA                               | Data    | Obrigatório, anterior à data atual                                                |
| 4   | CPF                | CPF da paciente                                                     | -               | XXX.XXX.XXX-XX                           | Texto   | Obrigatório, único                                                                |
| 5   | Telefone           | Telefone de contato da paciente                                     | -               | (XX) XXXXX-XXXX                          | Texto   | Obrigatório                                                                       |
| 6   | CEP                | CEP do local onde a paciente mora                                   | -               | XXXXX-XX                                 | Texto   | Obrigatório                                                                       |
| 7   | Cidade             | Cidade onde a paciente mora                                         | -               | -                                        | Texto   | Obrigatório, mínimo 3 caracteres                                                  |
| 8   | Logradouro         | Logradouro onde a paciente mora                                     | -               | -                                        | Texto   | Obrigatório, mínimo 5 caracteres                                                  |
| 9   | Número             | Número do local onde a paciente mora                                | -               | -                                        | Texto   | Obrigatório, mínimo 1 caracter                                                    |
| 10  | Complemento        | Complemento do local onde a paciente mora (apartamento, bloco, etc) | -               | -                                        | Texto   | -                                                                                 |
| 11  | Bairro             | Bairro onde a paciente mora                                         | -               | -                                        | Texto   | Obrigatório, mínimo 3 caracteres                                                  |
| 12  | E-mail             | Endereço de e-mail de contato da paciente                           | -               | Possuir @ e . (formato de e-mail válido) | Texto   | Obrigatório, único                                                                |
| 13  | Confirmar e-mail   | Confirmação do e-mail de contato da paciente                        | -               | Possuir @ e . (formato de e-mail válido) | Texto   | Obrigatório, ser igual ao e-mail                                                  |
| 14  | Senha              | Senha para a paciente acessar a plataforma                          | -               | -                                        | Texto   | Obrigatório, mínimo 8 caracteres, conter 1 número, 1 letra e 1 caractere especial |
| 15  | Confirmar senha    | Confirmação da senha escolhida pela paciente                        | -               | -                                        | Texto   | Obrigatório, ser igual à senha                                                    |

### 4. Comandos

| Nº  | Nome        | Ação                                                         | Restrições                             |
| --- | ----------- | ------------------------------------------------------------ | -------------------------------------- |
| 1   | Próximo     | Avança para próxima etapa                                    | Campos da etapa atual preenchidos      |
| 2   | Cadastrar   | Exibe mensagem de sucesso e redireciona para a tela de login | Todos os campos obrigatórios validados |
| 3   | Fazer login | Redireciona para a tela de login                             | Nenhuma                                |

---

## Edição de dados da paciente

### 1. Leiaute sugerido

![Wireframe](./images/req06/profile-edit.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** tela de perfil da paciente (opção “Editar Dados”).
- **Destino:** permanece na mesma tela após a ação, exibindo mensagem de sucesso ou erro, e atualizando os campos com os novos valores caso a operação seja bem-sucedida.

### 3. Campos

| Nº  | Nome               | Descrição                                                           | Valores válidos | Formato                                  | Tipo    | Restrições                                                                        |
| --- | ------------------ | ------------------------------------------------------------------- | --------------- | ---------------------------------------- | ------- | --------------------------------------------------------------------------------- |
| 1   | Imagem             | Imagem da paciente                                                  | -               | PNG, JPG, JPEG e WEBP                    | Arquivo | -                                                                                 |
| 2   | Nome               | Nome completo da paciente                                           | -               | -                                        | Texto   | Obrigatório, mínimo 3 caracteres                                                  |
| 3   | Data de nascimento | Data de nascimento da paciente                                      | -               | DD/MM/AAAA                               | Data    | Obrigatório, anterior à data atual                                                |
| 4   | CPF                | CPF da paciente                                                     | -               | XXX.XXX.XXX-XX                           | Texto   | Obrigatório, único                                                                |
| 5   | Telefone           | Telefone de contato da paciente                                     | -               | (XX) XXXXX-XXXX                          | Texto   | Obrigatório                                                                       |
| 6   | CEP                | CEP do local onde a paciente mora                                   | -               | XXXXX-XX                                 | Texto   | Obrigatório                                                                       |
| 7   | Cidade             | Cidade onde a paciente mora                                         | -               | -                                        | Texto   | Obrigatório, mínimo 3 caracteres                                                  |
| 8   | Logradouro         | Logradouro onde a paciente mora                                     | -               | -                                        | Texto   | Obrigatório, mínimo 5 caracteres                                                  |
| 9   | Número             | Número do local onde a paciente mora                                | -               | -                                        | Texto   | Obrigatório, mínimo 1 caracter                                                    |
| 10  | Complemento        | Complemento do local onde a paciente mora (apartamento, bloco, etc) | -               | -                                        | Texto   | -                                                                                 |
| 11  | Bairro             | Bairro onde a paciente mora                                         | -               | -                                        | Texto   | Obrigatório, mínimo 3 caracteres                                                  |
| 12  | E-mail             | Endereço de e-mail de contato da paciente                           | -               | Possuir @ e . (formato de e-mail válido) | Texto   | Obrigatório, único                                                                |
| 13  | Senha              | Senha para a paciente acessar a plataforma                          | -               | -                                        | Texto   | Obrigatório, mínimo 8 caracteres, conter 1 número, 1 letra e 1 caractere especial |

### 4. Comandos

| Nº  | Nome           | Ação                                                        | Restrições                             |
| --- | -------------- | ----------------------------------------------------------- | -------------------------------------- |
| 1   | Atualizar      | Exibe mensagem de sucesso e atualiza os dados do formulário | Todos os campos obrigatórios validados |
| 2   | Excluir perfil | Abre o modal de exclusão de conta                           | Nenhum                                 |

---

## Exclusão de conta

### 1. Leiaute sugerido

![Wireframe](./images/req06/deletion.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** tela de edição de dados da paciente (opção “Excluir perfil”).
- **Destino:** após exclusão bem-sucedida, redireciona para a tela inicial; se cancelado, retorna à tela de edição.

### 3. Comandos

| Nº  | Nome           | Ação                                                        | Restrições |
| --- | -------------- | ----------------------------------------------------------- | ---------- |
| 1   | Excluir perfil | Exibe mensagem de sucesso e redireciona para a tela inicial | Nenhum     |
| 2   | Cancelar       | Redireciona para a tela de edição                           | Nenhum     |

## Perfil da Paciente

### 1. Leiaute sugerido

![Wireframe](./images/req06/profile.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** exibida automaticamente após o login bem-sucedido ou acessada pelo menu principal
- **Destino:** ao clicar em “Editar Dados”, redireciona para a tela de edição

### 3. Campos

| Nº  | Nome               | Descrição                                                               | Valores válidos | Formato                                  | Tipo   | Restrições   |
| --- | ------------------ | ----------------------------------------------------------------------- | --------------- | ---------------------------------------- | ------ | ------------ |
| 1   | Imagem             | Imagem da paciente                                                      | -               | Exibição                                 | Imagem | Não editável |
| 2   | Nome               | Nome completo da paciente                                               | -               | -                                        | Texto  | Não editável |
| 3   | Data de Nascimento | Data de nascimento da paciente                                          | -               | DD/MM/AAAA                               | Texto  | Não editável |
| 4   | CPF                | CPF da paciente                                                         | -               | XXX.XXX.XXX-XX                           | Texto  | Não editável |
| 5   | Telefone           | Telefone de contato da paciente                                         | -               | (XX) XXXXX-XXXX                          | Texto  | Não editável |
| 6   | CEP                | CEP do local em que a paciente reside                                   | -               | XXXXX-XX                                 | Texto  | Não editável |
| 7   | Cidade             | Cidade em que a paciente reside                                         | -               | -                                        | Texto  | Não editável |
| 8   | Logradouro         | Logradouro em que a paciente reside                                     | -               | -                                        | Texto  | Não editável |
| 9   | Número             | Número do local em que a paciente reside                                | -               | -                                        | Texto  | Não editável |
| 10  | Complemento        | Complemento do local em que a paciente reside (apartamento, bloco, etc) | -               | -                                        | Texto  | Não editável |
| 11  | Bairro             | Bairro em que a paciente reside                                         | -               | -                                        | Texto  | Não editável |
| 12  | E-mail             | Endereço de e-mail de contato da paciente                               | -               | Possuir @ e . (formato de e-mail válido) | Texto  | Não editável |

### 4. Comandos

| Nº  | Nome          | Ação                                        | Restrições |
| --- | ------------- | ------------------------------------------- | ---------- |
| 1   | Editar perfil | Redireciona para a tela de edição dos dados | Nenhum     |
