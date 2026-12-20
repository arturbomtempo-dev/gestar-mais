# Alteração de Consulta pela Enfermeira

## Alteração da consulta pela enfermeira

### 1. Leiaute sugerido

![Wireframe](./images/req16/edit.png)

### 2. Relacionamentos com Outras Interfaces

- Origem: acessada pela tela de detalhes da consulta, ao clicar em “Editar”.
- Destino: após salvar, retorna ao calendário e exibe mensagem de sucesso.

### 3. Campos

| Nº  | Nome             | Descrição                                                            | Valores válidos | Formato | Tipo    | Restrições                                            |
| --- | ---------------- | -------------------------------------------------------------------- | --------------- | ------- | ------- | ----------------------------------------------------- |
| 1   | Nome da paciente | Nome da paciente                                                     | -               | -       | Seleção | Não editável                                          |
| 2   | Tipo de consulta | Serviço que será prestado                                            | -               | -       | Seleção | Não editável                                          |
| 3   | Data             | Data da consulta                                                     | -               | -       | Data    | Obrigatório, deve ser data válida                     |
| 4   | Horário          | Horário da consulta (escolhido entre horários válidos da enfermeira) | -               | -       | Seleção | Obrigatório, somente horários válidos pela enfermeira |
| 5   | Observação       | Informações adicionais                                               | -               | -       | Texto   | Não editável                                          |

### 4. Comandos

| Nº  | Nome     | Ação                     | Restrições                 |
| --- | -------- | ------------------------ | -------------------------- |
| 1   | Cancelar | Fecha o modal sem salvar | Nenhuma                    |
| 2   | Salvar   | Salva alterações         | Valida campos obrigatórios |

---

## Detalhes da Consulta

### 1. Leiaute sugerido

![Wireframe](./images/req16/details.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada pela tela de calendário, ao clicar em uma célula de consulta.
- **Destino:** exibe os dados da consulta, permitindo também ir para a tela de edição e cancelamento da consulta.

### 3. Campos

| Nº  | Nome             | Descrição                                        | Valores válidos | Formato | Tipo  | Restrições   |
| --- | ---------------- | ------------------------------------------------ | --------------- | ------- | ----- | ------------ |
| 1   | Nome da paciente | Nome da paciente                                 | -               | -       | Texto | Não editável |
| 2   | Data             | Dia da semana e data da consulta                 | -               | -       | Texto | Não editável |
| 3   | Horário          | Descrição do horário de início e fim da consulta | -               | -       | Texto | Não editável |
| 4   | Início / Término | Horário de início e término da consulta          | -               | -       | Texto | Não editável |
| 5   | Observação       | Observação registrada                            | -               | -       | Texto | Não editável |

### 4. Comandos

| Nº  | Nome       | Ação                                     | Restrições |
| --- | ---------- | ---------------------------------------- | ---------- |
| 1   | Fechar (X) | Fecha o modal de detalhes                | Nenhuma    |
| 2   | Editar     | Abre o modal de edição                   | Nenhuma    |
| 3   | Cancelar   | Abre o modal de cancelamento da consulta | Nenhuma    |
