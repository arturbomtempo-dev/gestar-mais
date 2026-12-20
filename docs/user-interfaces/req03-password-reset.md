# Redefinir Senha

## Esqueceu a Senha

### 1. Leiaute sugerido

![Wireframe](./images/req03/forgot-password.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada a partir da tela de login, por meio da opção “Esqueceu a senha”.
- **Destino:** após envio do e-mail, exibe mensagem de confirmação.

### 3. Campos

| Nº  | Nome   | Descrição                                               | Valores válidos | Formato                                  | Tipo  | Restrições  |
| --- | ------ | ------------------------------------------------------- | --------------- | ---------------------------------------- | ----- | ----------- |
| 1   | E-mail | Endereço de e-mail do usuário para redefinição de senha | -               | Possuir @ e . (formato de e-mail válido) | Texto | Obrigatório |

### 4. Comandos

| Nº  | Nome        | Ação                                                             | Restrições                            |
| --- | ----------- | ---------------------------------------------------------------- | ------------------------------------- |
| 1   | Enviar      | Envia e-mail com instruções para redefinição de senha ao usuário | E-mail válido e cadastrado no sistema |
| 2   | Fazer login | Redireciona para a tela de login                                 | Nenhum                                |

---

## E-mail de Redefinição de Senha

### 1. Leiaute sugerido

![Wireframe do E-mail](./images/req03/reset-email.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acionado pelo sistema quando o usuário solicita redefinição de senha (tela "Esqueceu a senha").
- **Destino:** tela de redefinir senha (via botão ou link contido no e-mail).

### 3. Campos

| Nº  | Nome do Campo   | Descrição                                   | Valores válidos | Formato | Tipo  | Restrições   |
| --- | --------------- | ------------------------------------------- | --------------- | ------- | ----- | ------------ |
| 1   | Nome do usuário | Nome do usuário que solicitou a redefinição | -               | Texto   | Texto | Não editável |

### 4. Comandos

| Nº  | Nome                           | Ação                                                        | Restrições                                     |
| --- | ------------------------------ | ----------------------------------------------------------- | ---------------------------------------------- |
| 1   | Redefinir Senha                | Redireciona o usuário para a tela de redefinir senha        | Token de redefinição de senha não ter expirado |
| 2   | Link para Redefinição de Senha | Abre a página de redefinição de senha pelo link diretamente | Link válido e não expirado                     |

---

## Redefinir Senha

### 1. Leiaute sugerido

![Wireframe Redefinir Senha](./images/req03/reset-password.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** a partir do e-mail de redefinição (botão/link enviado).
- **Destino:** após sucesso, exibe mensagem de confirmação e redireciona/permite login.

### 3. Campos

| Nº  | Nome                 | Descrição                             | Valores válidos | Formato | Tipo  | Restrições                                                               |
| --- | -------------------- | ------------------------------------- | --------------- | ------- | ----- | ------------------------------------------------------------------------ |
| 1   | Nova senha           | Nova senha escolhida pelo usuário     |                 | -       | Senha | Obrigatório, mínimo 8 caracteres; letras, números e caracteres especiais |
| 2   | Confirmar nova senha | Repetir a nova senha para confirmação | -               | -       | Senha | Obrigatório; deve ser igual ao campo "Nova senha"                        |

### 4. Comandos

| Nº  | Nome              | Ação                                                      | Restrições                                           |
| --- | ----------------- | --------------------------------------------------------- | ---------------------------------------------------- |
| 1   | Redefinir Senha   | Valida campos, atualiza senha e exibe mensagem de sucesso | Senha atende regras e "Confirmar nova senha" é igual |
| 2   | Voltar para login | Redireciona para a tela de login                          | Nenhum                                               |

---
