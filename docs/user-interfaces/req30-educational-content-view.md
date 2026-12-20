# Visualização de Conteúdos Educacionais

## Listagem de Conteúdos

### 1. Leiaute sugerido

![Wireframe](./images/req30/listing.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada por qualquer pessoa via menu principal, opção “Conteúdos Educacionais”.
- **Destino:** permite visualizar todos os conteúdos cadastrados, filtrar por categoria e pesquisar por texto.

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

| Nº  | Nome                | Ação                                               | Restrições |
| --- | ------------------- | -------------------------------------------------- | ---------- |
| 1   | Filtrar Categoria   | Filtra conteúdos pela categoria selecionada        | Nenhum     |
| 2   | Pesquisar           | Filtra conteúdos pelo texto digitado               | Nenhum     |
| 3   | Visualizar detalhes | Abre um modal com detalhes do conteúdo selecionado | Nenhum     |

---

## Visualização de Conteúdo Educacional

### 1. Leiaute sugerido

![Wireframe](./images/req30/details.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acesso ao clicar em um card de conteúdo na listagem.
- **Destino:** botão “Voltar” retorna à tela anterior.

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
| 1   | Voltar | Retorna à tela anterior | Nenhum     |
