# Confirmação de pagamento

## Detalhes da Consulta

### 1. Leiaute sugerido

![Wireframe](./images/req26/confirm-payment.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada pela enfermeira autenticada via card de consulta do calendário.
- **Destino:** abre modal de confirmação de pagamento ao clicar em "Confirmar pagamento"; botão "Editar" abre modal de edição; botão "Cancelar" abre modal de cancelamento; botão fechar (X) fecha o modal e volta ao calendário.

### 3. Campos

| Nº  | Nome             | Descrição                 | Valores válidos | Formato | Tipo  | Restrições   |
| --- | ---------------- | ------------------------- | --------------- | ------- | ----- | ------------ |
| 1   | Nome da paciente | Nome completo da paciente |                 |         | Texto | Não editável |
| 2   | Data e dia       | Data da consulta          |                 |         | Texto | Não editável |
| 3   | Horário          | Horário agendado          |                 |         | Texto | Não editável |
| 4   | Observação       | Observações da consulta   |                 |         | Texto | Não editável |

### 4. Comandos

| Nº  | Nome                | Ação                                                | Restrições |
| --- | ------------------- | --------------------------------------------------- | ---------- |
| 1   | X (Fechar)          | Fecha o modal de detalhes e volta para o calendário | Nenhum     |
| 2   | Editar              | Abre modal de edição                                | Nenhum     |
| 3   | Cancelar            | Abre modal de cancelamento de consulta              | Nenhum     |
| 4   | Confirmar pagamento | Abre modal de confirmação de pagamento              | Nenhum     |

---

## Modal: Confirmar Pagamento

### 1. Leiaute sugerido

![Wireframe](./images/req26/confirm-payment-modal.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acionado ao clicar em "Confirmar pagamento" no modal de detalhes da consulta.
- **Destino:** se confirmar pagamento, marca a consulta como paga e retorna ao calendário; se cancelar, fecha o modal de confirmação e retorna ao modal de detalhes.

### 3. Comandos

| Nº  | Nome      | Ação                                                                                  | Restrições / Observações |
| --- | --------- | ------------------------------------------------------------------------------------- | ------------------------ |
| 1   | Cancelar  | Fecha o modal de confirmação e retorna ao modal de detalhes                           | Nenhum                   |
| 2   | Confirmar | Confirma o pagamento, atualiza o status da consulta para "Pago" e volta ao calendário | Nenhum                   |
