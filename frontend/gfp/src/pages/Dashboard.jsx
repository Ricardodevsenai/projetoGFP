import React, { useState, useEffect, useContext } from "react";
import { UsuarioContext } from "../UsuarioContext";
import {
  calcularDatasPeriodo,
  enderecoServidor,
  iconesTipoCategorias,
  iconesTipoContas,
} from "../utils.jsx";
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
  MdAutoAwesome,
  MdTrendingUp,
  MdWallet,
} from "react-icons/md";
import { useNavigate } from "react-router-dom";
import Estilos from "../styles/Estilos";
import Card from "../components/CardIndicador.jsx";
export default function Dashboard() {
  const [filtro, setFiltro] = useState({ periodo: "esteMes" });
  const [carregando, setCarregando] = useState(false);
  return (
    <div>
      <section className="flex mb-8 justify-between items-center gap-4 sm:flex-row">
        <div>
          <h1 className="text-3xl font-bold mb-2">Dashboard financeiro</h1>
          <p className="text-gray-200">Resumo de suas finanças</p>
        </div>
        <div className="flex gap-3 items-center">
          <div>
            <select
              className={`${Estilos.inputCadastro}`}
              value={filtro.periodo}
              onChange={(e) =>
                setFiltro({ ...filtro, periodo: e.target.value })
              }

              
            >
              <option value="esteMes" className="text-gray-800 ">Este Mês</option>
              <option value="mesPassado" className="text-gray-800">Mês passado</option>
              <option value="ultimos7" className="text-gray-800">ultimos 7 dias</option>
              <option value="ultimos30" className="text-gray-800">Ultimos 30 dias</option>
              <option value="Todos" className="text-gray-800 ">Todos</option>
            </select>
          </div>
          <button className="flex items-center gap-2 p-3 rounded-lg bg-gradient-to-r from-cyan-500 to-sky-600 font-semibold shadow-lg">
            <MdAutoAwesome className="h-6 w-6 " />
        Analizar com IA
          </button>
        </div>
      </section>
      {/* seçao 1 : Cards de indicadores - KPIs */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
<Card titulo="Total Receitas" icone={<MdTrendingUp className="h-9 w-9" />} valor={2500} cor ='#10b981'/>
<Card titulo="Total Despesas" icone={<MdAttachMoney className="h-9 w-9 " />} valor={1500} cor ='#ef4444'/>
<Card titulo="Saldo Líquido" icone={<MdWallet className="h-9 w-9 " />} valor={1000} cor ='#3b82f6'/>
      </section>
    </div>
  );
}
