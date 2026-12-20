# Gerenciamento de Consultas de Retorno pela Enfermeira

## Agendamento de Retorno

### 1. Leiaute sugerido

![Wireframe](./images/req13/schedule-follow-up.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** modal de detalhes de consulta realizada dentro dos últimos 30 dias ao clicar em "Agendar Retorno".
- **Destino:** após agendamento bem-sucedido, retorna ao calendário e exibe a nova consulta de retorno no calendário.

### 3. Campos

| Nº  | Nome             | Descrição                                                   | Valores válidos | Formato | Tipo    | Restrições                                        |
| --- | ---------------- | ----------------------------------------------------------- | --------------- | ------- | ------- | ------------------------------------------------- |
| 1   | Tipo de consulta | Mesmo tipo de serviço da consulta referência para o retorno | -               | -       | Seleção | Não editável                                      |
| 2   | Paciente         | Mesma paciente da consulta de referência                    | -               | -       | Seleção | Não editável                                      |
| 3   | Data             | Data desejada para o retorno                                | -               | -       | Data    | Obrigatório, entre hoje e +6 meses                |
| 4   | Horário          | Horário do retorno                                          | -               | HH:MM   | Seleção | Obrigatório, horários disponíveis pela enfermeira |
| 5   | Observação       | Observação opcional                                         | -               | -       | Texto   | Opcional                                          |

### 4. Comandos

| Nº  | Nome            | Ação                                                                                          | Restrições                             |
| --- | --------------- | --------------------------------------------------------------------------------------------- | -------------------------------------- |
| 1   | Agendar Retorno | Valida campos, cadastra a consulta de retorno e retorna ao calendário com mensagem de sucesso | Todos os campos obrigatórios validados |
| 2   | Cancelar        | Fecha a tela e retorna ao calendário                                                          | Nenhuma                                |

---

## Detalhes da Consulta de Retorno ainda não realizado

### 1. Leiaute sugerido

![Wireframe (atualizar)](./images/req13/follow-up-details-pending.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** ao clicar em uma célula de consulta de retorno no calendário.
- **Destino:** abre modais de edição ou cancelamento, ou retorna ao calendário.

### 3. Campos (não editáveis)

| Nº  | Nome                | Descrição                                                         | Valores válidos | Tipo  | Restrições   |
| --- | ------------------- | ----------------------------------------------------------------- | --------------- | ----- | ------------ |
| 1   | Paciente            | Paciente do retorno                                               | -               | Texto | Não editável |
| 2   | Data                | Dia da semana e dia do mês da consulta                            | -               | Texto | Não editável |
| 3   | Horário             | Horário de início e término da consulta                           | -               | Texto | Não editável |
| 4   | Observação          | Observação registrada para o retorno                              | -               | Texto | Não editável |
| 5   | Consulta referência | Data e horário de início e fim da consulta que originou o retorno | -               | Texto | Não editável |

### 4. Comandos

| Nº  | Nome       | Ação                                    | Restrições |
| --- | ---------- | --------------------------------------- | ---------- |
| 1   | Fechar (X) | Fecha o modal e retorna ao calendário   | Nenhuma    |
| 2   | Editar     | Abre o modal de edição do retorno       | Nenhuma    |
| 3   | Cancelar   | Abre o modal de cancelamento do retorno | Nenhuma    |

---

## Detalhes da Consulta de Retorno já realizada dentro dos últimos 30 dias

### 1. Leiaute sugerido

![Wireframe (atualizar)](./images/req13/follow-up-details-completed.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** ao clicar em uma célula de consulta de retorno já realizada dentro dos últimos 30 dias no calendário.
- **Destino:** abre formulário de agendamento de consulta de retorno, ou retorna ao calendário.

### 3. Campos (não editáveis)

| Nº  | Nome                | Descrição                                                         | Valores válidos | Tipo  | Restrições   |
| --- | ------------------- | ----------------------------------------------------------------- | --------------- | ----- | ------------ |
| 1   | Paciente            | Paciente do retorno                                               | -               | Texto | Não editável |
| 2   | Data                | Dia da semana e dia do mês da consulta                            | -               | Texto | Não editável |
| 3   | Horário             | Horário de início e término da consulta                           | -               | Texto | Não editável |
| 4   | Observação          | Observação registrada para o retorno                              | -               | Texto | Não editável |
| 5   | Consulta referência | Data e horário de início e fim da consulta que originou o retorno | -               | Texto | Não editável |

### 4. Comandos

| Nº  | Nome            | Ação                                                   | Restrições   |
| --- | --------------- | ------------------------------------------------------ | ------------ |
| 1   | Fechar (X)      | Fecha o modal e retorna ao calendário                  | Nenhuma      |
| 2   | Agendar Retorno | Abre formulário de agendamento de retorno              | Nenhuma      |
| 3   | Cancelar        | Exibido desabilitado, pois a consulta já foi realizada | Desabilitado |
| 4   | Editar          | Exibido desabilitado, pois a consulta já foi realizada | Desabilitado |

---

## Detalhes da Consulta de Retorno já realizada há mais de 30 dias

### 1. Leiaute sugerido

![Wireframe (atualizar)](./images/req13/follow-up-details-after-30-days.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** ao clicar em uma célula de consulta de retorno já realizada há mais de 30 dias no calendário.
- **Destino:** permite retornar ao calendário.

### 3. Campos (não editáveis)

| Nº  | Nome                | Descrição                                                         | Valores válidos | Tipo  | Restrições   |
| --- | ------------------- | ----------------------------------------------------------------- | --------------- | ----- | ------------ |
| 1   | Paciente            | Paciente do retorno                                               | -               | Texto | Não editável |
| 2   | Data                | Dia da semana e dia do mês da consulta                            | -               | Texto | Não editável |
| 3   | Horário             | Horário de início e término da consulta                           | -               | Texto | Não editável |
| 4   | Observação          | Observação registrada para o retorno                              | -               | Texto | Não editável |
| 5   | Consulta referência | Data e horário de início e fim da consulta que originou o retorno | -               | Texto | Não editável |

### 4. Comandos

| Nº  | Nome       | Ação                                                   | Restrições   |
| --- | ---------- | ------------------------------------------------------ | ------------ |
| 1   | Fechar (X) | Fecha o modal e retorna ao calendário                  | Nenhuma      |
| 2   | Cancelar   | Exibido desabilitado, pois a consulta já foi realizada | Desabilitado |
| 3   | Editar     | Exibido desabilitado, pois a consulta já foi realizada | Desabilitado |

---

## Cancelamento de Retorno

### 1. Leiaute sugerido

![Wireframe (atualizar)](./images/req13/cancel-follow-up.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acionado a partir do modal de detalhes da consulta de retorno ainda não realizada.
- **Destino:** após confirmação, retorna ao calendário e exibe mensagem de sucesso com calendário atualizado.

### 3. Campos

| Nº  | Nome   | Descrição                                 | Valores válidos | Formato | Tipo  | Restrições  |
| --- | ------ | ----------------------------------------- | --------------- | ------- | ----- | ----------- |
| 1   | Motivo | Texto explicando o motivo do cancelamento | -               | -       | Texto | Obrigatório |

### 4. Comandos

| Nº  | Nome                   | Ação                                                                                        | Restrições |
| --- | ---------------------- | ------------------------------------------------------------------------------------------- | ---------- |
| 1   | Voltar                 | Fecha o modal e retorna ao calendário                                                       | Nenhuma    |
| 2   | Confirmar cancelamento | Cancela a consulta de retorno, exibe mensagem de sucesso e retorna ao calendário atualizado | Nenhuma    |

---

## Edição de Consulta de Retorno

### 1. Leiaute sugerido

![Wireframe (atualizar)](./images/req13/edit-follow-up.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada pelo modal de detalhes da consulta de retorno ainda não realizada, ao clicar em "Editar".
- **Destino:** após salvar, retorna ao calendário e exibe mensagem de sucesso com o retorno atualizado.

### 3. Campos

| Nº  | Nome             | Descrição                                               | Valores válidos | Formato    | Tipo    | Restrições          |
| --- | ---------------- | ------------------------------------------------------- | --------------- | ---------- | ------- | ------------------- |
| 1   | Paciente         | Paciente associada ao retorno                           | -               | -          | Seleção | Não editável        |
| 2   | Tipo de consulta | Tipo de consulta associada ao retorno                   | -               | -          | Seleção | Não editável        |
| 3   | Data             | Data da consulta (deve ser válida e no futuro)          | -               | DD/MM/AAAA | Data    | Obrigatório, futura |
| 4   | Horário          | Seleção de horário entre os disponíveis pela enfermeira | -               | HH:MM      | Seleção | Obrigatório         |
| 5   | Observação       | Observação do retorno                                   | -               | Texto      | Texto   | Opcional            |

### 4. Comandos

| Nº  | Nome       | Ação                                                                         | Restrições                             |
| --- | ---------- | ---------------------------------------------------------------------------- | -------------------------------------- |
| 1   | Fechar (X) | Fecha o modal e retorna ao calendário                                        | Nenhuma                                |
| 2   | Cancelar   | Fecha o modal sem salvar alterações e retorna ao calendário                  | Nenhuma                                |
| 3   | Salvar     | Valida e salva alterações, atualiza o calendário e exibe mensagem de sucesso | Todos os campos obrigatórios validados |
