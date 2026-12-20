# Avaliar consulta

## Detalhes da Consulta

### 1. Leiaute sugerido

![Wireframe](./images/req11/rating.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada pela paciente autenticada via card de consulta do calendário.
- **Destino:** abre modal de avaliação ao clicar em "Avaliar"; botão fechar (X) fecha o modal e volta ao calendário.

### 3. Campos

| Nº  | Nome               | Descrição                                                           | Valores válidos | Formato | Tipo  | Restrições   |
| --- | ------------------ | ------------------------------------------------------------------- | --------------- | ------- | ----- | ------------ |
| 1   | Nome da enfermeira | Nome completo da enfermeira que realizou o serviço                  | -               | -       | Texto | Não editável |
| 2   | Data               | Data e dias em que a consulta ocorreu                               | -               | -       | Texto | Não editável |
| 3   | Horário            | Horário em que a consulta ocorreu                                   | -               | -       | Texto | Não editável |
| 4   | Pagamento          | Exibe informações referentes ao pagamento (se foi realizado ou não) | -               | -       | Texto | Não editável |

### 4. Comandos

| Nº  | Nome       | Ação                                                | Restrições |
| --- | ---------- | --------------------------------------------------- | ---------- |
| 1   | X (Fechar) | Fecha o modal de detalhes e volta para o calendário | Nenhuma    |
| 2   | Avaliar    | Abre modal de avaliação                             | Nenhuma    |

---

## Modal: Avaliação

### 1. Leiaute sugerido

![Wireframe](./images/req11/rating-modal.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acionado ao clicar em "Avaliar" no modal de detalhes da consulta.
- **Destino:** após avaliar, a consulta recebe a nota e retorna ao calendário.

### 3. Campos

| Nº  | Nome       | Descrição                                                 | Valores válidos | Formato | Tipo     | Restrições  |
| --- | ---------- | --------------------------------------------------------- | --------------- | ------- | -------- | ----------- |
| 1   | Nota       | Nota selecionada pela paciente para avaliação da consulta | 1 a 5           | -       | Numérico | Obrigatório |
| 2   | Comentário | Comentário sobre a consulta realizada                     | -               | -       | Texto    | Opcional    |

### 4. Comandos

| Nº  | Nome    | Ação                                                          | Restrições                               |
| --- | ------- | ------------------------------------------------------------- | ---------------------------------------- |
| 1   | Avaliar | Confirma a avaliação, fecha o modal e volta para o calendário | Nota da avaliação devidamente preenchida |
