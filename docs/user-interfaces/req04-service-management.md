# Gerenciamento de Serviços de Atendimento

## Cadastro de serviço

### 1. Leiaute sugerido

![Wireframe](./images/req04/registration.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada pela administradora a partir do menu principal do sistema, por meio da opção “Serviços” e, em seguida, “Cadastrar Novo Serviço”.
- **Destino:** após o cadastro bem-sucedido, o sistema exibe mensagem de sucesso e retorna à página de serviços, atualizada com o novo serviço cadastrado.

### 3. Campos

| Nº  | Nome           | Descrição                                       | Valores válidos             | Formato               | Tipo     | Restrições                                                       |
| --- | -------------- | ----------------------------------------------- | --------------------------- | --------------------- | -------- | ---------------------------------------------------------------- |
| 1   | Imagem         | Imagem representativa do serviço de atendimento | -                           | PNG, JPG, JPEG e WEBP | Arquivo  | -                                                                |
| 2   | Título         | Título do serviço de atendimento                | -                           | -                     | Texto    | Obrigatório, mínimo 3 caracteres                                 |
| 3   | Categorias     | Categoria a qual o serviço pertence             | -                           | -                     | Seleção  | Obrigatório, valores cadastrados pela administradora             |
| 4   | Descrição      | Descrição do serviço a ser prestado             | -                           | -                     | Texto    | Obrigatório, mínimo 3 caracteres                                 |
| 5   | Pré-requisitos | Pré-requisitos para realização do serviço       | -                           | -                     | Texto    | -                                                                |
| 6   | Valor          | Valor a ser cobrado pelo serviço                | -                           | -                     | Numérico | Obrigatório, mínimo 0,01 e possuir no máximo duas casas decimais |
| 7   | Duração        | Tempo de duração estimado do serviço            | -                           | -                     | Numérico | Obrigatório, mínimo 5 minutos                                    |
| 8   | Modalidade     | Modalidade do serviço a ser realizado           | Presencial, Online, Híbrido | -                     | Seleção  | Obrigatório                                                      |

### 4. Comandos

| Nº  | Nome      | Ação                                                              | Restrições                             |
| --- | --------- | ----------------------------------------------------------------- | -------------------------------------- |
| 1   | Cadastrar | Exibe mensagem de sucesso e redireciona para a página de serviços | Todos os campos obrigatórios validados |
| 2   | Voltar    | Redireciona para a tela acessada anteriormente pelo usuário       | Nenhuma                                |

---

## Edição de dados do serviço

### 1. Leiaute sugerido

![Wireframe](./images/req04/edit.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** tela de serviços, acessando o botão Editar dentro do card do serviço desejado.
- **Destino:** permanece na mesma tela após a ação, exibindo os dados atualizados do serviço selecionado.

### 3. Campos

| Nº  | Nome           | Descrição                                       | Valores válidos             | Formato               | Tipo     | Restrições                                                       |
| --- | -------------- | ----------------------------------------------- | --------------------------- | --------------------- | -------- | ---------------------------------------------------------------- |
| 1   | Imagem         | Imagem representativa do serviço de atendimento | -                           | PNG, JPG, JPEG e WEBP | Arquivo  | -                                                                |
| 2   | Título         | Título do serviço de atendimento                | -                           | -                     | Texto    | Obrigatório, mínimo 3 caracteres                                 |
| 3   | Categorias     | Categoria a qual o serviço pertence             | -                           | -                     | Seleção  | Obrigatório, valores cadastrados pela administradora             |
| 4   | Descrição      | Descrição do serviço a ser prestado             | -                           | -                     | Texto    | Obrigatório, mínimo 3 caracteres                                 |
| 5   | Pré-requisitos | Pré-requisitos para realização do serviço       | -                           | -                     | Texto    | -                                                                |
| 6   | Valor          | Valor a ser cobrado pelo serviço                | -                           | -                     | Numérico | Obrigatório, mínimo 0,01 e possuir no máximo duas casas decimais |
| 7   | Duração        | Tempo de duração estimado do serviço            | -                           | -                     | Numérico | Obrigatório, mínimo 5 minutos                                    |
| 8   | Modalidade     | Modalidade do serviço a ser realizado           | Presencial, Online, Híbrido | -                     | Seleção  | Obrigatório                                                      |

### 4. Comandos

| Nº  | Nome      | Ação                                                        | Restrições                             |
| --- | --------- | ----------------------------------------------------------- | -------------------------------------- |
| 1   | Atualizar | Exibe mensagem de sucesso e atualiza os dados do formulário | Todos os campos obrigatórios validados |
| 2   | Excluir   | Abre o modal de exclusão do serviço                         | Nenhuma                                |
| 3   | Voltar    | Redireciona para a tela acessada anteriormente pelo usuário | Nenhuma                                |

---

## Exclusão de serviço

### 1. Leiaute sugerido

![Wireframe](./images/req04/deletion.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** tela de edição de serviços (opção “Excluir serviço”) ou página de serviços, ao clicar no botão de exclusão do card do serviço desejado.
- **Destino:** após exclusão bem-sucedida, redireciona para a tela de serviços; se cancelado, retorna à tela de edição.

### 3. Campos

| Nº  | Nome   | Descrição                        | Valores válidos | Formato | Tipo  | Restrições   |
| --- | ------ | -------------------------------- | --------------- | ------- | ----- | ------------ |
| 1   | Título | Título do serviço de atendimento | -               | -       | Texto | Não editável |

### 4. Comandos

| Nº  | Nome            | Ação                                                                                        | Restrições |
| --- | --------------- | ------------------------------------------------------------------------------------------- | ---------- |
| 1   | Excluir serviço | Exibe mensagem de sucesso e redireciona para a tela de serviços com atualização da exclusão | Nenhuma    |
| 2   | Cancelar        | Redireciona para a tela de serviços                                                         | Nenhuma    |

---

## Listagem (gerenciamento) de serviços

### 1. Leiaute sugerido

![Wireframe](./images/req04/listing.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** menu Serviços, acessado pela administradora autenticada por meio do menu principal do sistema.
- **Destino:** a tela de listagem de serviços exibe todos os serviços cadastrados, permitindo realizar ações de cadastro, edição ou exclusão.

### 3. Campos

| Nº  | Nome              | Descrição                                   | Valores válidos               | Formato | Tipo     | Restrições   |
| --- | ----------------- | ------------------------------------------- | ----------------------------- | ------- | -------- | ------------ |
| 1   | Imagem do serviço | Imagem representativa do serviço cadastrado | -                             | -       | Exibição | Não editável |
| 2   | Título            | Nome do serviço de atendimento              | -                             | -       | Exibição | Não editável |
| 3   | Categoria         | Categoria associada ao serviço              | -                             | -       | Exibição | Não editável |
| 4   | Duração           | Tempo estimado de execução do serviço       | -                             | -       | Exibição | Não editável |
| 5   | Status            | Indica se o serviço está ativo ou inativo   | Ativo (true), Inativo (false) | -       | Toggle   | -            |
| 6   | Modalidade        | Tipo de execução do serviço                 | Presencial, Online, Híbrido   | -       | Exibição | Não editável |

### 4. Comandos

| Nº  | Nome            | Ação                                                     | Restrições |
| --- | --------------- | -------------------------------------------------------- | ---------- |
| 1   | Novo Serviço    | Redireciona para a tela de cadastro de serviço           | Nenhuma    |
| 2   | Editar (ícone)  | Redireciona para a tela de edição do serviço selecionado | Nenhuma    |
| 3   | Excluir (ícone) | Abre modal de confirmação para exclusão do serviço       | Nenhuma    |
| 4   | Alternar Status | Ativa ou desativa o serviço instantaneamente na listagem | Nenhuma    |

---

## Detalhes do Serviço

### 1. Leiaute sugerido

![Wireframe](./images/req04/details.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** dentro da página de serviços, ao clicar em um card de serviço.
- **Destino:** um modal é aberto exibindo os detalhes do serviço selecionado.

### 3. Campos

| Nº  | Nome               | Descrição                                                                                  | Valores válidos             | Formato | Tipo     | Restrições   |
| --- | ------------------ | ------------------------------------------------------------------------------------------ | --------------------------- | ------- | -------- | ------------ |
| 1   | Nome do Serviço    | Título do serviço selecionado pelo usuário.                                                | -                           | -       | Texto    | Não editável |
| 2   | Categoria          | Categoria à qual o serviço pertence (ex: Amamentação, Emergência, Preparação).             | -                           | -       | Texto    | Não editável |
| 3   | Imagem do Serviço  | Ilustração representando o serviço selecionado.                                            | -                           | -       | Imagem   | Não editável |
| 4   | Descrição          | Texto explicativo sobre o objetivo e detalhes do serviço.                                  | -                           | -       | Texto    | Não editável |
| 5   | Valor              | Preço do serviço.                                                                          | -                           | -       | Numérico | Não editável |
| 6   | Duração            | Tempo estimado para a realização do serviço.                                               | -                           | -       | Numérico | Não editável |
| 7   | Modalidade         | Indica a modalidade que o serviço será prestado.                                           | Presencial, Online, Híbrido | -       | Texto    | Não editável |
| 8   | Pré-requisitos     | Informa condições necessárias para a realização do serviço (ex: ambiente calmo e privado). | -                           | -       | Texto    | Não editável |
| 9   | Nome da Enfermeira | Nome da profissional disponível para o atendimento.                                        | -                           | -       | Texto    | Não editável |
| 10  | Foto da Enfermeira | Foto da profissional disponível para o atendimento.                                        | -                           | -       | Texto    | Não editável |

### 4. Comandos

| Nº  | Nome   | Ação                                         | Restrições |
| --- | ------ | -------------------------------------------- | ---------- |
| 1   | Fechar | Fecha o modal e retorna à página de serviços | Nenhuma    |

## Modal de desativação de serviço

### 1. Leiaute sugerido

![Wireframe](./images/req04/deactivation.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** ao clicar no botão de habilitar/desabilitar (toggle) dentro do card do serviço na página de serviços.
- **Destino:** se confirmar a desativação, retorna para a página principal de serviços com o status do serviço atualizado para inativo; se cancelar, volta para a página de serviços sem alterar o status.

### 3. Campos

| Nº  | Nome   | Descrição                        | Valores válidos | Formato | Tipo  | Restrições   |
| --- | ------ | -------------------------------- | --------------- | ------- | ----- | ------------ |
| 1   | Título | Título do serviço de atendimento | -               | -       | Texto | Não editável |

### 4. Comandos

| Nº  | Nome      | Ação                                                                                      | Restrições |
| --- | --------- | ----------------------------------------------------------------------------------------- | ---------- |
| 1   | Desativar | Exibe mensagem de sucesso e redireciona para a tela de serviços com atualização do status | Nenhuma    |
| 2   | Cancelar  | Redireciona para a tela de serviços                                                       | Nenhuma    |
