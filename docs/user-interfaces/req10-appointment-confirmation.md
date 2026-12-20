# Confirmação de Consulta

## E-mail de confirmação

### 1. Leiaute sugerido

![Wireframe](./images/req10/confirmation-email.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** envio de e-mail de confirmação enviado 48 horas antes da consulta.
- **Destino:** ao confirmar, redireciona para a página de confirmação.

### 3. Campos

| Nº  | Nome             | Descrição                                 | Valores válidos | Formato | Tipo  | Restrições   |
| --- | ---------------- | ----------------------------------------- | --------------- | ------- | ----- | ------------ |
| 1   | Nome da paciente | Nome da paciente informado no agendamento | -               |         | Texto | Não editável |
| 2   | Serviço          | Serviço/ procedimento agendado            | -               |         | Texto | Não editável |
| 3   | Enfermeira       | Nome da enfermeira responsável            | -               |         | Texto | Não editável |
| 4   | Data             | Data agendada da consulta                 | -               |         | Texto | Não editável |
| 5   | Horário          | Horário agendado                          | -               |         | Texto | Não editável |

### 4. Comandos

| Nº  | Nome               | Ação                                                                            | Restrições |
| --- | ------------------ | ------------------------------------------------------------------------------- | ---------- |
| 1   | Confirmar consulta | Confirma a consulta com a enfermeira e redireciona para a página de confirmação | Nenhuma    |

---

## Página de Confirmação

### 1. Leiaute sugerido

![Wireframe](./images/req10/confirmation.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** botão "Confirmar consulta" na tela do e-mail de confirmação.
- **Destino:** nenhuma, apenas exibição de confirmação.
