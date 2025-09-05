import React, { useState, useEffect, useContext } from "react";
import { UsuarioContext } from "../UsuarioContext.jsx";
import { enderecoServidor, iconesTipoCategorias, listaCores, listaIcones } from "../utils.jsx";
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

export default function CategoriasModal({
  modalAberto,
  fecharModal,
  itemAlterar,
}) {
  const { dadosUsuario, setDadosUsuario, carregando } =
    useContext(UsuarioContext);
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [tipo_transacao, setTipo_Transacao] = useState("SAIDA");
  const [gasto_Fixo, setGasto_Fixo] = useState(false);
  const [cor, setCor] = useState(listaCores[0]);
  const [icone, setIcone] = useState(listaCores[0]);
  const [dadosLista, setDadosLista] = useState([]);

  useEffect(() => {
    if (itemAlterar) {
      setNome(itemAlterar.nome);
      setDescricao(itemAlterar.descricao);
      setTipo_Transacao(itemAlterar.tipo_transacao);
      setCor(itemAlterar.cor);
      setIcone(itemAlterar.icone);
      setGasto_Fixo(itemAlterar.gasto_fixo);
    }
  }, [itemAlterar, modalAberto]);

  if (modalAberto == false) {
    return null;
  }
  const botaoSalvar = async () => {
    if (nome.trim() == "") {
      alert("informe o nome da categoria");
      return;
    }

    const dados = {
      nome: nome,
      descricao: descricao,
      tipo_transacao: tipo_transacao,
      cor: cor,
      icone: icone,
      gasto_fixo: gasto_Fixo,
      ativo: true,
    };
    try {
      let endpoint = `${enderecoServidor}/categorias`;
      let metodo = "POST";
      if (itemAlterar) {
        endpoint += `/${itemAlterar.id_categoria}`;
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
        alert("Categoria salva com sucesso!");
        fecharModal();
      }
    } catch (error) {
      alert("erro ao salvar categoria " + error.message);
      console.log("erro ao salvar categoria: ", error.message);
    }
  };
  return (
    <div className=" fixed inset-0 bg-black/80 py-6 px-4 flex justify-center items-center z-50">
      <section className="w-full max-w-2xl bg-white p-8 rounded-lg shadow-lg text-gray-800">
        {/* cabeçalho */}
        <header className="flex itens-center gap-2 mb-6 border-b border-grat-200 pb-4">
          <MdCreditCard className="text-cyan-600 h-8 w-8" />
          <h2 className="text-2x1 font-bold">
            {itemAlterar ? "Editar Categoria" : "Nova Categoria"}{" "}
          </h2>
        </header>
        {/* Formulario de cadastro */}
        <div className="space-y-5 ">
          <div className="flex rounded-md shadow-sm">
            <button
              type="button"
              onClick={() => setTipo_Transacao("ENTRADA")}
              className={`flex-1 p-2 rounded-l-md ${
                tipo_transacao == "ENTRADA"
                  ? "bg-green-500 text-white"
                  : "bg-gray-500"
              }`}
            >
              Entrada
            </button>
            <button
              type="button"
              onClick={() => setTipo_Transacao("SAIDA")}
              className={`flex-1 p-2 rounded-r-md ${
                tipo_transacao == "SAIDA"
                  ? "bg-red-500 text-white"
                  : "bg-gray-500"
              }`}
            >
              Saida
            </button>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-2/3">
              <label className={Estilos.labelCadastro}>Nome da Categoria</label>
              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="EX: cachorro"
                className={Estilos.inputCadastro}
              />
            </div>
            <input
              type="checkbox"
              checked={gasto_Fixo}
              onChange={(e) => setGasto_Fixo(e.target.checked)}
            />

            <label> Gasto Fixo</label>
          </div>
                 <label className={Estilos.labelCadastro}>Descrição da categoria (opcional)</label>
              <input
                type="text"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="EX: despesas com cachorro"
                className={Estilos.inputCadastro}
              />
          <label className={Estilos.labelCadastro}>Escolha uma cor</label>
          <div className={Estilos.listaItensModalCategorias}>
            {listaCores.map((corItem) => (
              <div
                key={corItem}
                className={ `${Estilos.iconesCorBotaoModal} ${ cor == corItem ? "ring-2 ring-offset-2 ring-cyan-500" : ""}`}
                style={{ backgroundColor: corItem }}
                onClick={() => setCor(corItem)}
              />
            ))}
          </div>
             <label className={Estilos.labelCadastro}>Escolha um icone</label>
          <div className={Estilos.listaItensModalCategorias}>
            {listaIcones.map((iconeItem) => (
              <div
                key={iconeItem}
                className={ `${Estilos.iconesCorBotaoModal} ${ icone == iconeItem ? "ring-2 ring-offset-2 ring-cyan-500" : ""}`}
                style={{ backgroundColor: cor }}
                onClick={() => setIcone(iconeItem)}>
                  {iconesTipoCategorias[iconeItem]}
               </div>
            ))}
          </div>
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
