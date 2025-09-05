import React, { useState, useEffect, useContext } from "react";
import { UsuarioContext } from "../UsuarioContext";
import { enderecoServidor } from "../utils.jsx";
import { useNavigate } from "react-router-dom";
import Estilos from "../styles/Estilos.jsx";
import { MdAdd, MdEdit, MdDelete } from "react-icons/md";
import { iconesTipoCategorias } from "../utils.jsx";
import CategoriasModal from "./CategoriasModal.jsx";
export default function Categorias() {
  const { dadosUsuario, setDadosUsuario, carregando } =
    useContext(UsuarioContext);
  const [dadosLista, setDadosLista] = useState([]);
  const navigate = useNavigate();
  const [modalAberto, setModalAberto] = useState(false);
  const [categoriaEditar, setCategoriaEditar] = useState(null);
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
  const fecharModal = () => {
    setModalAberto(false);
    setCategoriaEditar(null);
    buscarDadosAPI();
  };
  const botaoEditar = (item) => {
    setCategoriaEditar(item);
    setModalAberto(true);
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
        <div
          className="p-2 text-white rounded-full"
          style={{ backgroundColor: item.cor }}
        >
          {iconesTipoCategorias[item.icone]}
        </div>
        <div className="flex-1 ml-4 ">
          <p className="font-bold text-gray-800">{item.nome}</p>
          <p className=" text-sm text-gray-500">{item.descricao}</p>
          <span
            className={`text-xs font-semibold px-2 py-1 rounded-full ${
              item.tipo_transacao == "SAIDA"
                ? "bg-red-200 text-red-800"
                : "bg-green-200 text-green-800"
            }`}
          >
            {item.tipo_transacao}
          </span>

          <p className=" text-sm text-gray-500">{item.gasto_fixo}</p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            className={Estilos.botaoAlterar}
            onClick={() => botaoEditar(item)}
          >
            <MdEdit className="h-6 w-6 " />
          </button>
          <button
            className={Estilos.botaoExcluir}
            onClick={() => botaoExcluir(item.id_categoria)}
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
          <h3 className="text-lg font-bold text-gray-800">
            {" "}
            Gerenciar categorias
          </h3>
          <button
            className={Estilos.botaoCadastro}
            onClick={() => setModalAberto(true)}
          >
            {" "}
            Nova Categoria
            <MdAdd className="h-8 w-8" />
          </button>
        </div>
        {/* lista das categorias cadastradas */}
        <section className="">
          {dadosLista.map((item) => exibirItemLista(item))}
        </section>
      </section>
      <CategoriasModal
        modalAberto={modalAberto}
        fecharModal={fecharModal}
        itemAlterar={categoriaEditar}
      />
    </div>
  );
}
