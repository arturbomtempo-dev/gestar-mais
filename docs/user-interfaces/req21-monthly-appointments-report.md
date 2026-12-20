# Visualização de Relatório de Consultas Realizadas no Mês pela Enfermeira

## Listagem de Consultas

### 1. Leiaute sugerido

![Wireframe](./images/req21/monthly-report.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** Acessado pela enfermeira autenticada por meio do menu principal do sistema.
- **Destino:** Exibe informações das consultas ocorridas no mês selecionado.

### 3. Campos

| Nº  | Nome             | Descrição                               | Valores válidos                                                                                     | Formato | Tipo    | Restrições   |
| --- | ---------------- | --------------------------------------- | --------------------------------------------------------------------------------------------------- | ------- | ------- | ------------ |
| 1   | Data da consulta | Data em que a consulta foi realizada    | -                                                                                                   | -       | Texto   | Não editável |
| 2   | Paciente         | Nome da paciente da consulta            | -                                                                                                   | -       | Texto   | Não editável |
| 3   | Horário          | Horário de início e fim da consulta     | -                                                                                                   | -       | Texto   | Não editável |
| 4   | Valor            | Valor cobrado pela consulta             | -                                                                                                   | -       | Texto   | Não editável |
| 5   | Serviço          | Nome do serviço prestado na consulta    | -                                                                                                   | -       | Texto   | Não editável |
| 6   | Observação       | Observações anotadas na consulta        | -                                                                                                   | -       | Texto   | Não editável |
| 7   | Mês              | Mês desejado para busca das consultas   | Janeiro, Fevereiro, Março, Abril, Maio, Junho, Julho, Agosto, Setembro, Outubro, Novembro, Dezembro | -       | Seleção | Obrigatório  |
| 8   | Ano              | Ano desejado para a busca das consultas | Ano a partir de 2024                                                                                | -       | Seleção | Obrigatório  |

### 4. Comandos

| Nº  | Nome               | Ação                              | Restrições |
| --- | ------------------ | --------------------------------- | ---------- |
| 1   | Seta para esquerda | Exibe relatório do mês anterior   | Nenhuma    |
| 2   | Seta para direita  | Exibe relatório do mês posterior  | Nenhuma    |
| 3   | Imprimir relatório | Gera relatório em pdf para salvar | Nenhuma    |

---

## Arquivo do relatório para impressão

### 1. Leiaute sugerido

![Wireframe](./images/req21/report-file.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** Gerado a partir da tela de listagem de consultas ao clicar no botão Imprimir relatório.

### 3. Campos

| Nº  | Nome               | Descrição                                                                                  | Valores válidos                                                                                     | Formato | Tipo  | Restrições   |
| --- | ------------------ | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- | ------- | ----- | ------------ |
| 1   | Data da consulta   | Data em que a consulta foi realizada                                                       | -                                                                                                   | -       | Texto | Não editável |
| 2   | Paciente           | Nome da paciente da consulta                                                               | -                                                                                                   | -       | Texto | Não editável |
| 3   | Horário            | Horário de início e fim da consulta                                                        | -                                                                                                   | -       | Texto | Não editável |
| 4   | Valor              | Valor cobrado pela consulta                                                                | -                                                                                                   | -       | Texto | Não editável |
| 5   | Serviço            | Nome do serviço prestado na consulta                                                       | -                                                                                                   | -       | Texto | Não editável |
| 6   | Observação         | Observações anotadas na consulta                                                           | -                                                                                                   | -       | Texto | Não editável |
| 7   | Mês                | Mês referente as consultas do relatório                                                    | Janeiro, Fevereiro, Março, Abril, Maio, Junho, Julho, Agosto, Setembro, Outubro, Novembro, Dezembro | -       | Texto | Não editável |
| 8   | Ano                | Ano referente as consultas do relatório                                                    | Ano a partir de 2024                                                                                | -       | Texto | Não editável |
| 9   | Nome da enfermeira | Enfermeira responsável pelas consultas do relatório                                        | -                                                                                                   | -       | Texto | Não editável |
| 10  | Coren              | Código coren da enfermeira responsável                                                     | -                                                                                                   | -       | Texto | Não editável |
| 11  | Total de consultas | Quantidade total de consultas realizadas no mês até a data da geração do relatório         | -                                                                                                   | -       | Texto | Não editável |
| 12  | Valor Total        | Valor total faturado com as consultas realizadas no mês até a data de geração do relatório | -                                                                                                   | -       | Texto | Não editável |
