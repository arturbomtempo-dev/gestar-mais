# Visualização de Consultas pela Enfermeira

## Calendário de Consultas

### 1. Leiaute sugerido

![Wireframe](./images/req18/calendar.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada após login da enfermeira pelo menu principal.
- **Destino:** permite acessar detalhes, edição ou cancelamento de consulta; redireciona para Gerenciar Horários.

### 3. Campos

| Nº  | Nome                    | Descrição                                              | Valores válidos | Formato | Tipo   | Restrições   |
| --- | ----------------------- | ------------------------------------------------------ | --------------- | ------- | ------ | ------------ |
| 1   | Mês/Ano                 | Mês e ano exibidos no topo do calendário               | -               | -       | Texto  | Não editável |
| 2   | Quantidade de consultas | Número total de consultas exibidas no mês/intervalo    | -               | -       | Texto  | Não editável |
| 3   | Célula de consulta      | Célula correspondente a uma consulta agendada (resumo) | -               | -       | Célula | Não editável |

### 4. Comandos

| Nº  | Nome               | Ação                                                                    | Restrições |
| --- | ------------------ | ----------------------------------------------------------------------- | ---------- |
| 1   | Filtrar por tipo   | Filtra consultas por tipo (passado / confirmado / agendado / cancelado) | Nenhum     |
| 2   | Filtrar por dia    | Exibe apenas o dia selecionado (detalhes diários)                       | Nenhum     |
| 3   | Filtrar por semana | Exibe a visão semanal                                                   | Nenhum     |
| 4   | Filtrar por mês    | Exibe a visão mensal (padrão)                                           | Nenhum     |
| 5   | Filtrar por ano    | Exibe a visão anual                                                     | Nenhum     |
| 6   | Gerenciar horários | Abre o modal de Gerenciar Horários                                      | Nenhum     |
| 7   | Mês anterior       | Navega para o mês anterior                                              | Nenhum     |
| 8   | Próximo mês        | Navega para o mês posterior                                             | Nenhum     |
| 9   | Detalhes           | Ao clicar em uma célula de consulta, abre a tela de detalhes            | Nenhum     |

---

## Detalhes da Consulta que ainda não foi realizada

### 1. Leiaute sugerido

![Wireframe](./images/req18/details.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada ao clicar em uma célula de consulta que ainda não foi realizada no calendário.
- **Destino:** permite acessar os modais de edição ou cancelamento de consulta, ou retornar ao calendário.

### 3. Campos

| Nº  | Nome        | Descrição                                              | Valores válidos | Formato | Tipo  | Restrições   |
| --- | ----------- | ------------------------------------------------------ | --------------- | ------- | ----- | ------------ |
| 1   | Responsável | Paciente responsável por agendar a consulta            | -               | -       | Texto | Não editável |
| 2   | Data        | Data e hora de início, fim e dia da semana da consulta | -               | -       | Texto | Não editável |
| 3   | Horário     | Horário de início e término da consulta                | -               | -       | Texto | Não editável |
| 4   | Observação  | Observações da consulta feita pela paciente            | -               | -       | Texto | Não editável |

### 4. Comandos

| Nº  | Nome              | Ação                                                 | Restrições |
| --- | ----------------- | ---------------------------------------------------- | ---------- |
| 1   | Fechar (X)        | Fecha o modal e retorna ao calendário                | Nenhum     |
| 2   | Editar            | Redireciona para o modal de edição de consulta       | Nenhum     |
| 3   | Cancelar consulta | Redireciona para o modal de cancelamento de consulta | Nenhum     |

## Detalhes da Consulta que foi realizada dentro dos últimos 30 dias

### 1. Leiaute sugerido

![Wireframe](./images/req18/details-after-appointment.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada ao clicar em uma célula de consulta já realizada dentro dos últimos 30 dias no calendário.
- **Destino:** permite acessar o formulário de agendamento de consultas de retorno e retornar ao calendário.

### 3. Campos

| Nº  | Nome        | Descrição                                              | Valores válidos | Formato | Tipo  | Restrições   |
| --- | ----------- | ------------------------------------------------------ | --------------- | ------- | ----- | ------------ |
| 1   | Paciente | Paciente responsável por agendar a consulta            | -               | -       | Texto | Não editável |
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

![Wireframe](./images/req18/details-after-30-days.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada ao clicar em uma célula de consulta já realizada a mais de 30 dias no calendário.
- **Destino:** permite retornar ao calendário.

### 3. Campos

| Nº  | Nome        | Descrição                                              | Valores válidos | Formato | Tipo  | Restrições   |
| --- | ----------- | ------------------------------------------------------ | --------------- | ------- | ----- | ------------ |
| 1   | Paciente | Paciente responsável por agendar a consulta            | -               | -       | Texto | Não editável |
| 2   | Data        | Data de início, fim e dia da semana da consulta | -               | -       | Texto | Não editável |
| 3   | Horário     | Horário de início e término da consulta                | -               | -       | Texto | Não editável |
| 4   | Observação  | Observações da consulta feita pela paciente            | -               | -       | Texto | Não editável |

### 4. Comandos

| Nº  | Nome              | Ação                                                 | Restrições |
| --- | ----------------- | ---------------------------------------------------- | ---------- |
| 1   | Fechar (X)        | Fecha o modal e retorna ao calendário                | Nenhum     |