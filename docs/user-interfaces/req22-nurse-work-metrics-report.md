# Relatório de Métricas de Trabalho da Enfermeira

### 1. Leiaute sugerido

![Wireframe](./images/req22/report.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** ao selecionar a opção "Relatório de Métricas de Trabalho" pelo menu principal, acessada pela enfermeira autenticada.
- **Destino:** exibição dos relatórios de métricas de trabalho com base no período (data de início e data de fim) selecionado pela enfermeira.

### 3. Campos

| Nº  | Nome                             | Descrição                                                                 | Valores válidos | Formato | Tipo     | Restrições   |
| --- | -------------------------------- | ------------------------------------------------------------------------- | --------------- | ------- | -------- | ------------ |
| 1   | Data de início                   | Data inicial do período do relatório                                      | -               | -       | Data     | Obrigatório  |
| 2   | Data de fim                      | Data final do período do relatório                                        | -               | -       | Data     | Obrigatório  |
| 3   | Total de Horas Trabalhadas       | Soma total das horas trabalhadas no período selecionado                   | -               | -       | Numérico | Não editável |
| 4   | Total de Consultas               | Quantidade total de consultas realizadas no período                       | -               | -       | Inteiro  | Não editável |
| 5   | Horas Trabalhadas no Dia         | Valor de horas trabalhadas por dia (item exibido no gráfico de série)     | -               | -       | Numérico | Não editável |
| 6   | Porcentagem de Consulta por Tipo | Percentual de consultas por tipo de serviço (exibido em gráfico de pizza) | -               | -       | Numérico | Não editável |
| 7   | Quantidade de Serviço por Tipo   | Quantidade total de cada tipo de serviço (exibido em gráfico de coluna)   | -               | -       | Inteiro  | Não editável |

### 4. Comandos

| Nº  | Nome            | Ação                                                                                      | Restrições                                |
| --- | --------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------- |
| 1   | Gerar Relatório | Atualiza/gera a visualização completa (campos e gráficos) com base nas datas selecionadas | Data de início e Data de fim obrigatórias |
