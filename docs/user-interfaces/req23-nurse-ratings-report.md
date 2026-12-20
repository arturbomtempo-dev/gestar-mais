# Relatório de Avaliações da Enfermeira

### 1. Leiaute sugerido

![Wireframe](./images/req23/report.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** ao selecionar a opção "Relatório de Avaliações" pelo menu, acessada pela enfermeira autenticada.
- **Destino:** exibição dos relatórios de avaliações com base no período (data de início e data de fim) selecionado pela enfermeira.

### 3. Campos

| Nº  | Nome                  | Descrição                                                     | Valores válidos | Formato | Tipo     | Restrições   |
| --- | --------------------- | ------------------------------------------------------------- | --------------- | ------- | -------- | ------------ |
| 1   | Data de início        | Data inicial do período do relatório                          | -               | -       | Data     | Obrigatório  |
| 2   | Data de fim           | Data final do período do relatório                            | -               | -       | Data     | Obrigatório  |
| 3   | Média geral           | Média das avaliações (escala de 0 a 5)                             | -               | -       | Numérico | Não editável |
| 4   | Total de avaliações   | Quantidade total de avaliações no período                     | -               | -       | Inteiro  | Não editável |
| 5   | Nota máxima           | Maior nota recebida no período                                | -               | -       | Numérico | Não editável |
| 6   | Nota mínima           | Menor nota recebida no período                                | -               | -       | Numérico | Não editável |
| 7   | Média da nota diária  | Média da nota do dia exibida no gráfico                       | -               | -       | Numérico | Não editável |
| 8   | Nº avaliações diárias | Número de avaliações do dia exibido no gráfico correspondente | -               | -       | Inteiro  | Não editável |

### 4. Comandos

| Nº  | Nome            | Ação                                                                                   | Restrições                                |
| --- | --------------- | -------------------------------------------------------------------------------------- | ----------------------------------------- |
| 1   | Gerar Relatório | Gera/atualiza o relatório completo (campos e gráficos) com base nas datas selecionadas | Data de início e Data de fim obrigatórias |
