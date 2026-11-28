# Justificativa arquitetural

A fronteira entre Controller e Service separa a tradução HTTP das regras de negócio.
Em `patientsController.create`, o controller recebe `request.body`, chama o service e responde com status 201 e o paciente criado.
A verificação de CNS duplicado fica em `patientsService.create`, junto da consulta SQL e da inserção do paciente.
Quando encontra um CNS já cadastrado, o service lança `ConflictError`; o `errorHandler` transforma esse erro em uma resposta 409 padronizada.
Essa decisão mantém a regra de duplicidade válida mesmo se o service for chamado por outra parte do sistema, sem passar pelo controller.
A validação de formato fica no middleware `validate(createPatientSchema)`, antes da execução do controller.
O service concentra também a conversão dos campos do banco, como `birth_date` para `birthDate`, sem acessar `request` ou `response`.
Foram mantidas as três camadas pedidas nesta etapa, sem acrescentar uma camada Repository para as duas tabelas do projeto.
