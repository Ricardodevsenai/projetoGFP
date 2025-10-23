import { BD } from "../db.js";

class rotasTransacao {
  static async novaTransacao(req, res) {
    const { descricao, valor, data_transacao, data_vencimento,  id_conta, id_categoria, id_subcategoria, id_usuario, num_parcelas, parcela_atual,tipo } = req.body;
  

    try {
      const transacao = await BD.query(`
                INSERT INTO transacoes (descricao, valor, data_transacao, data_vencimento, id_conta,tipo, id_categoria, id_subcategoria, id_usuario, num_parcelas, parcela_atual)
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
        [descricao, valor, data_transacao, data_vencimento,  id_conta,tipo, id_categoria, id_subcategoria, id_usuario, num_parcelas, parcela_atual]
      );

      res.status(201).json("Transação Cadastrada");
    } catch (error) {
      console.error("Erro ao criar transação:", error);
      res.status(500).json({ message: "Erro ao criar transação", error: error.message });
    }
  }

  static async listarTransacao(req, res) {
    try {
      const { dataInicio, dataFim } = req.query;
      
      const transacoes = await BD.query(`
           SELECT t.*, 
       u.nome AS nome_usuario, 
       lt.nome AS nome_conta, 
       ct.nome AS nome_categoria, 
       sct.nome AS nome_subcategoria, 
       ct.icone, 
       ct.cor 
FROM transacoes AS t 
LEFT JOIN usuarios u ON t.id_usuario = u.id_usuario 
INNER JOIN contas lt ON t.id_conta = lt.id_conta 
INNER JOIN categorias ct ON t.id_categoria = ct.id_categoria 
LEFT JOIN subcategorias sct ON t.id_subcategoria = sct.id_subcategorias 
where t.data_vencimento BETWEEN $1 AND $2 
ORDER BY t.data_vencimento DESC `, [dataInicio, dataFim]);
      res.status(200).json(transacoes.rows);
    } catch (error) {
      console.error("Erro ao listar locais:", error);
      res.status(500).json({ message: "Erro ao listar locais", error: error.message });
    }
  }

  static async deletarTransacao(req, res) {
    const { id } = req.params;
    try {
      // Chama o metodo na classe usuario para deletar um usuario
      const transacao = await BD.query(
        `DELETE FROM transacoes WHERE id_transacao = $1 `,
        [id]
      );
      return res.status(200).json({ message: "Transação deletada com sucesso!" });
    } catch (error) {
      console.error("Erro ao deletar transação:", error);
      res.status(500).json({ message: "Erro ao deletar transação", error: error.message });
    }
  }

  static async consultaPorId(req, res) {
    const { id } = req.params;

    try {
      const transacao = await BD.query(
        `SELECT * FROM transacoes WHERE id_transacao = $1`,
        [id]
      );
      return res.status(200).json(transacao.rows[0]);
    } catch (error) {
      console.error("Erro ao consultar transação:", error);
      res.status(500).json({ message: "Erro ao consultar transação", error: error.message });
    }
  }

  static async atualizarTodosCampos(req, res) {
    const { id } = req.params;
    const { valor,
      descricao,
      data_transacao,
      data_vencimento,
      
      tipo_transacao,
      id_local_transacao,
      id_categoria,
      id_subcategoria,
      id_usuario,
      num_parcelas,
      parcela_atual } = req.body;
    try {
      const transacao = await BD.query(
        `UPDATE transacoes SET valor = $1
                 descricao = $2,
                  data_transacao = $3,
                   data_vencimento = $4,
                    = $5,
                     tipo_transacao = $6,
                      id_local_transacao = $7,
                       id_categoria = $8,
                        id_subcategoria = $9,
                         id_usuario = $10,
                         num_parcelas = $11,
                          parcela_atual = $12   WHERE id_transacao = $13 RETURNING *`, // comando para atualizar o usuario
        [valor,
          descricao,
          data_transacao,
          data_vencimento,
          
          tipo_transacao,
          id_local_transacao,
          id_categoria,
          id_subcategoria,
          id_usuario,
          num_parcelas,
          parcela_atual, id] // comando para atualizar o usuario
      )
      return res.status(200).json(transacao.rows[0]);
    } catch (error) {
      console.error("Erro ao atualizar transação:", error);
      res.status(500).json({ message: "Erro ao atualizar transação", error: error.message });
    }
  }

static async dadosDashboard(req, res) {
    const { dataInicio, dataFim } = req.query;

    try {
        //query para os indicadores do dashboard (KPIs)
        const kpis =
            `select COALESCE(SUM(CASE WHEN tipo = 'ENTRADA' THEN valor ELSE 0 END), 0) AS receitas,
             COALESCE(SUM(CASE WHEN tipo = 'SAIDA' THEN valor ELSE 0 END), 0) AS despesas from transacoes where data_vencimento BETWEEN $1 AND $2`
      
const categoriasQuery = ` select c.nome, SUM(t.valor) as valor from transacoes as  t
INNER JOIN categorias c ON t.id_categoria = c.id_categoria
where t.tipo = 'SAIDA' AND t.data_vencimento BETWEEN $1 AND $2
GROUP BY c.nome order by valor DESC`;

const subcategoriasQuery = ` select s.nome, SUM(t.valor)::float as valor from transacoes as t
INNER JOIN subcategorias s ON t.id_subcategoria = s.id_subcategorias
where t.tipo = 'SAIDA' AND t.data_vencimento BETWEEN $1 AND $2
GROUP BY s.nome order by valor DESC`;

const vencimentoQuery = ` select t.valor,t.data_vencimento, sct.nome AS nome_subcategoria, ct.icone,ct.cor from transacoes as t
 JOIN subcategorias sct ON t.id_subcategoria = sct.id_subcategorias
  JOIN categorias ct ON t.id_categoria = ct.id_categoria
where t.data_vencimento BETWEEN $1 AND $2 and data_pagamento IS NULL
order by t.data_vencimento`;

const evolucao6mesesQuery = `
        SELECT
            TO_CHAR(t.data_vencimento, 'MM/YYYY') AS mes,
            SUM(CASE WHEN t.tipo = 'ENTRADA' THEN t.valor ELSE 0 END) AS total_receitas,
            SUM(CASE WHEN t.tipo = 'SAIDA' THEN t.valor ELSE 0 END) AS total_despesas
        FROM transacoes AS t
        JOIN categorias ct ON t.id_categoria = ct.id_categoria
        JOIN subcategorias sct ON t.id_subcategoria = sct.id_subcategorias
        WHERE 
            t.data_vencimento >= (CURRENT_DATE - INTERVAL '6 months')
        GROUP BY TO_CHAR(t.data_vencimento, 'MM/YYYY')
        ORDER BY TO_DATE(TO_CHAR(t.data_vencimento, 'MM/YYYY'), 'MM/YYYY');
      `



//execultando todas as query em paralelo para otimizar 
const [kpisResult, categoriasResult, subcategoriasResult, vencimentoResult, evolucao6meses] = await Promise.all([
    BD.query(kpis, [dataInicio, dataFim]),
    BD.query(categoriasQuery, [dataInicio, dataFim]),
    BD.query(subcategoriasQuery, [dataInicio, dataFim]),
    BD.query(vencimentoQuery, [dataInicio, dataFim]),
    BD.query(evolucao6mesesQuery)
]);

        return res.status(200).json({
            receitas: kpisResult.rows[0].receitas,
            despesas: kpisResult.rows[0].despesas,
            despesasPorCategoria: categoriasResult.rows,
            despesasPorSubCategoria: subcategoriasResult.rows,
            proximosVencimentos: vencimentoResult.rows,
            evolucao6meses: evolucao6meses.rows

        });

    } catch (error) {
        console.error("Erro ao listar transações do dashboard:", error);
        res.status(500).json({ message: "Erro ao listar transações do dashboard", error: error.message });
    }
}

  static async atualizar(req, res) {
    const { id } = req.params;
    const { valor, descricao, data_transacao, data_vencimento,  tipo_transacao, id_local_transacao, id_categoria, id_subcategoria, id_usuario, num_parcelas, parcela_atual } = req.body;
    try {
      // Inicializar arrays(vetores) para armazenar os campos e valores que serão atualizados
      const campos = [];
      const valores = [];

      // Verificar quais campos foram fornecidos
      if (valor !== undefined) {
        campos.push(`valor = $${valores.length + 1}`);
        valores.push(valor);
      }
      if (descricao !== undefined) {
        campos.push(`descricao = $${valores.length + 1}`);
        valores.push(descricao);
      }
      if (data_transacao !== undefined) {
        campos.push(`data_transacao = $${valores.length + 1}`);
        valores.push(data_transacao);
      }
      if (data_vencimento !== undefined) {
        campos.push(`data_vencimento = $${valores.length + 1}`);
        valores.push(data_vencimento);
      }
      if (tipo_transacao !== undefined) {
        campos.push(`tipo_transacao = $${valores.length + 1}`);
        valores.push(tipo_transacao);
      }
      if (id_local_transacao !== undefined) {
        campos.push(`id_local_transacao = $${valores.length + 1}`);
        valores.push(id_local_transacao);
      }
      if (id_categoria !== undefined) {
        campos.push(`id_categoria = $${valores.length + 1}`);
        valores.push(id_categoria);
      }
      if (id_subcategoria !== undefined) {
        campos.push(`id_subcategoria = $${valores.length + 1}`);
        valores.push(id_subcategoria);
      }
      if (id_usuario !== undefined) {
        campos.push(`id_usuario = $${valores.length + 1}`);
        valores.push(id_usuario);
      }
      if (num_parcelas !== undefined) {
        campos.push(`num_parcelas = $${valores.length + 1}`);
        valores.push(num_parcelas);
      }
      if (parcela_atual !== undefined) {
        campos.push(`parcela_atual = $${valores.length + 1}`);
        valores.push(parcela_atual);
      }
      if (campos.length === 0) {
        return res.status(400).json({ message: "Nenhum campo para atualizar foi fornecido." });
      }

      // adicionar o id ao final de valores

      // montamos a query dinamicamente
      const query = `UPDATE transacoes SET ${campos.join(", ")}  
                          WHERE id_transacao = ${id} RETURNING *`;
      // Executando a query
      const transacao = await BD.query(query, valores);

      // Verifica se o uusario foi atualizado
      if (transacao.rows.length === 0) {
        return res.status(404).json({ message: "Transação não encontrado" });
      }

      return res.status(200).json(transacao.rows[0]);
    } catch (error) {
      console.error("Erro ao atualizar transação:", error);
      res.status(500).json({ message: "Erro ao atualizar transação", error: error.message });
    }
  }
}

export default rotasTransacao;