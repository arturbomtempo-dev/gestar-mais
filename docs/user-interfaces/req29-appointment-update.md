# Alteração de Consulta

## E-mails de Notificação de Alteração

### E-mail para Enfermeira

#### 1. Leiaute sugerido

![Wireframe](./images/req29/nurse-view.jpg)

#### 2. Relacionamentos com Outras Interfaces

- **Origem:** gerado automaticamente quando uma consulta é atualizada (mudança de data, horário ou outro dado relevante) pela paciente ou pela enfermeira.
- **Destino:** volta para o site (página da consulta / painel da enfermeira).

#### 3. Campos

| Nº  | Nome                       | Descrição                                     | Valores válidos | Formato | Tipo  | Restrições   |
| --- | -------------------------- | --------------------------------------------- | --------------- | ------- | ----- | ------------ |
| 1   | Data anterior              | Data da consulta antes da alteração           | -               | -       | Texto | Não editável |
| 2   | Data atualizada            | Nova data da consulta após a alteração        | -               | -       | Texto | Não editável |
| 3   | Horário anterior           | Horário anterior da consulta                  | -               | -       | Texto | Não editável |
| 4   | Horário atualizado         | Novo horário da consulta                      | -               | -       | Texto | Não editável |
| 5   | Serviço                    | Tipo de serviço da consulta                   | -               | -       | Texto | Não editável |
| 6   | Data e horário atualizados | Informações consolidadas da nova consulta     | -               | -       | Texto | Não editável |
| 7   | Paciente                   | Nome da paciente que teve a consulta alterada | -               | -       | Texto | Não editável |

---

### E-mail para Paciente

#### 1. Leiaute sugerido

![Wireframe](./images/req29/patient-view.jpg)

#### 2. Relacionamentos com Outras Interfaces

- **Origem:** gerado automaticamente quando uma consulta é atualizada (mudança de data, horário ou outro dado relevante) pela paciente ou pela enfermeira.
- **Destino:** volta para o site (página da consulta / área do paciente).

#### 3. Campos

| Nº  | Nome                       | Descrição                                                                 | Valores válidos | Formato | Tipo  | Restrições   |
| --- | -------------------------- | ------------------------------------------------------------------------- | --------------- | ------- | ----- | ------------ |
| 1   | Data anterior              | Data da consulta antes da alteração                                       | -               | -       | Texto | Não editável |
| 2   | Data atualizada            | Nova data da consulta após a alteração                                    | -               | -       | Texto | Não editável |
| 3   | Horário anterior           | Horário anterior da consulta                                              | -               | -       | Texto | Não editável |
| 4   | Horário atualizado         | Novo horário da consulta                                                  | -               | -       | Texto | Não editável |
| 5   | Serviço                    | Tipo de serviço da consulta                                               | -               | -       | Texto | Não editável |
| 6   | Data e horário atualizados | Informações consolidadas da nova consulta                                 | -               | -       | Texto | Não editável |
| 7   | Enfermeira                 | Nome da enfermeira responsável pela consulta                              | -               | -       | Texto | Não editável |
| 8   | Alerta                     | Mensagem solicitando confirmação de disponibilidade para a nova data/hora | -               | -       | Texto | Não editável |
