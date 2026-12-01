/**
 * TESTE TÉCNICO - Consumo de API (nível júnior)
 *
 * Leia o enunciado completo em ../README.md (raiz do projeto) antes de
 * começar. Ele explica cada detalhe da API, incluindo pontos que fogem do
 * "padrão" mais comum.
 *
 * Preencha a BASE_URL abaixo com a URL que você recebeu.
 */

const axios = require("axios");// adicionando a biblioteca axios para fazer requisições HTTP

const BASE_URL = "https://testejuniorsupper.vercel.app";

const EMAIL = "junior@teste.com";
const PASSWORD = "teste123";

/**
 * 1) Faz login e retorna { token, expiresAt } — guarde também quando o
 *    token expira, para saber quando renovar.
 */
async function login() {
  const resposta = await axios.post(`${BASE_URL}/api/auth/login`, {
    email: EMAIL,
    password: PASSWORD
  });//fazendo uma requisição POST para a rota de login da API, passando o email e senha como corpo da requisição

  const dados = resposta.data;

  return {
    token: dados.accessToken,
    expiresAt: Date.now() + dados.expiresIn * 1000
  };//retornando o token e a data de expiração do token em milissegundos

}
function esperar(segundos) {//função para esperar um determinado número de segundos antes de continuar a execução do código
  return new Promise(resolve => setTimeout(resolve, segundos * 1000));//retornando uma Promise que será resolvida após o tempo especificado
}
// Função auxiliar para fazer requisições à API, tratando o caso de limite de requisições (HTTP 429).
async function requisicao(token, metodo, rota, opcoes = {}) {
  let tentativas = 0;
  let renovou = false;

  while (true) {//loop infinito para tentar fazer a requisição até que seja bem-sucedida ou que o limite de tentativas seja atingido
    if (Date.now() >= token.expiresAt) {//verificando se o token expirou
      Object.assign(token, await login());
      console.log("Token renovado.");
    }
    try {
      return await axios({
        method: metodo,
        url: `${BASE_URL}${rota}`,
        ...opcoes,
        headers: {
          Authorization: `Token ${token.token}`,
          "X-Client-Version": "1.0"
        }
      });

    } catch (erro) {//tratando o erro caso a requisição falhe
      if (erro.response?.status === 401 && !renovou) {//verificando se o erro é de autenticação e se o token já foi renovado
        renovou = true;
        Object.assign(token, await login());
        continue;
      }
      if (erro.response?.status === 429 && tentativas < 10) {//verificando se o erro é de limite de requisições e se o número de tentativas ainda não atingiu o limite
        tentativas++;

        const segundos = Number(erro.response.headers["retry-after"]);

        if (!Number.isFinite(segundos) || segundos < 0) {
          throw erro;
        }

        console.log(`Limite atingido. Aguardando ${segundos} segundos.`);
        await esperar(segundos);

      } else {
        throw erro;
      }
    }
  }
}
/**
 * 2) Busca todas as páginas de produtos de uma categoria, seguindo o
 *    "nextCursor" retornado pela API até ele vir null, e retorna um array
 *    único com todos os produtos encontrados.
 */
async function fetchAllProductsByCategory(token, category) {
  // TODO: implemente
  const produtos = [];//array para armazenar todos os produtos encontrados
  let cursor = null;//variável para armazenar o cursor da próxima página de produtos
  do {
    const resposta = await requisicao(token, "get", `/api/products`, {
      params: {
        category: category,
        cursor: cursor
      }
    });//fazendo uma requisição GET para a rota de produtos da API, passando o token no header e a categoria como parâmetro da requisição
    produtos.push(...resposta.data.results);//adicionando os produtos encontrados na página atual ao array de produtos
    cursor = resposta.data.nextCursor;//atualizando o cursor para a próxima página de produtos
  } while (cursor !== null);//enquanto houver uma próxima página de produtos, continue fazendo requisições

  return produtos;//retornando o array de produtos encontrados na categoria
}

/**
 * 3) Cria um pedido de 1 unidade do produto informado.
 *    Retorne algo como { success: true/false, productId, message? }
 *    baseado na resposta real da API (lembre-se: sucesso/falha não é só
 *    o status HTTP).
 */
async function createOrder(token, productId) {//função para criar um pedido de 1 unidade do produto informado
  //TODO: implemente
  const resposta = await requisicao(token, "post", `/api/orders`, {//fazendo uma requisição POST para a rota de pedidos da API, passando o token no header e o id do produto como corpo da requisição
    data: {
      productId: productId,
      quantity: 1
    }
  });

  const dados = resposta.data;//armazenando a resposta da API em uma variável

  if (dados.success === true) {//verificando se a resposta da API indica sucesso na criação do pedido
    return {
      success: true,
      productId: productId
    };
  }

  if (dados.success === false && dados.error === "insufficient_stock") {//verificando se a resposta da API indica falha na criação do pedido devido à falta de estoque
    return {
      success: false,
      productId: productId,
      message: dados.message
    };
  }

  throw new Error("Erro inesperado ao criar pedido.");

}

/**
 * Função principal: orquestra o fluxo completo.
 */
async function main() {
  const token = await login();
  console.log("Login OK.");

  const products = await fetchAllProductsByCategory(token, "eletronicos");

  console.log(`Produtos encontrados na categoria "eletronicos": ${products.length}`);

  let sucesso = 0;
  let semEstoque = 0;
  let outrosErros = 0;

  for (const product of products) {
    try {
      const result = await createOrder(token, product.id);

      if (result.success) {
        sucesso++;
      } else {
        semEstoque++;
      }

    } catch (erro) {
      outrosErros++;
      console.error(`Erro no produto ${product.id}: ${erro.message}`);
    }
  }

  console.log(`Pedidos criados com sucesso: ${sucesso}`);
  console.log(`Pedidos sem estoque: ${semEstoque}`);
  console.log(`Pedidos com outros erros: ${outrosErros}`);
}

main().catch((err) => {
  console.error("Erro ao executar o fluxo:", err.message);
});

module.exports = { login, fetchAllProductsByCategory, createOrder };
