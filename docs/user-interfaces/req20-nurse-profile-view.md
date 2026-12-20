# Visualização de Perfil de Enfermeira pela Paciente

## Listagem de Enfermeiras

### 1. Leiaute sugerido

![Wireframe](./images/req20/listing.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada por qualquer usuário do sistema via menu principal, opção "Profissionais".
- **Destino:** permite visualizar os cards de todas as enfermeiras cadastradas e abrir o modal de perfil da enfermeira.

### 3. Campos

| Nº  | Nome               | Descrição                           | Valores válidos | Formato | Tipo   | Restrições   |
| --- | ------------------ | ----------------------------------- | --------------- | ------- | ------ | ------------ |
| 1   | Imagem             | Foto da enfermeira exibida no card  | -               | -       | Imagem | Não editável |
| 2   | Nome da Enfermeira | Nome completo da profissional       | -               | -       | Texto  | Não editável |
| 3   | COREN              | Registro profissional da enfermeira | -               | -       | Texto  | Não editável |
| 4   | Serviço            | Serviço oferecido pela enfermeira   | -               | -       | Texto  | Não editável |
| 5   | E-mail             | E-mail de contato da enfermeira     | -               | -       | Texto  | Não editável |
| 6   | Telefone           | Telefone de contato da enfermeira   | -               | -       | Texto  | Não editável |

### 4. Comandos

| Nº  | Nome         | Ação                                            | Restrições |
| --- | ------------ | ----------------------------------------------- | ---------- |
| 1   | Ver Detalhes | Abre página com o perfil completo da enfermeira | Nenhuma    |

---

## Detalhes da Enfermeira

### 1. Leiaute sugerido

![Wireframe](./images/req20/details.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** botão “Ver Detalhes” no card da enfermeira na listagem.
- **Destino:** comando “Ver Horários” abre o modal de visualização dos horários da enfermeira.

### 3. Campos

Todos os campos da página são não editáveis.

| Nº  | Nome                               | Descrição                                    | Valores válidos | Formato | Tipo  | Restrições   |
| --- | ---------------------------------- | -------------------------------------------- | --------------- | ------- | ----- | ------------ |
| 1   | Nome da Enfermeira                 | Nome completo da profissional                | -               | -       | Texto | Não editável |
| 2   | COREN                              | Registro profissional da enfermeira          | -               | -       | Texto | Não editável |
| 3   | E-mail                             | E-mail de contato                            | -               | -       | Texto | Não editável |
| 4   | Telefone                           | Telefone de contato                          | -               | -       | Texto | Não editável |
| 5   | Biografia                          | Texto sobre a profissional                   | -               | -       | Texto | Não editável |
| 6   | Serviços associados                | Lista dos serviços relacionados à enfermeira | -               | -       | Texto | Não editável |
| 7   | Bairro                             | Bairro em que a enfermeira atende            | -               | -       | Texto | Não editável |
| 8   | Cidade                             | Cidade em que a enfermeira atende            | -               | -       | Texto | Não editável |
| 9   | CEP                                | Código postal                                | -               | -       | Texto | Não editável |
| 10  | Número                             | Número do endereço                           | -               | -       | Texto | Não editável |
| 11  | Complemento                        | Complemento do endereço                      | -               | -       | Texto | Não editável |
| 12  | Nome da paciente que fez avaliação | Nome da paciente                             | -               | -       | Texto | Não editável |
| 13  | Nota da consulta                   | Nota que a paciente deu para consulta        | -               | -       | Texto | Não editável |
| 14  | Avaliação da consulta              | Comentário da paciente sobre a consulta      | -               | -       | Texto | Não editável |

### 4. Comandos

| Nº  | Nome         | Ação                                                  | Restrições |
| --- | ------------ | ----------------------------------------------------- | ---------- |
| 1   | Ver Horários | Abre modal de visualização dos horários da enfermeira | Nenhuma    |
| 2   | Fechar       | Fecha o modal de perfil da enfermeira                 | Nenhuma    |
| 3   | Fechar (X)   | Fecha o modal de perfil da enfermeira                 | Nenhuma    |
