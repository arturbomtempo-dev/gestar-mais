# Login

### 1. Leiaute sugerido

![Wireframe](./images/req02/login.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** acessada a partir do menu público do sistema, por meio da opção “Login”.
- **Destino:** após autenticação bem-sucedida, redireciona para o perfil do usuário.

### 3. Campos

| Nº  | Nome   | Descrição                                              | Valores válidos | Formato                                  | Tipo  | Restrições  |
| --- | ------ | ------------------------------------------------------ | --------------- | ---------------------------------------- | ----- | ----------- |
| 1   | E-mail | Endereço de e-mail do usuário para acesso à plataforma | -               | Possuir @ e . (formato de e-mail válido) | Texto | Obrigatório |
| 2   | Senha  | Senha do usuário para acesso à plataforma              | -               | -                                        | Texto | Obrigatório |

### 4. Comandos

| Nº  | Nome             | Ação                                                                      | Restrições                             |
| --- | ---------------- | ------------------------------------------------------------------------- | -------------------------------------- |
| 1   | Entrar           | Exibe mensagem de sucesso e redireciona para a tela de perfil. do usuário | Dados válidos e cadastrados no sistema |
| 2   | Voltar           | Redireciona para a tela acessada anteriormente pelo usuário               | Nenhum                                 |
| 3   | Esqueceu a senha | Redireciona para a tela de redefinição de senha                           | Nenhum                                 |
