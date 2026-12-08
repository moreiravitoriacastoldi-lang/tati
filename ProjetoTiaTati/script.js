// =======================================================
// PASSO 1: CARREGAR DADOS SALVOS NO NAVEGADOR
// =======================================================
let listaLancamentos = [];

// Busca se já existe algo salvo no navegador
let dadosSalvos = localStorage.getItem("caixaTatianeDutra");
if (dadosSalvos !== null) {
  listaLancamentos = JSON.parse(dadosSalvos);
}

// =======================================================
// PASSO 2: CAPTURAR OS FORMULÁRIOS DO HTML
// =======================================================
let formVenda = document.getElementById("formVenda");
let formLancamento = document.getElementById("formLancamento");

// Quando enviar o formulário de NOVA VENDA
formVenda.addEventListener("submit", function (evento) {
  evento.preventDefault(); // Evita que a página recarregue

  let cliente = document.getElementById("vendaCliente").value;
  let valor = Number(document.getElementById("vendaValor").value);
  let data = document.getElementById("vendaData").value;

  // Cria um objeto com os dados da venda
  let novaVenda = {
    id: Date.now(),
    data: data,
    descricao: "Venda: " + cliente,
    tipo: "recebimento",
    valor: valor,
    status: "Concluído",
  };

  listaLancamentos.push(novaVenda);
  salvarEAtualizar();
  formVenda.reset(); // Limpa os campos do formulário
});

// Quando enviar o formulário de OUTROS PAGAMENTOS / RECEBIMENTOS
formLancamento.addEventListener("submit", function (evento) {
  evento.preventDefault();

  let tipo = document.getElementById("lanTipo").value;
  let descricao = document.getElementById("lanDescricao").value;
  let valor = Number(document.getElementById("lanValor").value);
  let data = document.getElementById("lanData").value;
  let status = document.getElementById("lanStatus").value;

  let novoItem = {
    id: Date.now(),
    data: data,
    descricao: descricao,
    tipo: tipo,
    valor: valor,
    status: status,
  };

  listaLancamentos.push(novoItem);
  salvarEAtualizar();
  formLancamento.reset();
});

// =======================================================
// PASSO 3: FUNÇÕES DOS BOTÕES DA TABELA (CONCLUIR E EXCLUIR)
// =======================================================
function alternarStatus(id) {
  for (let i = 0; i < listaLancamentos.length; i = i + 1) {
    if (listaLancamentos[i].id === id) {
      if (listaLancamentos[i].status === "Pendente") {
        listaLancamentos[i].status = "Concluído";
      } else {
        listaLancamentos[i].status = "Pendente";
      }
    }
  }
  salvarEAtualizar();
}

function excluirItem(id) {
  let confirmar = confirm("Deseja realmente excluir este lançamento?");
  if (confirmar === false) {
    return;
  }

  let novaLista = [];
  for (let i = 0; i < listaLancamentos.length; i = i + 1) {
    if (listaLancamentos[i].id !== id) {
      novaLista.push(listaLancamentos[i]);
    }
  }

  listaLancamentos = novaLista;
  salvarEAtualizar();
}

// =======================================================
// PASSO 4: FORMATAR DINHEIRO E DATA
// =======================================================
function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatarData(dataISO) {
  if (dataISO === "") return "-";
  let partes = dataISO.split("-"); // Transforma 2026-12-04 em 04/12/2026
  return partes[2] + "/" + partes[1] + "/" + partes[0];
}

// =======================================================
// PASSO 5: SALVAR E ATUALIZAR TELA (CARDS E TABELA)
// =======================================================
function salvarEAtualizar() {
  localStorage.setItem("caixaTatianeDutra", JSON.stringify(listaLancamentos));
  atualizarTela();
}

function atualizarTela() {
  let somaEntradas = 0;
  let somaSaidas = 0;

  let tbody = document.querySelector("#tabelaExtrato tbody");
  tbody.innerHTML = "";

  for (let i = 0; i < listaLancamentos.length; i = i + 1) {
    let item = listaLancamentos[i];

    // Só soma no caixa o que já estiver "Concluído"
    if (item.status === "Concluído") {
      if (item.tipo === "recebimento") {
        somaEntradas = somaEntradas + item.valor;
      } else {
        somaSaidas = somaSaidas + item.valor;
      }
    }

    // Define texto do fluxo
    let textoFluxo = "Entrada";
    if (item.tipo === "pagamento") {
      textoFluxo = "Saída";
    }

    // Monta a linha da tabela
    let linha = "<tr>";
    linha += "<td>" + formatarData(item.data) + "</td>";
    linha += "<td>" + item.descricao + "</td>";
    linha += "<td>" + textoFluxo + "</td>";
    linha += "<td>" + formatarMoeda(item.valor) + "</td>";
    linha += "<td>" + item.status + "</td>";
    linha += "<td>";
    linha +=
      '<button onclick="alternarStatus(' + item.id + ')">Status</button> ';
    linha += '<button onclick="excluirItem(' + item.id + ')">Excluir</button>';
    linha += "</td>";
    linha += "</tr>";

    tbody.innerHTML += linha;
  }

  // Atualiza os 3 cards do topo
  let saldo = somaEntradas - somaSaidas;
  document.getElementById("totalEntradas").textContent =
    formatarMoeda(somaEntradas);
  document.getElementById("totalSaidas").textContent =
    formatarMoeda(somaSaidas);
  document.getElementById("totalSaldo").textContent = formatarMoeda(saldo);
}

// Inicia a tela assim que a página abre
atualizarTela();
