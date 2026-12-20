# Gerenciamento de Conteúdos Educacionais

## Listagem de Conteúdos

### 1. Leiaute sugerido

![Wireframe](./images/req15/listing.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada pela enfermeira autenticada via menu principal, opção “Conteúdos Educacionais”.
- **Destino:** permite visualizar todos os conteúdos cadastrados, filtrar por categoria, pesquisar por texto, cadastrar novo conteúdo, editar ou excluir conteúdos próprios.

### 3. Campos

| Nº  | Nome               | Descrição                                      | Valores válidos | Formato  | Tipo           | Restrições   |
| --- | ------------------ | ---------------------------------------------- | --------------- | -------- | -------------- | ------------ |
| 1   | Input de Pesquisa  | Campo para digitar texto e pesquisar conteúdos | -               |          | Input de texto | -            |
| 2   | Imagem do Conteúdo | Imagem ilustrativa do conteúdo educacional     | -               | -        | Imagem         | Não editável |
| 3   | Título             | Título do conteúdo educacional                 | -               | -        | Exibição       | Não editável |
| 4   | Descrição          | Resumo do conteúdo (até 150 caracteres)        | -               | -        | Exibição       | Não editável |
| 5   | Foto da Enfermeira | Foto da profissional que cadastrou o conteúdo  | -               | -        | Imagem         | Não editável |
| 6   | Nome da Enfermeira | Nome da profissional que cadastrou o conteúdo  | -               | -        | Exibição       | Não editável |
| 7   | Data de Cadastro   | Data de cadastro do conteúdo (mês/AAAA)        | -               | mês/AAAA | Exibição       | Não editável |

### 4. Comandos

| Nº  | Nome               | Ação                                                              | Restrições                                            |
| --- | ------------------ | ----------------------------------------------------------------- | ----------------------------------------------------- |
| 1   | Editar (ícone)     | Abre modal de edição do conteúdo (apenas para conteúdos próprios) | O conteúdo ter sido cadastrado pela enfermeira logada |
| 2   | Excluir (ícone)    | Abre modal de confirmação para exclusão do conteúdo (próprio)     | O conteúdo ter sido cadastrado pela enfermeira logada |
| 3   | Filtrar Categoria  | Filtra conteúdos pela categoria selecionada                       | Nenhuma                                               |
| 4   | Pesquisar          | Filtra conteúdos pelo texto digitado                              | Nenhuma                                               |
| 5   | Cadastrar Conteúdo | Abre modal de cadastro de novo conteúdo educacional               | Nenhuma                                               |

---

## Cadastro de Conteúdo Educacional

### 1. Leiaute sugerido

![Wireframe](./images/req15/registration.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** botão “Cadastrar Conteúdo” na tela de listagem.
- **Destino:** após cadastro bem-sucedido, exibe mensagem de sucesso e retorna à listagem com o novo conteúdo.

### 3. Campos

| Nº  | Nome      | Descrição                            | Valores válidos | Formato              | Tipo    | Restrições                                           |
| --- | --------- | ------------------------------------ | --------------- | -------------------- | ------- | ---------------------------------------------------- |
| 1   | Título    | Título do conteúdo educacional       | -               | -                    | Texto   | Obrigatório, mínimo 5 e máximo 200 caracteres        |
| 2   | Categoria | Categoria do conteúdo                | -               | -                    | Seleção | Obrigatório, valores cadastrados pela administradora |
| 3   | Imagem    | Imagem ilustrativa do conteúdo       | -               | PNG, JPG, JPEG, WEBP | Arquivo | -                                                    |
| 4   | Descrição | Resumo do conteúdo                   | -               | -                    | Texto   | Obrigatório, mínimo 5 e máximo 150 caracteres        |
| 5   | Conteúdo  | Texto completo do conteúdo           | -               | -                    | Texto   | Obrigatório, mínimo 150 caracteres                   |
| 6   | Link      | Link externo relacionado ao conteúdo | -               | -                    | Texto   | Opcional, se preenchido deve ser URL válida          |

### 4. Comandos

| Nº  | Nome      | Ação                                                        | Restrições                             |
| --- | --------- | ----------------------------------------------------------- | -------------------------------------- |
| 1   | Cadastrar | Exibe mensagem de sucesso e retorna à listagem de conteúdos | Todos os campos obrigatórios validados |
| 2   | Cancelar  | Fecha o modal e retorna à listagem de conteúdos             | Nenhuma                                |

---

## Edição de Conteúdo Educacional

### 1. Leiaute sugerido

![Wireframe](./images/req15/edit.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** botão “Editar” no card do conteúdo próprio.
- **Destino:** após edição bem-sucedida, exibe mensagem de sucesso e retorna à listagem com o conteúdo atualizado.

### 3. Campos

| Nº  | Nome      | Descrição                            | Valores válidos | Formato              | Tipo    | Restrições                                           |
| --- | --------- | ------------------------------------ | --------------- | -------------------- | ------- | ---------------------------------------------------- |
| 1   | Título    | Título do conteúdo educacional       | -               | -                    | Texto   | Obrigatório, mínimo 5 e máximo 200 caracteres        |
| 2   | Categoria | Categoria do conteúdo                | -               | -                    | Seleção | Obrigatório, valores cadastrados pela administradora |
| 3   | Imagem    | Imagem ilustrativa do conteúdo       | -               | PNG, JPG, JPEG, WEBP | Arquivo | -                                                    |
| 4   | Descrição | Resumo do conteúdo                   | -               | -                    | Texto   | Obrigatório, mínimo 5 e máximo 150 caracteres        |
| 5   | Conteúdo  | Texto completo do conteúdo           | -               | -                    | Texto   | Obrigatório, mínimo 150 caracteres                   |
| 6   | Link      | Link externo relacionado ao conteúdo | -               | -                    | Texto   | Opcional, se preenchido deve ser URL válida          |

### 4. Comandos

| Nº  | Nome      | Ação                                            | Restrições                             |
| --- | --------- | ----------------------------------------------- | -------------------------------------- |
| 1   | Atualizar | Exibe mensagem de sucesso e atualiza o conteúdo | Todos os campos obrigatórios validados |
| 2   | Cancelar  | Fecha o modal e retorna à listagem de conteúdos | Nenhuma                                |

---

## Exclusão de Conteúdo Educacional

### 1. Leiaute sugerido

![Wireframe](./images/req15/deletion.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** botão “Excluir” no card do conteúdo próprio.
- **Destino:** após exclusão bem-sucedida, retorna à listagem de conteúdos; se cancelado, fecha o modal.

### 3. Campos

| Nº  | Nome   | Descrição                      | Valores válidos | Formato | Tipo  | Restrições   |
| --- | ------ | ------------------------------ | --------------- | ------- | ----- | ------------ |
| 1   | Título | Título do conteúdo educacional | -               | -       | Texto | Não editável |

### 4. Comandos

| Nº  | Nome     | Ação                                                                                    | Restrições |
| --- | -------- | --------------------------------------------------------------------------------------- | ---------- |
| 1   | Excluir  | Exibe mensagem de sucesso e retorna à listagem de conteúdos com atualização da exclusão | Nenhuma    |
| 2   | Cancelar | Fecha o modal e retorna à listagem de conteúdos                                         | Nenhuma    |

---

## Visualização de Conteúdo Educacional

### 1. Leiaute sugerido

![Wireframe](./images/req15/details.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acesso ao clicar em um card de conteúdo na listagem.
- **Destino:** botão “Voltar” retorna à tela anterior (listagem ou pesquisa).

### 3. Campos

| Nº  | Nome               | Descrição                                     | Valores válidos | Formato | Tipo     | Restrições   |
| --- | ------------------ | --------------------------------------------- | --------------- | ------- | -------- | ------------ |
| 1   | Foto da Enfermeira | Foto da profissional que cadastrou o conteúdo | -               | -       | Imagem   | Não editável |
| 2   | Nome da Enfermeira | Nome da profissional que cadastrou o conteúdo | -               | -       | Exibição | Não editável |
| 3   | Título             | Título do conteúdo educacional                | -               | -       | Exibição | Não editável |
| 4   | Imagem             | Imagem ilustrativa do conteúdo                | -               | -       | Imagem   | Não editável |
| 5   | Conteúdo           | Texto completo do conteúdo educacional        | -               | -       | Exibição | Não editável |
| 6   | Link               | Links externos relacionado ao conteúdo        | -               |         | Exibição | Não editável |

### 4. Comandos

| Nº  | Nome   | Ação                    | Restrições |
| --- | ------ | ----------------------- | ---------- |
| 1   | Voltar | Retorna à tela anterior | Nenhuma    |
