# Associação de Serviços de Atendimento pela Enfermeira

## Listagem de Serviços Disponíveis

### 1. Leiaute sugerido

![Wireframe](./images/req28/listing.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** tela de Serviços, acessada pela enfermeira autenticada via menu principal do sistema.
- **Destino:** a tela exibe todos os serviços cadastrados pela administradora, disponíveis para associação.

### 3. Campos

| Nº  | Nome              | Descrição                             | Valores válidos             | Formato | Tipo     | Restrições   |
| --- | ----------------- | ------------------------------------- | --------------------------- | ------- | -------- | ------------ |
| 1   | Imagem do serviço | Imagem representativa do serviço      | -                           | -       | Imagem   | Não editável |
| 2   | Título            | Nome do serviço de atendimento        | -                           | -       | Exibição | Não editável |
| 3   | Categoria         | Categoria associada ao serviço        | -                           | -       | Exibição | Não editável |
| 4   | Duração           | Tempo estimado de execução do serviço | -                           | -       | Exibição | Não editável |
| 5   | Modalidade        | Tipo de execução do serviço           | Presencial, Online, Híbrido | -       | Exibição | Não editável |

### 4. Comandos

| Nº  | Nome                  | Ação                                                   | Restrições |
| --- | --------------------- | ------------------------------------------------------ | ---------- |
| 1   | Associar-se/Associada | Vincula/desvincula a enfermeira ao serviço selecionado | Nenhum     |
| 2   | Visualizar Detalhes   | Abre modal com detalhes do serviço selecionado         | Nenhum     |

---

## Detalhes do Serviço

### 1. Leiaute sugerido

![Wireframe](./images/req28/details.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** dentro da página de serviços, ao clicar em um card de serviço.
- **Destino:** um modal é aberto exibindo os detalhes do serviço, incluindo enfermeiras associadas.

### 3. Campos

| Nº  | Nome               | Descrição                                                                          | Valores válidos             | Formato | Tipo     | Restrições   |
| --- | ------------------ | ---------------------------------------------------------------------------------- | --------------------------- | ------- | -------- | ------------ |
| 1   | Imagem do Serviço  | Ilustração representando o serviço selecionado.                                    | -                           | -       | Imagem   | Não editável |
| 2   | Título             | Nome do serviço de atendimento.                                                    | -                           | -       | Texto    | Não editável |
| 3   | Categoria          | Categoria associada ao serviço.                                                    | -                           | -       | Texto    | Não editável |
| 4   | Descrição          | Texto explicativo sobre o objetivo e detalhes do serviço.                          | -                           | -       | Texto    | Não editável |
| 5   | Valor              | Preço do serviço.                                                                  | -                           | -       | Numérico | Não editável |
| 6   | Duração            | Tempo estimado para a realização do serviço.                                       | -                           | -       | Numérico | Não editável |
| 7   | Modalidade         | Indica a modalidade que o serviço será prestado.                                   | Presencial, Online, Híbrido | -       | Texto    | Não editável |
| 8   | Pré-requisitos     | Condições necessárias para a realização do serviço (ex: ambiente calmo e privado). | -                           | -       | Texto    | Não editável |
| 7   | Nome da Enfermeira | Nome da profissional associada e disponível para o atendimento.                    | -                           | -       | Texto    | Não editável |
| 9   | Foto da Enfermeira | Foto da profissional associada e disponível para o atendimento.                    | -                           | -       | Imagem   | Não editável |

### 4. Comandos

| Nº  | Nome       | Ação                                         | Restrições   |
| --- | ---------- | -------------------------------------------- | ------------ |
| 1   | Fechar (X) | Fecha o modal e retorna à página de serviços | Não editável |
