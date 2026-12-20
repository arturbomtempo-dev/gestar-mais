# Cancelamento de Consulta pela Enfermeira

### 1. Leiaute sugerido

![Wireframe](./images/req17/cancel.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada pelo modal de detalhes da consulta, ao clicar em “Cancelar consulta”.
- **Destino:** após cancelamento, retorna ao calendário e exibe mensagem de sucesso: "Consulta cancelada com sucesso."

### 3. Campos

| Nº  | Nome   | Descrição                                 | Valores válidos | Formato | Tipo  | Restrições  |
| --- | ------ | ----------------------------------------- | --------------- | ------- | ----- | ----------- |
| 1   | Motivo | Motivo pelo qual a consulta foi cancelada | -               | -       | Texto | Obrigatório |

### 4. Comandos

| Nº  | Nome                   | Ação                                                  | Restrições               |
| --- | ---------------------- | ----------------------------------------------------- | ------------------------ |
| 1   | Voltar                 | Fecha o modal e retorna ao calendário                 | Nenhuma                  |
| 2   | Confirmar cancelamento | Cancela a consulta, exibe mensagem de sucesso e fecha | Requer motivo preenchido |
