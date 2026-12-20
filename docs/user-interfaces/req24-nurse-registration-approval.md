# Aprovação/rejeição de cadastro de enfermeira

## Gerenciamento de enfermeiras

### 1. Leiaute sugerido

![Wireframe](./images/req24/nurse-management.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada pela usuária com perfil Administradora a partir do menu principal → "Gerenciar enfermeiras".
- **Destino:** permite aprovar ou rejeitar o cadastro da enfermeira; a ação atualiza o campo Status (valores: aprovada, rejeitada, pendente, desassociada) e persiste essa alteração no sistema.

### 3. Campos

| Nº  | Nome               | Descrição                           | Valores válidos                             | Formato | Tipo   | Restrições   |
| --- | ------------------ | ----------------------------------- | ------------------------------------------- | ------- | ------ | ------------ |
| 1   | Imagem             | Foto da enfermeira exibida no card  | -                                           | -       | Imagem | Não editável |
| 2   | Nome da Enfermeira | Nome completo da profissional       | -                                           | -       | Texto  | Não editável |
| 3   | COREN              | Registro profissional da enfermeira | -                                           | -       | Texto  | Não editável |
| 4   | Status             | Status atual do cadastro            | aprovada, rejeitada, pendente, desassociada | -       | Texto  | Não editável |

### 4. Comandos

| Nº  | Nome               | Ação                                                      | Restrições |
| --- | ------------------ | --------------------------------------------------------- | ---------- |
| 1   | Ver Detalhes       | Abre modal com o perfil completo da enfermeira            | Nenhum     |
| 2   | Alternar Aprovação | Toggle que aprova ou rejeita o cadastro (atualiza Status) | Nenhum     |

## Modal para aprovar enfermeira

### 1. Leiaute sugerido

![Wireframe](./images/req24/approve.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acionado ao clicar no toggle de aceitar na tela "Gerenciar enfermeiras".
- **Destino:** volta para a tela de gerenciamento com o Status da enfermeira atualizado para "aprovada".

### 3. Campos

| Nº  | Nome               | Descrição                         | Valores válidos | Formato | Tipo  | Restrições   |
| --- | ------------------ | --------------------------------- | --------------- | ------- | ----- | ------------ |
| 1   | Nome da Enfermeira | Nome da enfermeira a ser aprovada | -               | -       | Texto | Não editável |

### 4. Comandos

| Nº  | Nome      | Ação                                                            | Restrições |
| --- | --------- | --------------------------------------------------------------- | ---------- |
| 1   | Cancelar  | Fecha o modal e volta para a tela de gerenciar enfermeiras      | Nenhum     |
| 2   | Confirmar | Aprova o cadastro da enfermeira na plataforma (atualiza Status) | Nenhum     |

## Modal para rejeitar enfermeira

### 1. Leiaute sugerido

![Wireframe](./images/req24/reject.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acionado ao clicar no toggle de rejeitar na tela "Gerenciar enfermeiras".
- **Destino:** volta para a tela de gerenciamento com o Status da enfermeira atualizado para "rejeitada" (não permitirá acesso à plataforma).

### 3. Campos

| Nº  | Nome               | Descrição                          | Valores válidos | Formato | Tipo  | Restrições   |
| --- | ------------------ | ---------------------------------- | --------------- | ------- | ----- | ------------ |
| 1   | Nome da Enfermeira | Nome da enfermeira a ser rejeitada | -               | -       | Texto | Não editável |

### 4. Comandos

| Nº  | Nome      | Ação                                                             | Restrições |
| --- | --------- | ---------------------------------------------------------------- | ---------- |
| 1   | Cancelar  | Fecha o modal e volta para a tela de gerenciar enfermeiras       | Nenhum     |
| 2   | Confirmar | Rejeita o cadastro da enfermeira na plataforma (atualiza Status) | Nenhum     |
