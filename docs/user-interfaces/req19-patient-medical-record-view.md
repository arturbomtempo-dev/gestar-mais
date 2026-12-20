# Visualização Do Prontuário Pela Paciente

## Visualização de Prontuários

### 1. Leiaute sugerido

![Wireframe](./images/req19/view.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** ao clicar em "Prontuário" dentro do contexto de uma paciente logada, a tela de visualização de prontuários é exibida.
- **Destino:** permite ver todos os prontuários já criados ou e baixar prontuários em PDF.

### 3. Campos

| Nº  | Nome                         | Descrição                                                       | Valores válidos | Formato | Tipo  | Restrições   |
| --- | ---------------------------- | --------------------------------------------------------------- | --------------- | ------- | ----- | ------------ |
| 1   | Data                         | Data de criação do prontuário                                   | -               | -       | Texto | Não editável |
| 2   | Queixa Principal             | Descrição da queixa principal da paciente                       | -               | -       | Texto | Não editável |
| 3   | História da Doença Atual     | Histórico de doenças relevantes                                 | -               | -       | Texto | Não editável |
| 4   | História Pregressa           | Antecedentes pessoais da paciente                               | -               | -       | Texto | Não editável |
| 5   | História Familiar            | Histórico de doenças familiares                                 | -               | -       | Texto | Não editável |
| 6   | Necessidades Psicobiológicas | Avaliação das necessidades psicobiológicas da paciente          | -               | -       | Texto | Não editável |
| 7   | Necessidades Sociais         | Avaliação das necessidades sociais da paciente                  | -               | -       | Texto | Não editável |
| 8   | Necessidades Espirituais     | Avaliação das necessidades espirituais da paciente              | -               | -       | Texto | Não editável |
| 9   | Pressão Arterial             | Valor da pressão arterial registrada                            | -               | -       | Texto | Não editável |
| 10  | Frequência Cardíaca          | Batimentos por minuto                                           | -               | -       | Texto | Não editável |
| 11  | Temperatura                  | Temperatura corporal                                            | -               | -       | Texto | Não editável |
| 12  | Frequência Respiratória      | Respirações por minuto                                          | -               | -       | Texto | Não editável |
| 13  | Ferro                        | Nível de ferro no organismo                                     | -               | -       | Texto | Não editável |
| 14  | Descrição do Exame Físico    | Observações do exame físico                                     | -               | -       | Texto | Não editável |
| 15  | Dados do Hemograma           | Resultados dos exames de hemograma                              | -               | -       | Texto | Não editável |
| 16  | Medidas Antropométricas      | Peso, altura, IMC e outras medidas corporais                    | -               | -       | Texto | Não editável |
| 17  | Testes Rápidos               | Resultados de testes rápidos realizados                         | -               | -       | Texto | Não editável |
| 18  | Diagnósticos                 | Diagnóstico realizado e avaliação clínica                       | -               | -       | Texto | Não editável |
| 19  | Resultados Esperados         | Resultados esperados do plano de cuidados                       | -               | -       | Texto | Não editável |
| 20  | Intervenções de Enfermagem   | Intervenções e procedimentos de enfermagem propostos            | -               | -       | Texto | Não editável |
| 21  | Evolução                     | Observações adicionais e evolução do quadro clínico da paciente | -               | -       | Texto | Não editável |

### 4. Comandos

| Nº  | Nome            | Ação                                                                  | Restrições |
| --- | --------------- | --------------------------------------------------------------------- | ---------- |
| 1   | Exportar PDF    | Baixa o prontuário selecionado em formato PDF                         | Nenhuma    |
| 2   | Visualizar Mais | Ao clicar em um card, expande e mostra detalhes completos da consulta | Nenhuma    |

## Prontuário em PDF

### 1. Leiaute sugerido

![Wireframe](./images/req19/pdf-page-1.png)
![Wireframe](./images/req19/pdf-page-2.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** ao baixar o PDF do prontuário a partir da tela de visualização (ou via opção "Exportar PDF") no sistema.
- **Destino:** exibe os dados do prontuário em formato PDF.

### 3. Campos

| Nº  | Nome                         | Descrição                                                       | Valores válidos | Formato | Tipo  | Restrições   |
| --- | ---------------------------- | --------------------------------------------------------------- | --------------- | ------- | ----- | ------------ |
| 1   | Enfermeira                   | Nome da enfermeira responsável                                  | -               | -       | Texto | Não editável |
| 2   | Paciente                     | Paciente atendida                                               | -               | -       | Texto | Não editável |
| 3   | Queixa Principal             | Descrição da queixa principal da paciente                       | -               | -       | Texto | Não editável |
| 4   | História da Doença Atual     | Histórico de doenças relevantes                                 | -               | -       | Texto | Não editável |
| 5   | História Pregressa           | Antecedentes pessoais da paciente                               | -               | -       | Texto | Não editável |
| 6   | História Familiar            | Histórico de doenças familiares                                 | -               | -       | Texto | Não editável |
| 7   | Necessidades Psicobiológicas | Avaliação das necessidades psicobiológicas da paciente          | -               | -       | Texto | Não editável |
| 8   | Necessidades Sociais         | Avaliação das necessidades sociais da paciente                  | -               | -       | Texto | Não editável |
| 9   | Necessidades Espirituais     | Avaliação das necessidades espirituais da paciente              | -               | -       | Texto | Não editável |
| 10  | Pressão Arterial             | Valor da pressão arterial registrada                            | -               | -       | Texto | Não editável |
| 11  | Frequência Cardíaca          | Batimentos por minuto                                           | -               | -       | Texto | Não editável |
| 12  | Temperatura                  | Temperatura corporal                                            | -               | -       | Texto | Não editável |
| 13  | Frequência Respiratória      | Respirações por minuto                                          | -               | -       | Texto | Não editável |
| 14  | Ferro                        | Nível de ferro no organismo                                     | -               | -       | Texto | Não editável |
| 15  | Descrição do Exame Físico    | Observações do exame físico                                     | -               | -       | Texto | Não editável |
| 16  | Dados do Hemograma           | Resultados dos exames de hemograma                              | -               | -       | Texto | Não editável |
| 17  | Medidas Antropométricas      | Peso, altura, IMC e outras medidas corporais                    | -               | -       | Texto | Não editável |
| 18  | Testes Rápidos               | Resultados de testes rápidos realizados                         | -               | -       | Texto | Não editável |
| 19  | Diagnósticos                 | Diagnóstico realizado e avaliação clínica                       | -               | -       | Texto | Não editável |
| 20  | Resultados Esperados         | Resultados esperados do plano de cuidados                       | -               | -       | Texto | Não editável |
| 21  | Intervenções de Enfermagem   | Intervenções e procedimentos de enfermagem propostos            | -               | -       | Texto | Não editável |
| 22  | Evolução                     | Observações adicionais e evolução do quadro clínico da paciente | -               | -       | Texto | Não editável |
| 23  | Data                         | Data de geração do prontuário                                   | -               | -       | Texto | Não editável |
