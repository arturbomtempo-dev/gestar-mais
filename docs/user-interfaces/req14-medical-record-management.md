# Gerenciamento de Prontuário pela Enfermeira

## Gerar Prontuário

### 1. Leiaute sugerido

![Wireframe](./images/req14/generate.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** ao clicar em "Prontuário" dentro do contexto de uma enfermeira logada e selecionar o botão "Novo Prontuário".
- **Destino:** ao salvar com sucesso, exibe mensagem de confirmação, retorna à tela de visualização de prontuários e exibe um card com o prontuário cadastrado.

### 3. Campos

| Nº  | Nome                         | Descrição                                                       | Valores válidos | Formato | Tipo  | Restrições   |
| --- | ---------------------------- | --------------------------------------------------------------- | --------------- | ------- | ----- | ------------ |
| 1   | Enfermeira                   | Nome da enfermeira responsável                                  | -               | -       | Texto | Não editável |
| 2   | Paciente                     | Paciente atendida                                               | -               | -       | Texto | Não editável |
| 3   | Queixa Principal             | Descrição da queixa principal da paciente                       | -               | -       | Texto | Obrigatório  |
| 4   | História da Doença Atual     | Histórico de doenças relevantes                                 | -               | -       | Texto | Obrigatório  |
| 5   | História Pregressa           | Antecedentes pessoais da paciente                               | -               | -       | Texto | Obrigatório  |
| 6   | História Familiar            | Histórico de doenças familiares                                 | -               | -       | Texto | Obrigatório  |
| 7   | Necessidades Psicobiológicas | Avaliação das necessidades psicobiológicas da paciente          | -               | -       | Texto | Obrigatório  |
| 8   | Necessidades Sociais         | Avaliação das necessidades sociais da paciente                  | -               | -       | Texto | Obrigatório  |
| 9   | Necessidades Espirituais     | Avaliação das necessidades espirituais da paciente              | -               | -       | Texto | Obrigatório  |
| 10  | Pressão Arterial             | Valor da pressão arterial registrada                            | -               | -       | Texto | Obrigatório  |
| 11  | Frequência Cardíaca          | Batimentos por minuto                                           | -               | -       | Texto | Obrigatório  |
| 12  | Temperatura                  | Temperatura corporal                                            | -               | -       | Texto | Obrigatório  |
| 13  | Frequência Respiratória      | Respirações por minuto                                          | -               | -       | Texto | Obrigatório  |
| 14  | Ferro                        | Nível de ferro no organismo                                     | -               | -       | Texto | Obrigatório  |
| 15  | Descrição do Exame Físico    | Observações do exame físico                                     | -               | -       | Texto | Obrigatório  |
| 16  | Dados do Hemograma           | Resultados dos exames de hemograma                              | -               | -       | Texto | Obrigatório  |
| 17  | Medidas Antropométricas      | Peso, altura, IMC e outras medidas corporais                    | -               | -       | Texto | Obrigatório  |
| 18  | Testes Rápidos               | Resultados de testes rápidos realizados                         | -               | -       | Texto | Obrigatório  |
| 19  | Diagnósticos                 | Diagnóstico realizado e avaliação clínica                       | -               | -       | Texto | Obrigatório  |
| 20  | Resultados Esperados         | Resultados esperados do plano de cuidados                       | -               | -       | Texto | Obrigatório  |
| 21  | Intervenções de Enfermagem   | Intervenções e procedimentos de enfermagem propostos            | -               | -       | Texto | Obrigatório  |
| 22  | Evolução                     | Observações adicionais e evolução do quadro clínico da paciente | -               | -       | Texto | Obrigatório  |

### 4. Comandos

| Nº  | Nome              | Ação                                                                                        | Restrições                             |
| --- | ----------------- | ------------------------------------------------------------------------------------------- | -------------------------------------- |
| 1   | Cancelar          | Fecha o formulário e retorna à tela de visualização de prontuários                          | Nenhuma                                |
| 2   | Salvar Prontuário | Valida campos obrigatórios, cadastra o prontuário, mostra mensagem e retorna à visualização | Todos os campos obrigatórios validados |

## Visualização de Prontuários

### 1. Leiaute sugerido

![Wireframe](./images/req14/view.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** ao clicar em "Prontuário" dentro do contexto de uma enfermeira logada, a tela de visualização de prontuários é exibida.
- **Destino:** permite ver todos os prontuários já criados ou navegar para "Novo Prontuário" para cadastrar um novo prontuário.

### 3. Campos

| Nº  | Nome                         | Descrição                                                       | Valores válidos | Formato | Tipo  | Restrições   |
| --- | ---------------------------- | --------------------------------------------------------------- | --------------- | ------- | ----- | ------------ |
| 1   | Enfermeira                   | Nome da enfermeira responsável                                  | -               | -       | Texto | Não editável |
| 2   | Paciente                     | Paciente atendida                                               | -               | -       | Texto | Não editável |
| 3   | E-mail                       | E-mail da paciente atendida                                     | -               | -       | Texto | Não editável |
| 4   | Queixa Principal             | Descrição da queixa principal da paciente                       | -               | -       | Texto | Não editável |
| 5   | História da Doença Atual     | Histórico de doenças relevantes                                 | -               | -       | Texto | Não editável |
| 6   | História Pregressa           | Antecedentes pessoais da paciente                               | -               | -       | Texto | Não editável |
| 7   | História Familiar            | Histórico de doenças familiares                                 | -               | -       | Texto | Não editável |
| 8   | Necessidades Psicobiológicas | Avaliação das necessidades psicobiológicas da paciente          | -               | -       | Texto | Não editável |
| 9   | Necessidades Sociais         | Avaliação das necessidades sociais da paciente                  | -               | -       | Texto | Não editável |
| 10  | Necessidades Espirituais     | Avaliação das necessidades espirituais da paciente              | -               | -       | Texto | Não editável |
| 11  | Pressão Arterial             | Valor da pressão arterial registrada                            | -               | -       | Texto | Não editável |
| 12  | Frequência Cardíaca          | Batimentos por minuto                                           | -               | -       | Texto | Não editável |
| 13  | Temperatura                  | Temperatura corporal                                            | -               | -       | Texto | Não editável |
| 14  | Frequência Respiratória      | Respirações por minuto                                          | -               | -       | Texto | Não editável |
| 15  | Ferro                        | Nível de ferro no organismo                                     | -               | -       | Texto | Não editável |
| 16  | Descrição do Exame Físico    | Observações do exame físico                                     | -               | -       | Texto | Não editável |
| 17  | Dados do Hemograma           | Resultados dos exames de hemograma                              | -               | -       | Texto | Não editável |
| 18  | Medidas Antropométricas      | Peso, altura, IMC e outras medidas corporais                    | -               | -       | Texto | Não editável |
| 19  | Testes Rápidos               | Resultados de testes rápidos realizados                         | -               | -       | Texto | Não editável |
| 20  | Diagnósticos                 | Diagnóstico realizado e avaliação clínica                       | -               | -       | Texto | Não editável |
| 21  | Resultados Esperados         | Resultados esperados do plano de cuidados                       | -               | -       | Texto | Não editável |
| 22  | Intervenções de Enfermagem   | Intervenções e procedimentos de enfermagem propostos            | -               | -       | Texto | Não editável |
| 23  | Evolução                     | Observações adicionais e evolução do quadro clínico da paciente | -               | -       | Texto | Não editável |

### 4. Comandos

| Nº  | Nome            | Ação                                                                  | Restrições |
| --- | --------------- | --------------------------------------------------------------------- | ---------- |
| 1   | Novo Prontuário | Redireciona para a tela de gerar um novo prontuário                   | Nenhuma    |
| 2   | Editar          | Abre a tela de edição do prontuário selecionado                       | Nenhuma    |
| 3   | Exportar PDF    | Baixa o prontuário selecionado em formato PDF                         | Nenhuma    |
| 4   | Visualizar Mais | Ao clicar em um card, expande e mostra detalhes completos da consulta | Nenhuma    |

## Editar Prontuário

### 1. Leiaute sugerido

![Wireframe](./images/req14/edit.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** ao selecionar um item na tela de visualização de prontuários e clicar no botão "Editar" referente ao prontuário desejado.
- **Destino:** permite editar os dados do prontuário selecionado; ao salvar as alterações, os dados são atualizados conforme solicitado e o usuário retorna à tela de visualização de prontuários.

### 3. Campos

| Nº  | Nome                         | Descrição                                                       | Valores válidos | Formato | Tipo  | Restrições   |
| --- | ---------------------------- | --------------------------------------------------------------- | --------------- | ------- | ----- | ------------ |
| 1   | Enfermeira                   | Nome da enfermeira responsável                                  | -               | -       | Texto | Não editável |
| 2   | Paciente                     | Paciente atendida                                               | -               | -       | Texto | Não editável |
| 3   | Queixa Principal             | Descrição da queixa principal da paciente                       | -               | -       | Texto | Obrigatório  |
| 4   | História da Doença Atual     | Histórico de doenças relevantes                                 | -               | -       | Texto | Obrigatório  |
| 5   | História Pregressa           | Antecedentes pessoais da paciente                               | -               | -       | Texto | Obrigatório  |
| 6   | História Familiar            | Histórico de doenças familiares                                 | -               | -       | Texto | Obrigatório  |
| 7   | Necessidades Psicobiológicas | Avaliação das necessidades psicobiológicas da paciente          | -               | -       | Texto | Obrigatório  |
| 8   | Necessidades Sociais         | Avaliação das necessidades sociais da paciente                  | -               | -       | Texto | Obrigatório  |
| 9   | Necessidades Espirituais     | Avaliação das necessidades espirituais da paciente              | -               | -       | Texto | Obrigatório  |
| 10  | Pressão Arterial             | Valor da pressão arterial registrada                            | -               | -       | Texto | Obrigatório  |
| 11  | Frequência Cardíaca          | Batimentos por minuto                                           | -               | -       | Texto | Obrigatório  |
| 12  | Temperatura                  | Temperatura corporal                                            | -               | -       | Texto | Obrigatório  |
| 13  | Frequência Respiratória      | Respirações por minuto                                          | -               | -       | Texto | Obrigatório  |
| 14  | Ferro                        | Nível de ferro no organismo                                     | -               | -       | Texto | Obrigatório  |
| 15  | Descrição do Exame Físico    | Observações do exame físico                                     | -               | -       | Texto | Obrigatório  |
| 16  | Dados do Hemograma           | Resultados dos exames de hemograma                              | -               | -       | Texto | Obrigatório  |
| 17  | Medidas Antropométricas      | Peso, altura, IMC e outras medidas corporais                    | -               | -       | Texto | Obrigatório  |
| 18  | Testes Rápidos               | Resultados de testes rápidos realizados                         | -               | -       | Texto | Obrigatório  |
| 19  | Diagnósticos                 | Diagnóstico realizado e avaliação clínica                       | -               | -       | Texto | Obrigatório  |
| 20  | Resultados Esperados         | Resultados esperados do plano de cuidados                       | -               | -       | Texto | Obrigatório  |
| 21  | Intervenções de Enfermagem   | Intervenções e procedimentos de enfermagem propostos            | -               | -       | Texto | Obrigatório  |
| 22  | Evolução                     | Observações adicionais e evolução do quadro clínico da paciente | -               | -       | Texto | Obrigatório  |

### 4. Comandos

| Nº  | Nome              | Ação                                                                                                     | Restrições                             |
| --- | ----------------- | -------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| 1   | Cancelar          | Fecha o formulário e retorna à tela de visualização de prontuários                                       | Nenhuma                                |
| 2   | Salvar Alterações | Salva as alterações feitas, exibe mensagem de sucesso e volta para a tela de visualização de prontuários | Valida campos obrigatórios modificados |

## Prontuário em PDF

### 1. Leiaute sugerido

![Wireframe](./images/req14/pdf-page-1.png)
![Wireframe](./images/req14/pdf-page-2.png)

### 2. Relacionamentos com Outras Interfaces

- **Origem:** ao baixar o PDF do prontuário a partir da tela de visualização (ou via opção "Exportar PDF") no sistema.
- **Destino:** exibe os dados do prontuário em formato PDF e disponibiliza o arquivo para que a enfermeira possa carimbar e assinar.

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
