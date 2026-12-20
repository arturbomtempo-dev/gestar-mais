# Gerenciamento de Enfermeira

## Cadastro de enfermeira

### 1. Leiaute sugerido

#### Etapa 1 - Dados Pessoais

![Wireframe](./images/req01/registration-step-1.png)

#### Etapa 2 - Local de Atendimento

![Wireframe](./images/req01/registration-step-2.png)

#### Etapa 3 - Dados de Acesso

![Wireframe](./images/req01/registration-step-3.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada a partir do menu principal do sistema, por meio da opção “Cadastrar Enfermeira”.
- **Destino:** após o cadastro bem-sucedido, o sistema redireciona o usuário para a tela de Login, onde a enfermeira poderá entrar no sistema com suas credenciais recém-criadas.

### 3. Campos

| Nº  | Nome             | Descrição                                                                 | Valores válidos | Formato                                  | Tipo    | Restrições                                                                        |
| --- | ---------------- | ------------------------------------------------------------------------- | --------------- | ---------------------------------------- | ------- | --------------------------------------------------------------------------------- |
| 1   | Imagem           | Imagem da enfermeira                                                      | -               | PNG, JPG, JPEG e WEBP                    | Arquivo | -                                                                                 |
| 2   | Nome             | Nome completo da enfermeira                                               | -               | -                                        | Texto   | Obrigatório, mínimo 3 caracteres                                                  |
| 3   | COREN            | Número do COREN da enfermeira                                             | -               | COREN-UF-XXXXX                           | Texto   | Obrigatório                                                                       |
| 4   | CPF              | CPF da enfermeira                                                         | -               | XXX.XXX.XXX-XX                           | Texto   | Obrigatório, único                                                                |
| 5   | Telefone         | Telefone de contato da enfermeira                                         | -               | (XX) XXXXX-XXXX                          | Texto   | Obrigatório                                                                       |
| 6   | CEP              | CEP do local em que a enfermeira atende                                   | -               | XXXXX-XX                                 | Texto   | Obrigatório                                                                       |
| 7   | Cidade           | Cidade em que a enfermeira atende                                         | -               | -                                        | Texto   | Obrigatório, mínimo 3 caracteres                                                  |
| 8   | Logradouro       | Logradouro em que a enfermeira atende                                     | -               | -                                        | Texto   | Obrigatório, mínimo 5 caracteres                                                  |
| 9   | Número           | Número do local em que a enfermeira atende                                | -               | -                                        | Texto   | Obrigatório, mínimo 1 caracter                                                    |
| 10  | Complemento      | Complemento do local em que a enfermeira atende (apartamento, bloco, etc) | -               | -                                        | Texto   | -                                                                                 |
| 11  | Bairro           | Bairro em que a enfermeira atende                                         | -               | -                                        | Texto   | Obrigatório, mínimo 3 caracteres                                                  |
| 12  | E-mail           | Endereço de e-mail de contato da enfermeira                               | -               | Possuir @ e . (formato de e-mail válido) | Texto   | Obrigatório, único                                                                |
| 13  | Confirmar e-mail | Confirmação do e-mail de contato da enfermeira                            | -               | Possuir @ e . (formato de e-mail válido) | Texto   | Obrigatório, ser igual ao e-mail                                                  |
| 14  | Senha            | Senha para a enfermeira acessar a plataforma                              | -               | -                                        | Texto   | Obrigatório, mínimo 8 caracteres, conter 1 número, 1 letra e 1 caractere especial |
| 15  | Confirmar senha  | Confirmação da senha escolhida pela enfermeira                            | -               | -                                        | Texto   | Obrigatório, ser igual à senha                                                    |

### 4. Comandos

| Nº  | Nome        | Ação                                                         | Restrições                             |
| --- | ----------- | ------------------------------------------------------------ | -------------------------------------- |
| 1   | Próximo     | Avança para próxima etapa                                    | Campos da etapa atual preenchidos      |
| 2   | Cadastrar   | Exibe mensagem de sucesso e redireciona para a tela de login | Todos os campos obrigatórios validados |
| 3   | Fazer login | Redireciona para a tela de login                             | Nenhuma                                |

---

## Edição de dados da enfermeira

### 1. Leiaute sugerido

![Wireframe](./images/req01/profile-edit.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** tela de perfil da enfermeira (opção “Editar Dados”).
- **Destino:** permanece na mesma tela após a ação, exibindo mensagem de sucesso ou erro, e atualizando os campos com os novos valores caso a operação seja bem-sucedida.

### 3. Campos

| Nº  | Nome        | Descrição                                                                 | Valores válidos | Formato                                  | Tipo    | Restrições                                                                        |
| --- | ----------- | ------------------------------------------------------------------------- | --------------- | ---------------------------------------- | ------- | --------------------------------------------------------------------------------- |
| 1   | Imagem      | Imagem da enfermeira                                                      | -               | PNG, JPG, JPEG e WEBP                    | Arquivo | -                                                                                 |
| 2   | Bio         | Texto falando sobre a profissional                                        | -               | -                                        | Texto   | -                                                                                 |
| 3   | Nome        | Nome completo da enfermeira                                               | -               | -                                        | Texto   | Obrigatório, mínimo 3 caracteres                                                  |
| 4   | COREN       | Número do COREN da enfermeira                                             | -               | COREN-UF-XXXXX                           | Texto   | Não editável                                                                      |
| 5   | CPF         | CPF da enfermeira                                                         | -               | XXX.XXX.XXX-XX                           | Texto   | Obrigatório, único                                                                |
| 6   | Telefone    | Telefone de contato da enfermeira                                         | -               | (XX) XXXXX-XXXX                          | Texto   | Obrigatório                                                                       |
| 7   | CEP         | CEP do local em que a enfermeira atende                                   | -               | XXXXX-XX                                 | Texto   | Obrigatório                                                                       |
| 8   | Cidade      | Cidade em que a enfermeira atende                                         | -               | -                                        | Texto   | Obrigatório, mínimo 3 caracteres                                                  |
| 9   | Logradouro  | Logradouro em que a enfermeira atende                                     | -               | -                                        | Texto   | Obrigatório, mínimo 5 caracteres                                                  |
| 10  | Número      | Número do local em que a enfermeira atende                                | -               | -                                        | Texto   | Obrigatório, mínimo 1 caracter                                                    |
| 11  | Complemento | Complemento do local em que a enfermeira atende (apartamento, bloco, etc) | -               | -                                        | Texto   | -                                                                                 |
| 12  | Bairro      | Bairro em que a enfermeira atende                                         | -               | -                                        | Texto   | Obrigatório, mínimo 3 caracteres                                                  |
| 13  | E-mail      | Endereço de e-mail de contato da enfermeira                               | -               | Possuir @ e . (formato de e-mail válido) | Texto   | Obrigatório, único                                                                |
| 14  | Senha       | Senha para a enfermeira acessar a plataforma                              | -               | -                                        | Texto   | Obrigatório, mínimo 8 caracteres, conter 1 número, 1 letra e 1 caractere especial |

### 4. Comandos

| Nº  | Nome           | Ação                                                        | Restrições                             |
| --- | -------------- | ----------------------------------------------------------- | -------------------------------------- |
| 1   | Atualizar      | Exibe mensagem de sucesso e atualiza os dados do formulário | Todos os campos obrigatórios validados |
| 2   | Excluir perfil | Abre o modal de exclusão de conta                           | Nenhum                                 |

---

## Exclusão de conta

### 1. Leiaute sugerido

![Wireframe](./images/req01/deletion.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** tela de edição de dados da enfermeira (opção “Excluir perfil”).
- **Destino:** após exclusão bem-sucedida, redireciona para a tela inicial; se cancelado, retorna à tela de edição.

### 3. Comandos

| Nº  | Nome           | Ação                                                        | Restrições |
| --- | -------------- | ----------------------------------------------------------- | ---------- |
| 1   | Excluir perfil | Exibe mensagem de sucesso e redireciona para a tela inicial | Nenhum     |
| 2   | Cancelar       | Redireciona para a tela de edição                           | Nenhum     |

## Perfil da Enfermeira

### 1. Leiaute sugerido

![Wireframe](./images/req01/profile.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** exibida automaticamente após o login bem-sucedido ou acessada pelo menu principal
- **Destino:** ao clicar em “Editar Dados”, redireciona para a tela de edição; ao clicar em "Selecionar horários”, abre um modal de gerenciamento de horários disponíveis.

### 3. Campos

| Nº  | Nome        | Descrição                                                                 | Valores válidos | Formato                                  | Tipo                   | Restrições   |
| --- | ----------- | ------------------------------------------------------------------------- | --------------- | ---------------------------------------- | ---------------------- | ------------ |
| 1   | Imagem      | Imagem da enfermeira                                                      | -               | PNG, JPG, JPEG e WEBP                    | Imagem de visualização | Não editável |
| 2   | Nome        | Nome completo da enfermeira                                               | -               | -                                        | Texto                  | Não editável |
| 3   | Bio         | Texto falando sobre a profissional                                        | -               | -                                        | Texto                  | Não editável |
| 4   | COREN       | Número do COREN da enfermeira                                             | -               | COREN-UF-XXXXX                           | Texto                  | Não editável |
| 5   | CPF         | CPF da enfermeira                                                         | -               | XXX.XXX.XXX-XX                           | Texto                  | Não editável |
| 6   | Telefone    | Telefone de contato da enfermeira                                         | -               | (XX) XXXXX-XXXX                          | Texto                  | Não editável |
| 7   | CEP         | CEP do local em que a enfermeira atende                                   | -               | XXXXX-XX                                 | Texto                  | Não editável |
| 8   | Cidade      | Cidade em que a enfermeira atende                                         | -               | -                                        | Texto                  | Não editável |
| 9   | Logradouro  | Logradouro em que a enfermeira atende                                     | -               | -                                        | Texto                  | Não editável |
| 10  | Número      | Número do local em que a enfermeira atende                                | -               | -                                        | Texto                  | Não editável |
| 11  | Complemento | Complemento do local em que a enfermeira atende (apartamento, bloco, etc) | -               | -                                        | Texto                  | Não editável |
| 12  | Bairro      | Bairro em que a enfermeira atende                                         | -               | -                                        | Texto                  | Não editável |
| 13  | E-mail      | Endereço de e-mail de contato da enfermeira                               | -               | Possuir @ e . (formato de e-mail válido) | Texto                  | Não editável |

### 4. Comandos

| Nº  | Nome                | Ação                                        | Restrições |
| --- | ------------------- | ------------------------------------------- | ---------- |
| 1   | Editar perfil       | Redireciona para a tela de edição dos dados | Nenhum     |
| 2   | Selecionar horários | Abre modal de gerenciamento de horários     | Nenhum     |
