# Gerenciamento de Consultas da Paciente

## Agendamento de Consulta

### 1. Leiaute sugerido

![Wireframe (atualizar)](./images/req05/schedule.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** tela de calendário (paciente) ao clicar em "Agendar Consulta".
- **Destino:** após agendamento bem‑sucedido, retorna ao calendário e exibe a nova consulta no calendário.

### 3. Campos

| Nº  | Nome             | Descrição                                          | Valores válidos | Formato | Tipo    | Restrições                                        |
| --- | ---------------- | -------------------------------------------------- | --------------- | ------- | ------- | ------------------------------------------------- |
| 1   | Tipo de consulta | Seleção do tipo de consulta oferecido pelo sistema | -               | -       | Seleção | Obrigatório                                       |
| 2   | Enfermeira       | Seleção da enfermeira responsável (cadastradas)    | -               | -       | Seleção | Obrigatório                                       |
| 3   | Data             | Data desejada para a consulta                      | -               | -       | Data    | Obrigatório, entre hoje e +6 meses                |
| 4   | Horário          | Horário da consulta                                | -               | HH:MM   | Seleção | Obrigatório, horários disponíveis pela enfermeira |
| 5   | Observação       | Observação opcional feita pelo paciente            | -               | -       | Texto   | Opcional                                          |

### 4. Comandos

| Nº  | Nome             | Ação                                                                               | Restrições                             |
| --- | ---------------- | ---------------------------------------------------------------------------------- | -------------------------------------- |
| 1   | Agendar consulta | Valida campos, cadastra a consulta e retorna ao calendário com mensagem de sucesso | Todos os campos obrigatórios validados |
| 2   | Cancelar         | Fecha a tela e retorna ao calendário                                               | Nenhuma                                |

---

## Calendário de Consultas

### 1. Leiaute sugerido

![Wireframe (atualizar)](./images/req05/calendar.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada após login da paciente pelo menu principal.
- **Destino:** permite abrir agendamento, detalhes, edição ou cancelamento de consulta.

### 3. Campos

| Nº  | Nome                    | Descrição                                | Valores válidos | Formato | Tipo  | Restrições   |
| --- | ----------------------- | ---------------------------------------- | --------------- | ------- | ----- | ------------ |
| 1   | Mês/Ano                 | Mês e ano exibidos no topo do calendário | -               | -       | Texto | Não editável |
| 2   | Quantidade de consultas | Total de consultas agendadas no mês      | -               | -       | Texto | Não editável |
| 3   | Primeiro dia do mês     | Data do primeiro dia exibido             | -               | DD/MM   | Texto | Não editável |
| 4   | Último dia do mês       | Data do último dia exibido               | -               | DD/MM   | Texto | Não editável |
| 5   | Célula                  | Célula da consulta no calendário         | -               | -       | Texto | Não editável |

### 4. Comandos

| Nº  | Nome             | Ação                               | Restrições |
| --- | ---------------- | ---------------------------------- | ---------- |
| 1   | Filtrar          | Filtra consultas conforme critério | Nenhum     |
| 2   | Mês anterior     | Navega para o mês anterior         | Nenhum     |
| 3   | Próximo mês      | Navega para o mês seguinte         | Nenhum     |
| 4   | Agendar consulta | Abre a tela de agendamento         | Nenhum     |

---

## Detalhes da Consulta que ainda não foi realizada

### 1. Leiaute sugerido

![Wireframe (atualizar)](./images/req05/details.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** ao clicar em uma célula de consulta ainda não realizada no calendário.
- **Destino:** abre modais de edição ou cancelamento, ou retorna ao calendário.

### 3. Campos (não editáveis)

| Nº  | Nome       | Descrição                               | Valores válidos | Tipo  | Restrições   |
| --- | ---------- | --------------------------------------- | --------------- | ----- | ------------ |
| 1   | Enfermeira | Enfermeira responsável pela consulta    | -               | Texto | Não editável |
| 2   | Data       | Dia da semana e dia do mês da consulta  | -               | Texto | Não editável |
| 3   | Horário    | Horário de início e término da consulta | -               | Texto | Não editável |
| 4   | Observação | Observação registrada pelo paciente     | -               | Texto | Não editável |

### 4. Comandos

| Nº  | Nome              | Ação                                     | Restrições |
| --- | ----------------- | ---------------------------------------- | ---------- |
| 1   | Fechar (X)        | Fecha o modal e retorna ao calendário    | Nenhum     |
| 2   | Editar            | Abre o modal de edição da consulta       | Nenhum     |
| 3   | Cancelar consulta | Abre o modal de cancelamento da consulta | Nenhum     |

---

## Detalhes da Consulta que foi realizada dentro dos últimos 30 dias

### 1. Leiaute sugerido

![Wireframe](./images/req05/details-after-appointment.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada ao clicar em uma célula de consulta já realizada dentro dos últimos 30 dias no calendário.
- **Destino:** permite acessar o formulário de agendamento de consultas de retorno e retornar ao calendário.

### 3. Campos

| Nº  | Nome        | Descrição                                              | Valores válidos | Formato | Tipo  | Restrições   |
| --- | ----------- | ------------------------------------------------------ | --------------- | ------- | ----- | ------------ |
| 1   | Enfermeira | Enfermeira responsável pela consulta    | -               | Texto | Não editável |
| 2   | Data        | Data de início, fim e dia da semana da consulta | -               | -       | Texto | Não editável |
| 3   | Horário     | Horário de início e término da consulta                | -               | -       | Texto | Não editável |
| 4   | Observação  | Observações da consulta feita pela paciente            | -               | -       | Texto | Não editável |

### 4. Comandos

| Nº  | Nome              | Ação                                                 | Restrições |
| --- | ----------------- | ---------------------------------------------------- | ---------- |
| 1   | Fechar (X)        | Fecha o modal e retorna ao calendário                | Nenhum     |
| 2   | Agendar Retorno   | Redireciona para o formulário de agendamento de retorno      | Nenhum     |

## Detalhes da Consulta que foi realizada a mais de 30 dias

### 1. Leiaute sugerido

![Wireframe](./images/req05/details-after-30-days.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada ao clicar em uma célula de consulta já realizada a mais de 30 dias no calendário.
- **Destino:** permite retornar ao calendário.

### 3. Campos

| Nº  | Nome        | Descrição                                              | Valores válidos | Formato | Tipo  | Restrições   |
| --- | ----------- | ------------------------------------------------------ | --------------- | ------- | ----- | ------------ |
| 1   | Enfermeira | Enfermeira responsável pela consulta    | -               | Texto | Não editável |
| 2   | Data        | Data de início, fim e dia da semana da consulta | -               | -       | Texto | Não editável |
| 3   | Horário     | Horário de início e término da consulta                | -               | -       | Texto | Não editável |
| 4   | Observação  | Observações da consulta feita pela paciente            | -               | -       | Texto | Não editável |

### 4. Comandos

| Nº  | Nome              | Ação                                                 | Restrições |
| --- | ----------------- | ---------------------------------------------------- | ---------- |
| 1   | Fechar (X)        | Fecha o modal e retorna ao calendário                | Nenhum     |

---

## Cancelamento de Consulta

### 1. Leiaute sugerido

![Wireframe (atualizar)](./images/req05/cancel.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acionado a partir do modal de detalhes da consulta.
- **Destino:** após confirmação, retorna ao calendário e exibe mensagem de sucesso com calendário atualizado.

### 3. Campos

| Nº  | Nome   | Descrição                                 | Valores válidos | Formato | Tipo  | Restrições  |
| --- | ------ | ----------------------------------------- | --------------- | ------- | ----- | ----------- |
| 1   | Motivo | Texto explicando o motivo do cancelamento | -               | -       | Texto | Obrigatório |

### 4. Comandos

| Nº  | Nome                   | Ação                                                                             | Restrições |
| --- | ---------------------- | -------------------------------------------------------------------------------- | ---------- |
| 1   | Voltar                 | Fecha o modal e retorna ao calendário                                            | Nenhum     |
| 2   | Confirmar cancelamento | Cancela a consulta, exibe mensagem de sucesso e retorna ao calendário atualizado | Nenhum     |

---

## Edição de Consulta

### 1. Leiaute sugerido

![Wireframe (atualizar)](./images/req05/edit.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada pelo modal de detalhes da consulta, ao clicar em "Editar".
- **Destino:** após salvar, retorna ao calendário e exibe mensagem de sucesso com a consulta atualizada.

### 3. Campos

| Nº  | Nome             | Descrição                                                            | Valores válidos | Formato    | Tipo    | Restrições          |
| --- | ---------------- | -------------------------------------------------------------------- | --------------- | ---------- | ------- | ------------------- |
| 1   | Enfermeira       | Enfermeira associada à consulta (exibida, não editável)              | -               | -          | Seleção | Não editável        |
| 2   | Tipo de consulta | Seleção do tipo de consulta (opções disponíveis conforme enfermeira) | -               | -          | Seleção | Obrigatório         |
| 3   | Data             | Data da consulta (deve ser válida e no futuro)                       | -               | DD/MM/AAAA | Data    | Obrigatório, futura |
| 4   | Horário          | Seleção de horário entre os disponíveis pela enfermeira              | -               | HH:MM      | Seleção | Obrigatório         |
| 5   | Observação       | Observação do paciente (pode ser editada)                            | -               | Texto      | Texto   | Opcional            |

> Observação: o campo "Enfermeira" é exibido mas não pode ser alterado.

### 4. Comandos

| Nº  | Nome       | Ação                                                                         | Restrições                             |
| --- | ---------- | ---------------------------------------------------------------------------- | -------------------------------------- |
| 1   | Fechar (X) | Fecha o modal e retorna ao calendário                                        | Nenhum                                 |
| 2   | Cancelar   | Fecha o modal sem salvar alterações e retorna ao calendário                  | Nenhum                                 |
| 3   | Salvar     | Valida e salva alterações, atualiza o calendário e exibe mensagem de sucesso | Todos os campos obrigatórios validados |
