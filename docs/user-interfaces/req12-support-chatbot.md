# Chatbot de atendimento entre enfermeiras e pacientes

### 1. Leiaute sugerido

![Wireframe](./images/req12/chatbot.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** ícone flutuante na lateral inferior direita da plataforma.
- **Destino:** conversa em si, ou seja, a interface de chat entre enfermeira (ou bot) e paciente.

### 3. Campos

| Nº  | Nome                | Descrição                                                   | Valores válidos | Formato | Tipo   | Restrições / Observações  |
| --- | ------------------- | ----------------------------------------------------------- | --------------- | ------- | ------ | ------------------------- |
| 1   | Nome do bot         | Nome do chatbot/atendente digital da conversa               | -               | -       | Texto  | Não editável              |
| 2   | Imagem do bot       | Imagem ilustrativa do chatbot/atendente digital da conversa | -               | -       | Imagem | Não editável              |
| 3   | Horário             | Horário da mensagem enviada                                 | -               | HH:mm   | Texto  | Não editável              |
| 4   | Mensagem de envio   | Mensagem enviada pela paciente                              | -               | -       | Texto  | Obrigatório para o envio  |
| 5   | Mensagem de retorno | Mensagem enviada pelo bot ou enfermeira em resposta         | -               | -       | Texto  | Não editável pelo usuário |

### 4. Comandos

| Nº  | Nome             | Ação                                                                                     | Restrições                                |
| --- | ---------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------- |
| 1   | Abrir chat       | Ao clicar no ícone lateral inferior direito, abre o chatbot na plataforma (modal/painel) | Nenhuma                                   |
| 2   | Enviar mensagem  | Ao clicar no botão de enviar: valida o campo de input e envia a mensagem                 | Requer conteúdo no campo de input         |
| 3   | Fechar chat (X)  | Fecha o painel/modal do chatbot e retorna ao contexto anterior                           | Nenhuma                                   |
| 4   | Selecionar opção | Ao selecionar uma opção, redireciona o fluxo para a ação desejada pela paciente          | Ter enviado alguma mensagem anteriormente |
| 5   | Anexar arquivo   | Selecionar um arquivo do computador, clicar em "anexar"/"aplicar" e confirmar a seleção  | Requer arquivo ter sido selecionado       |
