# Documentação do Desenvolvimento

## 1. Preparação do ambiente

Inicialmente, realizei a clonagem do repositório disponibilizado pela empresa utilizando o Git. Em seguida, abri o projeto no Visual Studio Code, configurei meu próprio repositório no GitHub e executei o comando `npm install` para instalar as dependências.

## 2. Análise da API

Analisei a documentação fornecida para compreender os endpoints, os métodos HTTP, os cabeçalhos obrigatórios e a estrutura das respostas JSON. O Postman foi utilizado como ferramenta de apoio nos estudos e na análise de requisições HTTP.

## 3. Desenvolvimento

Utilizei JavaScript, Node.js e a biblioteca Axios, seguindo a estrutura inicial disponibilizada pela empresa.

O desenvolvimento foi realizado na seguinte ordem:

1. Implementação da requisição POST para autenticação.
2. Extração do token de acesso e cálculo do seu tempo de expiração.
3. Implementação da requisição GET para consultar produtos por categoria.
4. Implementação da paginação utilizando o cursor retornado pela API.
5. Implementação da criação de pedidos.
6. Centralização das requisições e tratamento do limite de requisições (HTTP 429).
7. Implementação da renovação automática do token.
8. Tratamento de erros e geração do resumo final.
9. Revisão e organização do código.

Durante o desenvolvimento, utilizei ferramentas de apoio à programação, no caso as extensões do VS Code.

## 4. Versionamento

Por se tratar de um teste técnico individual, optei por desenvolver diretamente na branch `main`, realizando commits incrementais conforme a evolução das funcionalidades.

Em um ambiente corporativo colaborativo, seguiria o fluxo de versionamento estabelecido pela equipe, utilizando branches específicas para cada funcionalidade, pull requests e revisões de código.

## 5. Validação

Foram realizados testes durante as etapas do desenvolvimento para identificar e corrigir possíveis erros.

Na execução completa da aplicação, foram obtidos os seguintes resultados:

- Produtos encontrados: 7
- Pedidos criados com sucesso: 4
- Pedidos sem estoque: 3
- Erros inesperados: 0

Também foram validados o tratamento do limite de requisições e a renovação preventiva do token. A paginação foi implementada conforme a documentação, embora a categoria consultada tenha retornado todos os produtos na primeira página.
