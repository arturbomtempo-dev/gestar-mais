# Gerenciamento de Paciente pela Enfermeira

### 1. Leiaute sugerido

#### Etapa 1

![Wireframe](./images/req25/registration-step-1.png)

#### Etapa 2

![Wireframe](./images/req25/registration-step-2.png)

#### Etapa 3

![Wireframe](./images/req25/registration-step-3.png)

#### Cadastro concluído

![Wireframe](./images/req25/registration-success.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada a partir do perfil da enfermeira logada no sistema, pela opção “Cadastrar Paciente”. Utilizada quando a enfermeira, a partir de seu perfil, realiza o cadastro de uma paciente, por exemplo, quando a paciente tem dificuldade para acessar a plataforma sozinha e precisa de auxílio.
- **Destino:** ao concluir o cadastro, o sistema exibe uma mensagem de sucesso indicando que a paciente foi cadastrada com sucesso.

### 3. Campos

| Nº  | Nome               | Descrição                                                           | Valores válidos | Formato                                  | Tipo  | Restrições                                                                        |
| --- | ------------------ | ------------------------------------------------------------------- | --------------- | ---------------------------------------- | ----- | --------------------------------------------------------------------------------- |
| 1   | Nome               | Nome completo da paciente                                           | -               | -                                        | Texto | Obrigatório, mínimo 3 caracteres                                                  |
| 2   | Data de nascimento | Data de nascimento da paciente                                      | -               | DD/MM/AAAA                               | Data  | Obrigatório, anterior à data atual                                                |
| 3   | CPF                | CPF da paciente                                                     | -               | XXX.XXX.XXX-XX                           | Texto | Obrigatório, único                                                                |
| 4   | Telefone           | Telefone de contato da paciente                                     | -               | (XX) XXXXX-XXXX                          | Texto | Obrigatório                                                                       |
| 5   | CEP                | CEP do local onde a paciente mora                                   | -               | XXXXX-XX                                 | Texto | Obrigatório                                                                       |
| 6   | Cidade             | Cidade onde a paciente mora                                         | -               | -                                        | Texto | Obrigatório, mínimo 3 caracteres                                                  |
| 7   | Endereço           | Logradouro onde a paciente mora                                     | -               | -                                        | Texto | Obrigatório, mínimo 5 caracteres                                                  |
| 8   | Número             | Número do local onde a paciente mora                                | -               | -                                        | Texto | Obrigatório, mínimo 1 caracter                                                    |
| 9   | Complemento        | Complemento do local onde a paciente mora (apartamento, bloco, etc) | -               | -                                        | Texto | -                                                                                 |
| 10  | Bairro             | Bairro onde a paciente mora                                         | -               | -                                        | Texto | Obrigatório, mínimo 3 caracteres                                                  |
| 11  | E-mail             | Endereço de e-mail de contato da paciente                           | -               | Possuir @ e . (formato de e-mail válido) | Texto | Obrigatório, único                                                                |
| 12  | Confirmar e-mail   | Confirmação do e-mail de contato da paciente                        | -               | Possuir @ e . (formato de e-mail válido) | Texto | Obrigatório, ser igual ao e-mail                                                  |
| 13  | Senha              | Senha para a paciente acessar a plataforma                          | -               | -                                        | Texto | Obrigatório, mínimo 8 caracteres, conter 1 número, 1 letra e 1 caractere especial |
| 14  | Confirmar senha    | Confirmação da senha escolhida pela paciente                        | -               | -                                        | Texto | Obrigatório, ser igual à senha                                                    |

### 4. Comandos

| Nº  | Nome               | Ação                                                         | Restrições                             |
| --- | ------------------ | ------------------------------------------------------------ | -------------------------------------- |
| 1   | Próximo            | Avança para próxima etapa                                    | Campos da etapa atual preenchidos      |
| 2   | Cadastrar paciente | Exibe mensagem de sucesso e redireciona para a tela de login | Todos os campos obrigatórios validados |
