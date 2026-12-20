# Visualização de Horários

## Perfil da enfermeira

### 1. Leiaute sugerido

![Wireframe](./images/req08/profile.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** exibida automaticamente após clicar no card de enfermeira.
- **Destino:** ao clicar em "Ver horários", abre o modal de gerenciamento de horários; os botões "Fechar" e "X" fecham o modal/perfil.

### 3. Campos (todos não editáveis)

| Nº  | Nome              | Descrição                                   | Valores válidos | Formato           | Tipo   | Restrições   |
| --- | ----------------- | ------------------------------------------- | --------------- | ----------------- | ------ | ------------ |
| 1   | Imagem            | Imagem da enfermeira                        | -               | -                 | Imagem | Não editável |
| 2   | Nome              | Nome completo da enfermeira                 | -               | -                 | Texto  | Não editável |
| 3   | Ordem (COREN)     | Número da ordem profissional (COREN)        | -               | COREN‑UF‑XXXXX    | Texto  | Não editável |
| 4   | E-mail            | Endereço de e‑mail                          | -               | Formato de e‑mail | Texto  | Não editável |
| 5   | Telefone          | Telefone de contato                         | -               | (XX) XXXXX‑XXXX   | Texto  | Não editável |
| 6   | Biografia         | Resumo profissional/descrição               | -               | -                 | Texto  | Não editável |
| 7   | Serviço associado | Serviço ou unidade vinculada                | -               | -                 | Texto  | Não editável |
| 8   | CEP               | CEP do local de atendimento                 | -               | XXXXX‑XX          | Texto  | Não editável |
| 9   | Cidade            | Cidade do local de atendimento              | -               | -                 | Texto  | Não editável |
| 10  | Bairro            | Bairro do local de atendimento              | -               | -                 | Texto  | Não editável |
| 11  | Logradouro        | Logradouro do local de atendimento          | -               | -                 | Texto  | Não editável |
| 12  | Número            | Número do endereço                          | -               | -                 | Texto  | Não editável |
| 13  | Complemento       | Complemento do endereço (apt., bloco, etc.) | -               | -                 | Texto  | Não editável |

### 4. Comandos

| Nº  | Nome         | Ação                                      | Restrições |
| --- | ------------ | ----------------------------------------- | ---------- |
| 1   | Ver horários | Abre o modal de gerenciamento de horários | Nenhum     |
| 2   | Fechar       | Fecha o modal/perfil                      | Nenhum     |
| 3   | Fechar (X)   | Fecha o modal/perfil                      | Nenhum     |

---

## Visualizar horários de atendimento da enfermeira

### 1. Leiaute sugerido

![Wireframe](./images/req08/schedules.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** botão "Ver horários" na tela de perfil da enfermeira.
- **Destino:** configurações são salvas no sistema; ao fechar o modal, retorna-se à tela de perfil.

### 3. Campos

| Nº  | Nome           | Descrição                         | Valores válidos | Formato | Tipo    | Restrições   |
| --- | -------------- | --------------------------------- | --------------- | ------- | ------- | ------------ |
| 1   | Horário Início | Horário de início do atendimento  | -               | HH:mm   | Horário | Não editável |
| 2   | Horário Fim    | Horário de término do atendimento | -               | HH:mm   | Horário | Não editável |

### 4. Comandos

| Nº  | Nome   | Ação          | Restrições |
| --- | ------ | ------------- | ---------- |
| 1   | Fechar | Fecha o modal | Nenhum     |
