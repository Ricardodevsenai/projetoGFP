import React, { useState, useEffect, useContext } from "react";
import { UsuarioContext } from "../UsuarioContext";
import { enderecoServidor } from "../utils.jsx";
import { useNavigate } from "react-router-dom";
import Estilos from "../styles/Estilos.jsx";
import {
  MdAdd,
  MdEdit,
  MdDelete,
  MdAccountBalance,
  MdEmail,
  MdFeaturedPlayList,
  MdAttachMoney,
  MdAutoGraph,
} from "react-icons/md";

export default function Contas() {
  const { dadosUsuario, carregando } = useContext(UsuarioContext);
  const [dadosLista, setDadosLista] = useState([]);
  const navigate = useNavigate();

  const iconesTipoConta = {
    CONTA_CORRENTE: <MdAccountBalance className="w-6 h-6" />,
    POUPANCA: <MdEmail className="w-6 h-6" />,
    CARTAO_CREDITO: <MdFeaturedPlayList className="w-6 h-6" />,
    DINHEIRO: <MdAttachMoney className="w-6 h-6" />,
    INVESTIMENTO: <MdAutoGraph className="w-6 h-6" />,
  };

  const nomesTipoConta = {
    CONTA_CORRENTE: "Conta Corrente",
    POUPANCA: "Poupança",
    CARTAO_CREDITO: "Cartão de Crédito",
    DINHEIRO: "Dinheiro",
    INVESTIMENTO: "Investimento",
  };

  const buscarDadosAPI = async () => {
    try {
      if (!dadosUsuario?.token) return;
      const resposta = await fetch(`${enderecoServidor}/contas`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${dadosUsuario.token}`,
        },
      });
      if (!resposta.ok) {
        console.error("Resposta não OK:", resposta.status);
        return;
      }
      const dados = await resposta.json();
      setDadosLista(dados);
      console.log("dados", dados);
    } catch (error) {
      console.error("Erro ao buscar dados:", error);
    }
  };

  const botaoExcluir = async (id_conta) => {
    try {
      if (!confirm("Tem certeza que deseja excluir esta conta?")) return;
      const resposta = await fetch(`${enderecoServidor}/contas/${id_conta}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${dadosUsuario?.token}`,
        },
      });
      if (resposta.ok) {
        buscarDadosAPI();
      } else {
        console.error("Erro ao excluir:", resposta.status);
      }
    } catch (error) {
      console.error("Erro ao excluir:", error);
    }
  };

  useEffect(() => {
    if (!carregando && dadosUsuario) {
      buscarDadosAPI();
    }
  }, [dadosUsuario, carregando]);

  // Aqui item é o argumento — só existe dentro desta função
  const exibirItemLista = (item) => {
    return (
      <div key={item.id_conta} className={Estilos.linhaListagem}>
        <div className="p-2 bg-cyan-100 text-cyan-600 rounded-full">
          {iconesTipoConta[item.tipo_conta]}
        </div>
        <div className="flex-1 ml-4 ">
          <p className="font-bold text-gray-800">{item.nome}</p>
          <p className=" text-sm text-gray-500">
            {nomesTipoConta[item.tipo_conta]}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          {/* Aqui usamos `item` — por isso o botão de editar deve ficar dentro da função */}
          <button
            className={Estilos.botaoAlterar}
            onClick={() => navigate("/cadcontas", { state: { itemAlterar: item } })}
          >
            <MdEdit className="h-6 w-6 " />
          </button>
          <button
            className={Estilos.botaoExcluir}
            onClick={() => botaoExcluir(item.id_conta)}
          >
            <MdDelete className="h-6 w-6 " />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div>
      <p className="text-3x1 font-bold mb-6 ">Contas</p>
      <section className="bg-white p-4 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-gray-800"> Gerenciar contas</h3>
          <button
            className={Estilos.botaoCadastro}
            onClick={() => navigate("/cadcontas")} // nova conta NÃO passa `item`
          >
            Nova Conta
            <MdAdd className="h-8 w-8" />
          </button>
        </div>
        <section className="">
          {dadosLista.map((item) => exibirItemLista(item))}
        </section>
      </section>
    </div>
  );
}
