import React, { useState, useEffect, useContext } from "react";
import { UsuarioContext } from "../UsuarioContext";
import { enderecoServidor } from "../utils.js";
import { useNavigate } from "react-router-dom";
import Estilos from "../styles/Estilos.jsx";
import { MdAdd, MdEdit, MdDelete, MdCreditCard, MdAccountBalance, MdEmail, MdFeaturedPlayList, MdAttachMoney, MdAutoGraph } from "react-icons/md";

export default function Categorias() {
  const { dadosUsuario, setDadosUsuario, carregando } =
    useContext(UsuarioContext);
  const [dadosLista, setDadosLista] = useState([]);
  const navigate = useNavigate();
  const iconesTipoConta = {
    'CONTA_CORRENTE': <MdAccountBalance className="w-6 h-6"/>,
    'POUPANCA': <MdEmail className="w-6 h-6"/>,
    'CARTAO_CREDITO': <MdFeaturedPlayList className="w-6 h-6"/>,
    'DINHEIRO': <MdAttachMoney className="w-6 h-6"/>,
    'INVESTIMENTO': <MdAutoGraph className="w-6 h-6"/>,
  }
  const nomesTipoConta = {
    'CONTA_CORRENTE': "Conta Corrente",
    'POUPANCA': "Poupança",
    'CARTAO_CREDITO':"Cartão de Credito",
    'DINHEIRO':"Dinheiro",
    'INVESTIMENTO': "Investimento",
  }
  const buscarDadosAPI = async () => {
    try {
      const resposta = await fetch(`${enderecoServidor}/categorias`, {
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

  const botaoExcluir = async (id) => {
    try {
      if (!confirm("Tem certeza que deseja excluir esta conta?")) return;

      const resposta = await fetch(`${enderecoServidor}/categorias/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${dadosUsuario.token}`,
        },
      });

      if (resposta.ok) {
        buscarDadosAPI();
      }
    } catch (error) {
      console.error("Erro ao excluir:", error);
    }
  };
  useEffect(() => {
    if (dadosUsuario || !carregando) {
      buscarDadosAPI();
    }
  }, [dadosUsuario]);

  const exibirItemLista = (item) => {
    return (
      <div key={item.id} className={Estilos.linhaListagem}>
        <div className="p-2 bg-cyan-100 text-cyan-600 rounded-full">
          {iconesTipoConta[item.nome]}
        </div>
        <div className="flex-1 ml-4 ">
          <p className="font-bold text-gray-800">{item.nome}</p>
          <p className=" text-sm text-gray-500">{nomesTipoConta[item.descricao]}</p>
          <p className=" text-sm text-gray-500">{nomesTipoConta[item.id_usuario]}</p>
          <p className=" text-sm text-gray-500">{nomesTipoConta[item.gasto_fixo]}</p>
        </div>
        <div className="flex items-center space-x-2">
          <button className={Estilos.botaoAlterar}>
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
      <p className="text-3x1 font-bold mb-6 ">Categorias</p>
      <section className="bg-white p-4 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-gray-800"> Gerenciar categorias</h3>
          <button
            className={Estilos.botaoCadastro}
            onClick={() => navigate("/cadcontas",{state:{itemAlterar}})}
          >
            {" "}
            Nova Categpria
            <MdAdd className="h-8 w-8" />
          </button>
        </div>
        {/* lista das contas cadastradas */}
        <section className="">
          {dadosLista.map((item) => exibirItemLista(item))}
        </section>
      </section>
    </div>
  );
}
