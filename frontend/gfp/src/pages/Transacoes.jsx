import React, { useState, useEffect, useContext } from "react";
import { UsuarioContext } from "../UsuarioContext";
import { enderecoServidor, iconesTipoCategorias } from "../utils.jsx";
import {
  MdAdd,
  MdEdit,
  MdDelete,
  MdCreditCard,
  MdAccountBalance,
  MdEmail,
  MdFeaturedPlayList,
  MdAttachMoney,
  MdAutoGraph,
  MdDone,
  MdCheckCircle,
  MdError,
  MdAccessTime,
  MdSearch,
} from "react-icons/md";
import { useNavigate } from "react-router-dom";
import Estilos from "../styles/Estilos";

export default function Transacoes() {
  //Guarda os dados do usuario logado, nome, id, email, token
  const { dadosUsuario, setDadosUsuario, carregando } =
    useContext(UsuarioContext);
  //Guardar os dados da lista vinda da API
  const [dadosLista, setDadosLista] = useState([]);
  const [pesquisa, setPesquisa] = useState("");
  const navigate = useNavigate();
const [filtro, setFiltro] = useState({
  tipo: "Todos",
  status: "Todos",
})
  const buscarDadosAPI = async () => {
    try {
      const resposta = await fetch(`${enderecoServidor}/transacao`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${dadosUsuario.token}`,
        },
      });
      const dados = await resposta.json();
      setDadosLista(dados);
      console.log("dados", dados);
    } catch (error) {
      console.error("Erro ao buscar dados:", error);
    }
  };

  useEffect(() => {
    if (!carregando || dadosUsuario) {
      buscarDadosAPI();
    }
  }, [dadosUsuario]);

  const botaoExcluir = async (id) => {
    try {
      if (!window.confirm("Tem certeza que deseja excluir esta transação?"))
        return;

      const resposta = await fetch(`${enderecoServidor}/transacao/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${dadosUsuario.token}`,
        },
      });

      if (resposta.ok) buscarDadosAPI();
    } catch (error) {
      console.error("Erro ao excluir:", error);
    }
  };
  const botaoQuitar = async (id) => {
    try {
      if (!window.confirm("Tem certeza que deseja quitar esta transação?"))
        return;
      //criando objeto para atualizar a data de pagamento da transacao
      const dados = {
        data_pagamento: new Date().toISOString().split("T")[0], // Formato YYYY-MM-DD
      };
      const resposta = await fetch(`${enderecoServidor}/transacao/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${dadosUsuario.token}`,
        },
        body: JSON.stringify(dados),
      });

      if (resposta.ok) buscarDadosAPI();
    } catch (error) {
      console.error("Erro ao excluir:", error);
    }
  };
  const montarStatus = (item) => {
    const hoje = new Date();
    const dataVencimento = new Date(item.data_vencimento);
    let status = {};
    if (item.data_pagamento != null) {
      status = {
        cor: "text-green-600",
        texto: `Pago em ${
          new Date(item.data_pagamento).toLocaleDateString().split("T")[0]
        }`,
        icone: <MdCheckCircle className=" h-6 w-6" />,
      };
    } else if (dataVencimento < hoje) {
      status = {
        cor: "text-red-600",
        texto: `Vencido em ${
          new Date(dataVencimento).toLocaleDateString().split("T")[0]
        }`,
        icone: <MdError className=" h-6 w-6" />,
      };
    } else {
      status = {
        cor: "text-yellow-600",
        texto: `Vence em ${new Date(dataVencimento).toLocaleDateString(
          "pt-BR",
          { day: "2-digit", month: "2-digit" }
        )}`,
        icone: <MdAccessTime className=" h-6 w-6" />,
      };
    }
    return status;
  };
  const exibirItemLista = (item) => {
    const status = montarStatus(item);
    return (
      <section key={item.id_transacao} className={Estilos.linhaListagem}>
        <div
          className={`p-2 text-white rounded-full`}
          style={{ backgroundColor: item.cor }}
        >
          {iconesTipoCategorias[item.icone]}
        </div>

        <div className="flex-1 p-2">
          <p className="text-gray-800 font-semibold text-sm truncate">
            {item.descricao}
          </p>
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-500 truncate">
                {item.nome_subcategoria}
              </p>
              {/* conta */}
              <p className="text-sm text-gray-500 truncate">
                {item.nome_conta}
              </p>
            </div>
            <div className="flex flex-col items-end ">
              {/* valor */}
              <p
                className={`font-bold ${
                  item.tipo == "ENTRADA" ? "text-green-600" : "text-red-600"
                }`}
              >
                R${parseFloat(item.valor).toFixed(2)}
              </p>
              {/* status */}
              <div className={`flex items-center text-sx gap-1 ${status.cor}`}>
                {status.icone}
                <span>{status.texto}</span>
              </div>
              {/* botoes de acao */}
              <div className="flex items-center space-x-2">
                {!item.data_pagamento && (
                  <button
                    className={Estilos.botaoQuitar}
                    onClick={() => botaoQuitar(item.id_transacao)}
                  >
                    <MdDone className="h-6 w-6 " />
                  </button>
                )}

                <button
                  className={Estilos.botaoExcluir}
                  onClick={() => botaoExcluir(item.id_transacao)}
                >
                  <MdDelete className="h-6 w-6 " />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  };

  return (
    <div>
      <p className="text-3xl font-bold mb-6">Transações</p>
      <section className="bg-white p-4 rounded-lg shadow-md text-gray-800">
        {/* Filtros */}
        <div className="flex mb-3 gap-2 flex-wrap items-end">
          {/* Div da barra de pesquisa */}
          <div className="flex-1 min-w-48">
            <label>Busca:</label>
            <div className="relative">
              <MdSearch className="absolute top-3 left-3 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Buscar Transação..."
                className={`${Estilos.inputCadastro} pl-9`}
                value={pesquisa}
                onChange={(e) => setPesquisa(e.target.value)}
              />
            </div>
          </div>
          {/* Div da seleção de perído */}
          <div className="flex-1 min-w-48">
            <label>Periodo:</label>
            <select className={`${Estilos.inputCadastro}`}>
              <option value="esteMes">Este Mês</option>
              <option value="mesPassado">Mês passado</option>
              <option value="ultimos7">ultimos 7 dias</option>
              <option value="ultimos30">Ultimos 30 dias</option>
              <option value="Todos">Todos</option>
            </select>
          </div>
          {/* Div da seleção de tipo */}
          <div className="flex-1 min-w-48">
            <label>Tipo:</label>
             <select className={`${Estilos.inputCadastro}`} value={filtro.status} onChange={(e) => setFiltro({...filtro, tipo: e.target.value})}>
              <option value="Todos">Todos</option>
              <option value="ENTRADA">Entrada</option>
              <option value="SAIDA">Saida</option>
            </select>
          </div>
          {/* Div da seleção de status */}
          <div className="flex-1 min-w-48">
            <label>Status:</label>
            <select className={`${Estilos.inputCadastro}`} value={filtro.status} onChange={(e) => setFiltro({...filtro, status: e.target.value})}>
              <option value="Todos">Todos</option>
              <option value="aberto">Em aberto</option>
              <option value="vencido">Vencidos</option>
              <option value="pagos">Pagos</option>
            </select>
          </div>
        </div>
        {/* Listas das Contas cadastradas */}
        <section>
          {dadosLista.filter(item => item.descricao.toLowerCase().includes(pesquisa))
          .filter(item => filtro.tipo == "Todos" ? true : item.tipo == filtro.tipo)
          .filter(item => filtro.status == "Todos" || (filtro.status == 'pago' && item.data_pagamento != null) || (filtro.status == 'aberto' && item.data_pagamento == null && new Date(item.data_vencimento) >= new Date()) || (filtro.status == 'vencido' && item.data_pagamento == null && new Date(item.data_vencimento) < new Date()))
          .map((item) => exibirItemLista(item)) }
          </section>
      </section>
    </div>
  );
}
