import React, { useState, useEffect, useContext } from "react";
import { UsuarioContext } from "../UsuarioContext";
import {
  calcularDatasPeriodo,
  enderecoServidor,
  formatarDinheiro,
  iconesTipoCategorias,
  iconesTipoContas,
  listaCores2,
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
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useNavigate } from "react-router-dom";
import Estilos from "../styles/Estilos";
import Card from "../components/CardIndicador.jsx";
import { listaCores } from "../utils.jsx";

export default function Dashboard() {
  const [filtro, setFiltro] = useState({ periodo: "esteMes" });
  const [carregando, setCarregando] = useState(false);
  const [dadosDashboard, setDadosDashboard] = useState({
    despesasPorCategoria: [],
    despesasPorSubCategoria: [],
    proximosVencimentos: [],
    evolucao6meses: [],
  });
  const { dadosUsuario } = useContext(UsuarioContext);
  //variaveis de estado para a analise com ia
  const [analiseIA, setAnaliseIA] = useState("");
  const [carregandoAnalise, setCarregandoAnalise] = useState(null);
  const [erroAnalise, setErroAnalise] = useState(null);
  const [modalAnaliseAberto, setModalAnaliseAberto] = useState(false);

  const buscarDadosAPI = async () => {
    try {
      const { dataInicio, dataFim } = calcularDatasPeriodo(filtro.periodo);

      const parametros = new URLSearchParams();
      parametros.append("dataInicio", dataInicio);
      parametros.append("dataFim", dataFim);
      setCarregando(true);

      const resposta = await fetch(
        `${enderecoServidor}/transacao/dashboard?${parametros.toString()}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${dadosUsuario.token}`,
          },
        }
      );
      const dados = await resposta.json();
      setDadosDashboard(dados);
      console.log("dados", dados);
    } catch (error) {
      console.error("Erro ao buscar dados:", error);
    }
  };

  useEffect(() => {
    if (!carregando || dadosUsuario) {
      buscarDadosAPI();
    }
    // chamar apenas quando dadosUsuario estiver pronto
    if (dadosUsuario) {
      buscarDadosAPI();
    }
  }, [dadosUsuario, filtro.periodo]);

  const despesasPorCategoria = [
    { nome: "Moradia", valor: "500" },
    { nome: "Alimentação", valor: "300" },
    { nome: "Transporte", valor: "200" },
    { nome: "Lazer", valor: "100" },
  ];
  const despesasPorSubCategoria = [
    { nome: "Aluguel", valor: "400" },
    { nome: "Supermercado", valor: "250" },
    { nome: "Combustível", valor: " 150" },
    { nome: "Cinema", valor: "100" },
  ];

  const ModalAnalise = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            Análise Financeira com IA
          </h2>
          <button
            onClick={() => setModalAberto(false)}
            className="text-gray-400 hover:text-gray-600 text-3xl"
          >
            &times;
          </button>
        </div>
        <div className="min-h-[200px]">
          {carregandoAnalise && (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-600">Analisando suas finanças...</p>
            </div>
          )}
          {erroAnalise && (
            <p className="text-red-700 bg-red-50 p-4 rounded-lg">
              {erroAnalise}
            </p>
          )}
          {analise && (
            <div className="prose max-w-none whitespace-pre-wrap text-gray-700 leading-relaxed">
              {analise}
            </div>
          )}
        </div>
        <div className="flex justify-end mt-6 pt-4 border-t">
          <button
            onClick={() => setModalAberto(false)}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );

  const analiseComIA = async () => {
    setModalAnaliseAberto(true);
    setCarregandoAnalise(true);
    setErroAnalise(null);
    setAnaliseIA("");
    try {
      const prompt = `
      Você é um assistente financeiro inteligente. Com base nos seguintes dados financeiros do usuário, forneça uma análise detalhada, incluindo insights sobre padrões de gastos, sugestões de economia e recomendações para melhorar a saúde financeira geral. ${JSON.stringify(
        dadosDashboard
      )} 
      faça uma analise de no maximo 180 palavras`;
      //apikey da openai
      const apiKey = "sk-*******************************";
      const resposta = await fetch(
        `https://api.openai.com/v1/chat/completions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "user",
                content: prompt,

              },
            ],
            max_tokens: 300,
            temperature: 0.7,
          }),
        }
      );
      const dados = await resposta.json();
     setAnaliseIA(dados.choices[0].message.content);
      console.log("dados", dados);
    } catch (error) {
      console.error("Erro ao buscar dados:", error);
    }
  };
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
              className={`${Estilos.inputCadastro} `}
              value={filtro.periodo}
              onChange={(e) =>
                setFiltro({ ...filtro, periodo: e.target.value })
              }
            >
              <option value="esteMes" className="text-gray-800 ">
                Este Mês
              </option>
              <option value="mesPassado" className="text-gray-800">
                Mês passado
              </option>
              <option value="ultimos7" className="text-gray-800">
                ultimos 7 dias
              </option>
              <option value="ultimos30" className="text-gray-800">
                Ultimos 30 dias
              </option>
              <option value="Todos" className="text-gray-800 ">
                Todos
              </option>
            </select>
          </div>
          <button
            onClick={analiseComIA}
            className="flex items-center gap-2 p-3 rounded-lg bg-gradient-to-r from-cyan-500 to-sky-600 font-semibold shadow-lg"
          >
            <MdAutoAwesome className="h-6 w-6 " />
            Analizar com IA
          </button>
        </div>
      </section>
      {/* seçao 1 : Cards de indicadores - KPIs */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card
          titulo="Total Receitas"
          icone={<MdTrendingUp className="h-9 w-9" />}
          valor={formatarDinheiro(dadosDashboard.receitas)}
          cor="#10b981"
        />
        <Card
          titulo="Total Despesas"
          icone={<MdAttachMoney className="h-9 w-9 " />}
          valor={formatarDinheiro(dadosDashboard.despesas)}
          cor="#ef4444"
        />
        <Card
          titulo="Saldo Líquido"
          icone={<MdWallet className="h-9 w-9 " />}
          valor={formatarDinheiro(
            dadosDashboard.receitas - dadosDashboard.despesas
          )}
          cor="#3b82f6"
        />
      </section>
      {/* seção 2: Gráficos */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md mt-6">
          <h3 className="text-xl font-bold mb-4 text-gray-800">
            Despesas por Categoria
          </h3>
          {dadosDashboard.despesasPorCategoria.length == 0 ? (
            <p className="text-gray-500 text-center">
              Nenhuma despesa registrada no periodo
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={dadosDashboard.despesasPorCategoria}
                  dataKey={(item) => parseFloat(item.valor)}
                  nameKey="nome"
                  label={(item) => item.nome}
                >
                  {dadosDashboard.despesasPorCategoria.map((item, index) => (
                    <Cell
                      key={index}
                      fill={listaCores[index % listaCores.length]}
                    />
                  ))}
                  <Tooltip />
                  <Legend />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md mt-6">
          <h3 className="text-xl font-bold mb-4 text-gray-800">
            Despesas por SubCategoria
          </h3>
          {dadosDashboard.despesasPorSubCategoria.length == 0 ? (
            <p className="text-gray-500 text-center">
              Nenhuma despesa registrada no periodo
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={dadosDashboard.despesasPorSubCategoria}
                  dataKey={(item) => parseFloat(item.valor)}
                  nameKey="nome"
                  label={(item) => item.nome}
                >
                  {dadosDashboard.despesasPorSubCategoria.map((item, index) => (
                    <Cell
                      key={index}
                      fill={listaCores2[index % listaCores.length]}
                    />
                  ))}
                  <Tooltip />
                  <Legend />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>
      {/* seção 3: ultimo 6 meses */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 mt-6 ">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-bold mb-4 text-gray-800">
            Ultimos 6 meses
          </h3>

          <div className="space-y-3">
            {dadosDashboard.evolucao6meses.length == 0 ? (
              <p className="text-gray-500 text-center">
                Nenhuma registro no periodo
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dadosDashboard.evolucao6meses}>
                  <XAxis dataKey="mes" fontSize={12} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="total_receitas"
                    fill="#3b82f6"
                    name="Total Receitas"
                    radius={[8, 8, 0, 0]}
                  />
                  <Bar
                    dataKey="total_despesas"
                    fill="#ef4444"
                    name="Total Despesas"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </section>
      {/* seção 4: Listagem */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 mt-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-bold mb-4 text-gray-800">
            Proximos vencimentos
          </h3>

          <div className="space-y-3"></div>
        </div>
      </section>

      {modalAnaliseAberto == true ? <ModalAnalise /> : null}
    </div>
  );
}
