import { BD } from "../db.js";

const SECRET_KEY = "chave_api_gfp";

class rotasCategorias {
  static async novaCategoria(req, res) {
    const { nome, tipo_transacao,descricao, gasto_fixo, cor, icone } =
      req.body;
    // Validando dados
    if (!nome || !tipo_transacao) {
      return res
        .status(400)
        .json({ message: "Todos os campos são obrigatórios!" });
    }

    try {
      const categoria = await BD.query(
        `
                    INSERT INTO categorias (nome, tipo_transacao,descricao,gasto_fixo, cor, icone) 
                        VALUES ($1, $2, $3, $4, $5,$6) RETURNING *`,
        [nome, tipo_transacao,descricao, gasto_fixo, cor, icone]
      );

      res.status(201).json("Categoria Cadastrada");
    } catch (error) {
      console.error("Erro ao criar categoria:", error);
      res
        .status(500)
        .json({ message: "Erro ao criar categoria", error: error.message });
    }
  }

  static async listarCategorias(req, res) {
    try {
      const categoria = await BD.query(`
                    SELECT * FROM categorias
                    WHERE categorias.ativo = true
                    ORDER BY id_categoria`);
      res.status(200).json(categoria.rows);
    } catch (error) {
      console.error("Erro ao listar categorias:", error);
      res
        .status(500)
        .json({ message: "Erro ao listar categorias", error: error.message });
    }
  }
  static async deletarCategoria(req, res) {
    const { id } = req.params;
    try {
      // Chama o metodo na classe usuario para deletar um usuario
      const categoria = await BD.query(
        `UPDATE categorias SET ativo = false WHERE id_categoria = $1 `,
        [id]
      );
      return res
        .status(200)
        .json({ message: "Categoria desativada com sucesso!" });
    } catch (error) {
      console.error("Erro ao deletar categoria:", error);
      res
        .status(500)
        .json({ message: "Erro ao deletar categoria", error: error.message });
    }
  }

  static async consultaPorId(req, res) {
    const { id } = req.params;

    try {
      const categoria = await BD.query(
        `SELECT *from categorias WHERE categorias.ativo = true and categorias.id_categoria = $1
                ORDER BY categorias.id_categoria`,
        [id]
      );
      return res.status(200).json(categoria.rows[0]);
    } catch (error) {
      console.error("Erro ao consultar categoria:", error);
      res
        .status(500)
        .json({ message: "Erro ao consultar categoria", error: error.message });
    }
  }

  static async atualizarTodosCampos(req, res) {
    const { id } = req.params;
    const { nome, tipo_transacao,descricao, gasto_fixo, cor, icone } = req.body; // Removido id_usuario
    try {
      const categoria = await BD.query(
        `UPDATE categorias SET nome = $1, tipo_transacao = $2,descricao= $3, gasto_fixo = $4, icone = $5, cor = $6 WHERE id_categoria = $7 RETURNING *`,
        [nome, tipo_transacao,descricao, gasto_fixo, icone, cor, id]
      );
      return res.status(200).json(categoria.rows[0]);
    } catch (error) {
      console.error("Erro ao atualizar categoria:", error);
      res
        .status(500)
        .json({ message: "Erro ao atualizar categoria", error: error.message });
    }
  }

  static async atualizar(req, res) {
    const { id } = req.params;
    const { nome, tipo_transacao,descricao, gasto_fixo, cor, icone } = req.body; // Removido id_usuario
    try {
      const campos = [];
      const valores = [];

      if (nome !== undefined) {
        campos.push(`nome = $${valores.length + 1}`);
        valores.push(nome);
      }
      if (tipo_transacao !== undefined) {
        campos.push(`tipo_transacao = $${valores.length + 1}`);
        valores.push(tipo_transacao);
      }
      if (gasto_fixo !== undefined) {
        campos.push(`gasto_fixo = $${valores.length + 1}`);
        valores.push(gasto_fixo);
      }
      if (descricao !== undefined) {
        campos.push(`descricao = $${valores.length + 1}`);
        valores.push(descricao);
      }
      if (cor !== undefined) {
        campos.push(`cor = $${valores.length + 1}`);
        valores.push(cor);
      }
      if (icone !== undefined) {
        campos.push(`icone = $${valores.length + 1}`);
        valores.push(icone);
      }

      if (campos.length === 0) {
        return res
          .status(400)
          .json({ message: "Nenhum campo para atualizar foi fornecido." });
      }

      // adicionar o id ao final de valores

      // montamos a query dinamicamente
      const query = `UPDATE categorias SET ${campos.join(", ")}  
                              WHERE id_categoria = ${id} RETURNING *`;
      // Executando a query
      const categoria = await BD.query(query, valores);

      // Verifica se o uusario foi atualizado
      if (categoria.rows.length === 0) {
        return res.status(404).json({ message: "Categoria não encontrado" });
      }

      return res.status(200).json(categoria.rows[0]);
    } catch (error) {
      console.error("Erro ao atualizar categoria:", error);
      res
        .status(500)
        .json({ message: "Erro ao atualizar categoria", error: error.message });
    }
  }
  static async filtrarCategorias(req, res) {
    const { tipo_transacao } = req.query;
    try {
      const query = `
                select * from categorias 
                where tipo_transacao = $1 and ativo = true 
                order by nome    
            `;

      const resposta = await BD.query(query, [tipo_transacao]);
      res.status(200).json(resposta.rows);
    } catch (error) {
      console.error("Erro ao listar categorias:", error);
      res
        .status(500)
        .json({ message: "Erro ao listar categorias", error: error.message });
    }
  }
}

export default rotasCategorias;
