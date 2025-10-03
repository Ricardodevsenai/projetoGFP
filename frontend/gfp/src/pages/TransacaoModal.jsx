import React, { useState, useEffect, useContext } from "react";
import { UsuarioContext } from "../UsuarioContext";
import {
  enderecoServidor,
} from "../utils.jsx";
import { MdCreditCard, MdSave, MdClose } from "react-icons/md";
import Estilos from "../styles/Estilos";

export default function TransacaoModal({
  modalAberto,
  fecharModal,
  itemAlterar,
}) {
  const { dadosUsuario } = useContext(UsuarioContext);

  const [descricao, setDescricao] = useState("");
  const [tipo, setTipo] = useState("SAIDA");
  const [valor, setValor] = useState("");
  const [dataTransacao, setDataTransacao] = useState("");
  const [dataVencimento, setDataVencimento] = useState("");
  const [idConta, setIdConta] = useState("");
  const [idCategoria, setIdCategoria] = useState("");
  const [idSubcategoria, setIdSubcategoria] = useState("");
  const [numParcelas, setNumParcelas] = useState(1);
  const [parcelaAtual, setParcelaAtual] = useState(1);

  const [contas, setContas] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [subcategorias, setSubcategorias] = useState([]);

  const carregarContas = async () => {
    try {
      const resposta = await fetch(`${enderecoServidor}/contas`, {
        method: "GET",
        headers: { Authorization: `Bearer ${dadosUsuario.token}` },
      });
      const dados = await resposta.json();
      setContas(dados);
    } catch (error) {
      console.error("Erro ao buscar contas:", error);
    }
  };

  const carregarCategorias = async () => {
    try {
      const resposta = await fetch(`${enderecoServidor}/categorias`, {
        method: "GET",
        headers: { Authorization: `Bearer ${dadosUsuario.token}` },
      });
      const dados = await resposta.json();
      setCategorias(dados);
    } catch (error) {
      console.error("Erro ao buscar categorias:", error);
    }
  };

  const carregarSubcategorias = async (id) => {
    try {
      const resposta = await fetch(`${enderecoServidor}/subcategorias/${id}`, {
        method: "GET",
        headers: { Authorization: `Bearer ${dadosUsuario.token}` },
      });
      const dados = await resposta.json();
      setSubcategorias(dados);
    } catch (error) {
      console.error("Erro ao buscar subcategorias:", error);
    }
  };

  useEffect(() => {
    if (itemAlterar) {
      setDescricao(itemAlterar.descricao || "");
      setTipo(itemAlterar.tipo_transacao || "SAIDA");
      setValor(itemAlterar.valor || "");
      setDataTransacao(itemAlterar.data_transacao?.split("T")[0] || new Date().toISOString().split("T")[0]);
      setDataVencimento(itemAlterar.data_vencimento?.split("T")[0] || new Date().toISOString().split("T")[0]);
      setIdConta(itemAlterar.id_local_transacao || "");
      setIdCategoria(itemAlterar.id_categoria || "");
      setIdSubcategoria(itemAlterar.id_subcategoria || "");
      setNumParcelas(itemAlterar.num_parcelas || 1);
      setParcelaAtual(itemAlterar.parcela_atual || 1);
    } else {
      setDescricao("");
      setTipo("SAIDA");
      setValor("");
      setDataTransacao(new Date().toISOString().split("T")[0]);
      setDataVencimento(new Date().toISOString().split("T")[0]);
      setIdConta("");
      setIdCategoria("");
      setIdSubcategoria("");
      setNumParcelas(1);
      setParcelaAtual(1);
    }
    if (modalAberto) {
      carregarContas();
      carregarCategorias();
    }
  }, [itemAlterar, modalAberto]);

  useEffect(() => {
    if (idCategoria) {
      carregarSubcategorias(idCategoria);
    } else {
      setSubcategorias([]);
    }
  }, [idCategoria]);

  if (!modalAberto) return null;

  const botaoSalvar = async () => {


    const dados = {
      descricao: descricao,
      valor: parseFloat(valor),
      tipo: tipo,
      data_transacao: dataTransacao,
      data_vencimento: dataVencimento,
      id_conta: idConta,
      id_categoria: idCategoria,
      id_subcategoria: parseInt(idSubcategoria),
      id_usuario: dadosUsuario.id_usuario,
      num_parcelas: parseInt(numParcelas),
      parcela_atual: parseInt(parcelaAtual),
      
    };

    try {
      let endpoint = `${enderecoServidor}/transacao`;
      let metodo = "POST";

      if (itemAlterar) {
        endpoint = `${enderecoServidor}/transacao/${itemAlterar.id_transacoes}`;
        metodo = "PUT";
      }

      const resposta = await fetch(endpoint, {
        method: metodo,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${dadosUsuario.token}`,
        },
        body: JSON.stringify(dados),
      });

      if (resposta.ok) {
        alert(itemAlterar ? "Transação atualizada com sucesso!" : "Transação cadastrada com sucesso!");
        fecharModal();
      } else {
        const erro = await resposta.json();
        alert("Erro: " + erro.message);
      }
    } catch (error) {
      alert("Erro ao salvar transação: " + error.message);
      console.error("Erro ao salvar transação", error.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 py-6 px-4 flex justify-center items-center z-50">
      <section className="w-full max-w-2xl bg-white p-8 rounded-lg shadow-lg text-gray-800">
        {/* Cabeçalho */}
        <header className="flex items-center gap-2 mb-6 border-b border-gray-200 pb-4">
          <MdCreditCard className="text-cyan-600 h-8 w-8" />
          <h2 className="text-2xl font-bold">
            {itemAlterar ? "Editar Transação" : "Nova Transação"}
          </h2>
        </header>

        <div className="space-y-5">
          <div className="flex rounded-md shadow-sm">
            <button
              type="button"
              onClick={() => setTipo("ENTRADA")}
              className={`flex-1 p-2 rounded-l-md ${
                tipo === "ENTRADA" ? "bg-green-500 text-white" : "bg-gray-200"
              }`}
            >
              ENTRADA
            </button>
            <button
              type="button"
              onClick={() => setTipo("SAIDA")}
              className={`flex-1 p-2 rounded-r-md ${
                tipo === "SAIDA" ? "bg-red-500 text-white" : "bg-gray-200"
              }`}
            >
              SAIDA
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-2/3">
              <label className={Estilos.labelCadastro}>Descrição</label>
              <input
                type="text"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Ex: Escola, petshop, pizzaria"
                className={Estilos.inputCadastro}
              />
            </div>
            <div className="w-1/3">
              <label className={Estilos.labelCadastro}>Valor</label>
              <input
                type="number"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                placeholder="0,00"
                className={Estilos.inputCadastro}
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-1/2">
              <label className={Estilos.labelCadastro}>Data Transação</label>
              <input
                type="date"
                value={dataTransacao}
                onChange={(e) => setDataTransacao(e.target.value)}
                className={Estilos.inputCadastro}
              />
            </div>
            <div className="w-1/2">
              <label className={Estilos.labelCadastro}>Data Vencimento</label>
              <input
                type="date"
                value={dataVencimento}
                onChange={(e) => setDataVencimento(e.target.value)}
                className={Estilos.inputCadastro}
              />
            </div>
          </div>

          <div>
            <label className={Estilos.labelCadastro}>Conta / Cartão</label>
            <select
              className={Estilos.inputCadastro}
              value={idConta}
              onChange={(e) => setIdConta(e.target.value)}
            >
              <option value="">Selecione uma conta...</option>
              {contas.map((item) => (
                <option key={item.id_conta} value={item.id_conta}>
                  {item.nome}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3">
            <div className="w-1/2">
              <label className={Estilos.labelCadastro}>Categoria</label>
              <select
                className={Estilos.inputCadastro}
                value={idCategoria}
                onChange={(e) => setIdCategoria(e.target.value)}
              >
                <option value="">Selecione uma categoria...</option>
                {categorias
                  .filter((item) => item.tipo_transacao === tipo)
                  .map((item) => (
                    <option key={item.id_categoria} value={item.id_categoria}>
                      {item.nome}
                    </option>
                  ))}
              </select>
            </div>
            <div className="w-1/2">
              <label className={Estilos.labelCadastro}>Subcategoria</label>
              <select
                className={Estilos.inputCadastro}
                value={idSubcategoria}
                onChange={(e) => setIdSubcategoria(e.target.value)}
              >
                <option value="">Selecione uma subcategoria...</option>
                {subcategorias.map((item) => (
                  <option
                    key={item.id_subcategorias}
                    value={item.id_subcategorias}
                  >
                    {item.nome}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-1/2">
              <label className={Estilos.labelCadastro}>Nº Parcelas</label>
              <input
                type="number"
                min="1"
                value={numParcelas}
                onChange={(e) => setNumParcelas(e.target.value)}
                className={Estilos.inputCadastro}
              />
            </div>
            <div className="w-1/2">
              <label className={Estilos.labelCadastro}>Parcela Atual</label>
              <input
                type="number"
                min="1"
                value={parcelaAtual}
                onChange={(e) => setParcelaAtual(e.target.value)}
                className={Estilos.inputCadastro}
              />
            </div>
          </div>

          {/* Botões */}
          <div className="flex justify-end gap-3 mt-8">
            <button className={Estilos.botaoOutline} onClick={fecharModal}>
              <MdClose /> Cancelar
            </button>
            <button className={Estilos.botao} onClick={botaoSalvar}>
              <MdSave /> Salvar
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
