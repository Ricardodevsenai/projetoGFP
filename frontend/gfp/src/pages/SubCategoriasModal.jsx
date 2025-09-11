import React, { useState, useEffect, useContext } from "react";
import { UsuarioContext } from "../UsuarioContext.jsx";
import { enderecoServidor } from "../utils.jsx";
import { useNavigate, useLocation } from "react-router-dom";
import Estilos from "../styles/Estilos.jsx";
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
  MdClose,
  MdSave,
} from "react-icons/md";

export default function SubCategoriasModal({modalAberto, fecharModal, itemAlterar, categoriaPai}) {
  const { dadosUsuario, setDadosUsuario, carregando } =
    useContext(UsuarioContext);
  const [nome, setNome] = useState("");

  const [saldoInicial, setSaldoInicial] = useState(0);
  const [dadosLista, setDadosLista] = useState([]);
 

useEffect(() => {
  if (itemAlterar) {
    setNome(itemAlterar.nome);

  }
},[itemAlterar,modalAberto]);


if (modalAberto == false) {
  return null;
  
}
  const botaoSalvar = async () => {
    if (nome.trim() == "") {
      alert("informe o nome da subcategoria");
      return;
    }
    const dados = {
      nome: nome,
      id_categoria: categoriaPai,
      ativo: true,
    };
    try {
      let endpoint = `${enderecoServidor}/subcategorias`;
      let metodo = "POST";
      if (itemAlterar) {
        endpoint += `/${itemAlterar.id_subcategorias}`;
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
        alert("SubCategoria salva com sucesso!");
        fecharModal();
      }
    } catch (error) {
      alert("erro ao salvar subcategoria " + error.message);
      console.log("erro ao salvar subcategoria: ", error.message);
    }
  };
  return (
    <div className=" fixed inset-0 bg-black/80 py-6 px-4 flex justify-center items-center z-50">
      <section className="w-full max-w-2xl bg-white p-8 rounded-lg shadow-lg text-gray-800">
        {/* cabeçalho */}
        <header className="flex itens-center gap-2 mb-6 border-b border-grat-200 pb-4">
          <MdCreditCard className="text-cyan-600 h-8 w-8" />
          <h2 className="text-2x1 font-bold">{itemAlterar ? "Editar SubCategoria" : "Nova SubCategoria"} </h2>
        </header>
        {/* Formulario de cadastro */}
        <div className="space-y-5 ">
          <label className={Estilos.labelCadastro}>Nome da Sub Categoria</label>
          <input
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="EX: cachorro"
            className={Estilos.inputCadastro}
          />
          
          <div className="flex justify-end gap-3 mt-8">
            {/* Botões de controle */}
            <button
              className={Estilos.botaoOutline}
              onClick={() => fecharModal()}
            >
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
