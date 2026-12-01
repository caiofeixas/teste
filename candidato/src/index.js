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

const BASE_URL = "https://testejuniorsupper.vercel.app/";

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
  const resposta = await axios.get(`${BASE_URL}/api/products`, {
    headers: {
      Authorization: `Token ${token.token}`,
      "X-Client-version": "1.0"
    },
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
  const resposta = await axios.post(`${BASE_URL}/api/orders`, {
    productId: productId,
    quantity: 1
  }, {
    headers: {
      Authorization: `Token ${token.token}`,
      "X-Client-Version": "1.0"
    }
  });

  return {
    success: resposta.data.success,
    productId: productId,
    message: resposta.data.message
  };
}

/**
 * Função principal: orquestra o fluxo completo.
 */
async function main() {
  const token = await login();
  console.log("Login OK.");
  
  const products = await fetchAllProductsByCategory(token, "eletronicos");
  console.log(`Produtos encontrados na categoria "eletronicos": ${products.length}`);
  const pedido = await createOrder(token, products[0].id);
  console.log(pedido);

  return;

  let sucesso = 0;
  let semEstoque = 0;

  for (const product of products) {
    const result = await createOrder(token, product.id);
    if (result.success) {
      sucesso++;
    } else {
      semEstoque++;
    }
  }

  console.log(`Pedidos criados com sucesso: ${sucesso}`);
  console.log(`Pedidos sem estoque: ${semEstoque}`);
}

main().catch((err) => {
  console.error("Erro ao executar o fluxo:", err.message);
});

module.exports = { login, fetchAllProductsByCategory, createOrder };
