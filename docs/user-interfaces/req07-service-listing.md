# Visualização de Serviços de Atendimento

## Listagem de Serviços

### 1. Leiaute sugerido

![Wireframe](./images/req07/listing.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** tela de Serviços, acessado pela paciente autenticada por meio do menu principal do sistema.
- **Destino:** a tela de listagem de serviços exibe todos os serviços disponíveis para agendamento.

### 3. Campos

| Nº  | Nome              | Descrição                             | Valores válidos             | Formato | Tipo     | Restrições   |
| --- | ----------------- | ------------------------------------- | --------------------------- | ------- | -------- | ------------ |
| 1   | Imagem do serviço | Imagem representativa do serviço      | -                           | -       | Exibição | Não editável |
| 2   | Título            | Nome do serviço de atendimento        | -                           | -       | Exibição | Não editável |
| 3   | Categoria         | Categoria associada ao serviço        | -                           | -       | Exibição | Não editável |
| 4   | Duração           | Tempo estimado de execução do serviço | -                           | -       | Exibição | Não editável |
| 5   | Modalidade        | Tipo de execução do serviço           | Presencial, Online, Híbrido | -       | Exibição | Não editável |

### 4. Comandos

| Nº  | Nome                | Ação                                              | Restrições |
| --- | ------------------- | ------------------------------------------------- | ---------- |
| 1   | Visualizar Detalhes | Abre um modal com detalhes do serviço selecionado | Nenhuma    |

---

## Detalhes do Serviço

### 1. Leiaute sugerido

![Wireframe](./images/req07/details.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** dentro da página de serviços, ao clicar em um card de serviço.
- **Destino:** um modal é aberto exibindo os detalhes do serviço selecionado e permite agendar consulta.

### 3. Campos

| Nº  | Nome               | Descrição                                                                                  | Valores válidos             | Formato | Tipo     | Restrições   |
| --- | ------------------ | ------------------------------------------------------------------------------------------ | --------------------------- | ------- | -------- | ------------ |
| 1   | Imagem do Serviço  | Ilustração representando o serviço selecionado.                                            | -                           | -       | Imagem   | Não editável |
| 2   | Descrição          | Texto explicativo sobre o objetivo e detalhes do serviço.                                  | -                           | -       | Texto    | Não editável |
| 3   | Valor              | Preço do serviço.                                                                          | -                           | -       | Numérico | Não editável |
| 4   | Duração            | Tempo estimado para a realização do serviço.                                               | -                           | -       | Numérico | Não editável |
| 5   | Modalidade         | Indica a modalidade que o serviço será prestado.                                           | Presencial, Online, Híbrido | -       | Texto    | Não editável |
| 6   | Pré-requisitos     | Informa condições necessárias para a realização do serviço (ex: ambiente calmo e privado). | -                           | -       | Texto    | Não editável |
| 7   | Nome da Enfermeira | Nome da profissional disponível para o atendimento.                                        | -                           | -       | Texto    | Não editável |
| 8   | Foto da Enfermeira | Foto da profissional disponível para o atendimento.                                        | -                           | -       | Imagem   | Não editável |

### 4. Comandos

| Nº  | Nome             | Ação                                               | Restrições |
| --- | ---------------- | -------------------------------------------------- | ---------- |
| 1   | Agendar Consulta | Redireciona para a tela de agendamento de consulta | Nenhuma    |
| 2   | Fechar           | Fecha o modal e retorna à página de serviços       | Nenhuma    |
