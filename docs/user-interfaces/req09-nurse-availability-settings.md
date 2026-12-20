# Configuração de Horários de atendimento

## Perfil da enfermeira

### 1. Leiaute sugerido

![Wireframe](./images/req09/profile.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** exibida automaticamente após o login bem-sucedido ou acessada pelo menu principal
- **Destino:** ao clicar em “Editar Dados”, redireciona para a tela de edição; ao clicar em "Selecionar horários”, abre um modal de gerenciamento de horários disponíveis.

### 3. Campos

| Nº  | Nome        | Descrição                                                                 | Valores válidos | Formato                                  | Tipo                   | Restrições   |
| --- | ----------- | ------------------------------------------------------------------------- | --------------- | ---------------------------------------- | ---------------------- | ------------ |
| 1   | Imagem      | Imagem da enfermeira                                                      | -               | PNG, JPG, JPEG e WEBP                    | Imagem de visualização | Não editável |
| 2   | Nome        | Nome completo da enfermeira                                               | -               | -                                        | Texto                  | Não editável |
| 3   | COREN       | Número do COREN da enfermeira                                             | -               | COREN-UF-XXXXX                           | Texto                  | Não editável |
| 4   | CPF         | CPF da enfermeira                                                         | -               | XXX.XXX.XXX-XX                           | Texto                  | Não editável |
| 5   | Telefone    | Telefone de contato da enfermeira                                         | -               | (XX) XXXXX-XXXX                          | Texto                  | Não editável |
| 6   | CEP         | CEP do local em que a enfermeira atende                                   | -               | XXXXX-XXX                                | Texto                  | Não editável |
| 7   | Cidade      | Cidade em que a enfermeira atende                                         | -               | -                                        | Texto                  | Não editável |
| 8   | Logradouro  | Logradouro em que a enfermeira atende                                     | -               | -                                        | Texto                  | Não editável |
| 9   | Número      | Número do local em que a enfermeira atende                                | -               | -                                        | Texto                  | Não editável |
| 10  | Complemento | Complemento do local em que a enfermeira atende (apartamento, bloco, etc) | -               | -                                        | Texto                  | Não editável |
| 11  | Bairro      | Bairro em que a enfermeira atende                                         | -               | -                                        | Texto                  | Não editável |
| 12  | E-mail      | Endereço de e-mail de contato da enfermeira                               | -               | Possuir @ e . (formato de e-mail válido) | Texto                  | Não editável |

### 4. Comandos

| Nº  | Nome                | Ação                                        | Restrições |
| --- | ------------------- | ------------------------------------------- | ---------- |
| 1   | Editar perfil       | Redireciona para a tela de edição dos dados | Nenhuma    |
| 2   | Selecionar horários | Abre modal de gerenciamento de horários     | Nenhuma    |

---

## Gerenciamento de horários de atendimento

### 1. Leiaute sugerido

![Wireframe](./images/req09/manage.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** após login e acesso à página de perfil da enfermeira, ao clicar no botão "Selecionar horários".
- **Destino:** um modal é aberto para configuração dos horários de atendimento; após configurar, a enfermeira pode fechar o modal.

### 3. Campos

| Nº  | Nome           | Descrição                                           | Valores válidos                         | Formato | Tipo     | Restrições                                  |
| --- | -------------- | --------------------------------------------------- | --------------------------------------- | ------- | -------- | ------------------------------------------- |
| 1   | Horário Início | Horário de início do atendimento                    | 00:00 a 23:59                           | HH:mm   | Horário  | Obrigatório, válido                         |
| 2   | Horário Fim    | Horário de término do atendimento                   | 00:00 a 23:59                           | HH:mm   | Horário  | Obrigatório, posterior ao horário de início |
| 3   | Status         | Indica se o horário está habilitado ou desabilitado | Habilitado (true), Desabilitado (false) | -       | Booleano | -                                           |

### 4. Comandos

| Nº  | Nome                  | Ação                                                                                                   | Restrições |
| --- | --------------------- | ------------------------------------------------------------------------------------------------------ | ---------- |
| 1   | Adicionar Horário     | Adiciona uma nova linha para configuração de horário                                                   | Nenhuma    |
| 2   | Habilitar/Desabilitar | Alterna o status do horário entre habilitado e desabilitado                                            | Nenhuma    |
| 3   | Excluir Horário       | Remove a linha de horário selecionada                                                                  | Nenhuma    |
| 4   | Cancelar              | Fecha o modal, redirecionando para a tela de perfil                                                    | Nenhuma    |
| 5   | Salvar                | Salva os dados de horários de atendimento da enfermeira no sistema e redireciona para a tela de perfil | Nenhuma    |
| 6   | Fechar (X)            | Fecha o modal, redirecionando para a tela de perfil                                                    | Nenhuma    |
