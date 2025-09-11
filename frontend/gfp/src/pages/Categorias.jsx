import React, { useState, useEffect, useContext } from "react";
import { UsuarioContext } from "../UsuarioContext";
import { enderecoServidor } from "../utils.jsx";
import { useNavigate } from "react-router-dom";
import Estilos from "../styles/Estilos.jsx";
import {
  MdAdd,
  MdEdit,
  MdDelete,
  MdExpandMore,
  MdChevronRight,
} from "react-icons/md";
import { iconesTipoCategorias } from "../utils.jsx";
import CategoriasModal from "./CategoriasModal.jsx";
import SubCategoriasModal from "./SubCategoriasModal.jsx";
export default function Categorias() {
  const { dadosUsuario, setDadosUsuario, carregando } =
    useContext(UsuarioContext);
  const [dadosLista, setDadosLista] = useState([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [categoriaEditar, setCategoriaEditar] = useState(null);
  // novos estados para subcategorias
  const [categoriaAbertaId, setCategoriaAbertaId] = useState(null); //armazenando o id da categoria aberta
  const [subCategoriaLista, setSubCategoriaLista] = useState([]); //armazenando a lista de subcategorias
  const [subCategoriaModalAberto, setSubCategoriaModalAberto] = useState(false); //controlando a abertura do modal de subcategoria
  const [subCategoriaEditar, setSubCategoriaEditar] = useState(null); //armazenando a subcategoria que sera editada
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
  const buscarDadosSubCategoriasAPI = async (id) => {
    try {
      const resposta = await fetch(`${enderecoServidor}/subcategorias/${id}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${dadosUsuario.token}`,
        },
      });
      const dados = await resposta.json();
      setSubCategoriaLista(dados);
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
  const fecharModalSubCategoria = () => {
    setSubCategoriaModalAberto(false);
    setSubCategoriaEditar(null);
    if (categoriaAbertaId != null) {
      buscarDadosSubCategoriasAPI(categoriaAbertaId);
    }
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

  const botaoAlterarSubcategoria = (item) => {
    setSubCategoriaEditar(item);
    setSubCategoriaModalAberto(true);
  };
  const botaoExcluirSubcategoria = async (id) => {
    try {
      if (!confirm("Tem certeza que deseja excluir esta subcategoria?")) return;
      const resposta = await fetch(`${enderecoServidor}/subcategorias/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${dadosUsuario.token}`,
        },
      });

      if (resposta.ok) {
        buscarDadosSubCategoriasAPI(categoriaAbertaId);
      }
    } catch (error) {
      console.error("Erro ao excluir:", error);
    }
  };
  const exibirItemLista = (item) => {
    const estaAberta = item.id_categoria == categoriaAbertaId;
    return (
      <section key={item.id}>
        <div
          className={Estilos.linhaListagem}
          onClick={() => exibirListagemSubCategorias(item.id_categoria)}
        >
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
            {estaAberta ? (
              <MdExpandMore className="h-7 w-7 text-gray-500" />
            ) : (
              <MdChevronRight className="h-7 w-7 text-gray-500" />
            )}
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
        {/* exibindo listagem das subcategorias */}
        {estaAberta ? exibirSubCategorias(item) : null}
      </section>
    );
  };
  const exibirListagemSubCategorias = (id) => {
    if (categoriaAbertaId == id) {
      setCategoriaAbertaId(null);
    } else {
      setCategoriaAbertaId(id);
      buscarDadosSubCategoriasAPI(id);
    }
  };
  const botaoNovaSubCategoria = () => {
    setSubCategoriaEditar(null);
    setSubCategoriaModalAberto(true);
  };
  const exibirSubCategorias = (categoria) => {
    return (
      <div className=" bg-gray-50 p-4 mt-2 ml-10 rounded-lg border border-gray-200">
        <div className="flex justify-between items-center mb-3">
          <h4 className="font-bold text-gray-700">
            {" "}
            Subcategorias de {categoria.nome}
          </h4>
          <button
            className="bg-sky-600 px-3 py-1 rounded-md flex items-center text-white hover:bg-sky-700"
            onClick={botaoNovaSubCategoria}
          >
            <MdAdd className="h-5 w-5 mr-1" />
            Nova Subcategoria
          </button>
        </div>
        {subCategoriaLista.length == 0 ? (
          <p className="text-gray-800">nenhuma subCategoria cadastrada</p>
        ) : null}
        <div className="space-y-2">
          {subCategoriaLista.map((subcategoria) => (
            <div
              key={subcategoria.id_subcategoria}
              className="flex justify-between items-center py-2 bg-white rounded shadow-sm"
            >
              <p className=" text-gray-800">{subcategoria.nome}</p>
              <p className=" text-gray-800">{subcategoria.descricao}</p>

              <div className="flex items-center space-x-2">
                <button
                  className={Estilos.botaoAlterar}
                  onClick={() => botaoAlterarSubcategoria(subcategoria)}
                >
                  <MdEdit className="h-6 w-6 " />
                </button>
                <button
                  className={Estilos.botaoExcluir}
                  onClick={() =>
                    botaoExcluirSubcategoria(subcategoria.id_subcategorias)
                  }
                >
                  <MdDelete className="h-6 w-6 " />
                </button>
              </div>
            </div>
          ))}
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
      <SubCategoriasModal
        modalAberto={subCategoriaModalAberto}
        fecharModal={fecharModalSubCategoria}
        itemAlterar={subCategoriaEditar}
        categoriaPai={categoriaAbertaId}
      />
    </div>
  );
}
