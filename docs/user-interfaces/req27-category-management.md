# Gerenciamento de Categorias

## Listagem de Categorias

### 1. Leiaute sugerido

![Wireframe](./images/req27/listing.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada pela administradora autenticada via menu lateral, opção "Gerenciar Categorias".
- **Destino:** permite visualizar todas as categorias cadastradas, cadastrar nova categoria, editar ou excluir categorias existentes.

### 3. Campos

| Nº  | Nome                   | Descrição                                 | Valores válidos | Formato | Tipo     | Restrições   |
| --- | ---------------------- | ----------------------------------------- | --------------- | ------- | -------- | ------------ |
| 1   | Nome da Categoria      | Nome da categoria cadastrada              | -               | -       | Exibição | Não editável |
| 2   | Quantidade de Serviços | Número de serviços vinculados à categoria |                 | -       | Exibição | Não editável |

### 4. Comandos

| Nº  | Nome                | Ação                                                 | Restrições |
| --- | ------------------- | ---------------------------------------------------- | ---------- |
| 1   | Editar (ícone)      | Abre modal de edição da categoria                    | Nenhum     |
| 2   | Excluir (ícone)     | Abre modal de confirmação para exclusão da categoria | Nenhum     |
| 3   | Cadastrar Categoria | Abre modal de cadastro de nova categoria             | Nenhum     |

---

## Cadastro de Categoria

### 1. Leiaute sugerido

![Wireframe](./images/req27/registration.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** botão “Cadastrar Categoria” na tela de listagem.
- **Destino:** após cadastro bem-sucedido, exibe mensagem de sucesso e retorna à listagem de categorias.

### 3. Campos

| Nº  | Nome              | Descrição         | Valores válidos | Formato | Tipo  | Restrições  |
| --- | ----------------- | ----------------- | --------------- | ------- | ----- | ----------- |
| 1   | Nome da Categoria | Nome da categoria | -               | -       | Texto | Obrigatório |

### 4. Comandos

| Nº  | Nome      | Ação                                                         | Restrições                 |
| --- | --------- | ------------------------------------------------------------ | -------------------------- |
| 1   | Adicionar | Exibe mensagem de sucesso e retorna à listagem de categorias | Campo obrigatório validado |
| 2   | Cancelar  | Fecha o modal e retorna à listagem de categorias             | Nenhum                     |

---

## Edição de Categoria

### 1. Leiaute sugerido

![Wireframe](./images/req27/edit.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** botão “Editar” no card da categoria.
- **Destino:** após edição bem-sucedida, exibe mensagem de sucesso e retorna à listagem com a categoria atualizada.

### 3. Campos

| Nº  | Nome              | Descrição         | Valores válidos | Formato | Tipo  | Restrições  |
| --- | ----------------- | ----------------- | --------------- | ------- | ----- | ----------- |
| 1   | Nome da Categoria | Nome da categoria | -               | -       | Texto | Obrigatório |

### 4. Comandos

| Nº  | Nome      | Ação                                             | Restrições                 |
| --- | --------- | ------------------------------------------------ | -------------------------- |
| 1   | Atualizar | Exibe mensagem de sucesso e atualiza a categoria | Campo obrigatório validado |
| 2   | Cancelar  | Fecha o modal e retorna à listagem de categorias | Nenhum                     |

---

## Exclusão de Categoria

### 1. Leiaute sugerido

![Wireframe](./images/req27/deletion.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** botão “Excluir” no card da categoria.
- **Destino:** após exclusão bem-sucedida, retorna à listagem de categorias; se cancelado, fecha o modal.

### 3. Campos

| Nº  | Nome              | Descrição         | Valores válidos | Formato | Tipo  | Restrições   |
| --- | ----------------- | ----------------- | --------------- | ------- | ----- | ------------ |
| 1   | Nome da Categoria | Nome da categoria | -               | -       | Texto | Não editável |

### 4. Comandos

| Nº  | Nome     | Ação                                                                                     | Restrições |
| --- | -------- | ---------------------------------------------------------------------------------------- | ---------- |
| 1   | Excluir  | Exibe mensagem de sucesso e retorna à listagem de categorias com atualização da exclusão | Nenhum     |
| 2   | Cancelar | Fecha o modal e retorna à listagem de categorias                                         | Nenhum     |
