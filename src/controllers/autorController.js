const Autor = require('../models/Autores.js')

module.exports = {
    //Registro de autores
    async register(req,res) {
        try {
            const {
                nome,
                data_nascimento,
                cidade,
                tipo_autor,
            } = req.body;

            if(!tipo_autor) {
                return res.status(403).json({
                errors: ["Autor precisa ter um tipo!"],
                });
            }

            if(tipo_autor =='pessoa' && (cidade || !data_nascimento)) {
                return res.status(403).json({
                errors: ["Pessoas possuem cadastro de data de nascimento mas não cidade."],
                }); 
            }

            if(tipo_autor =='instituição' && (!cidade || data_nascimento)) {
                return res.status(403).json({
                errors: ["Instituições possuem cadastro de cidade mas não data de nascimento."],
                }); 
            }

            if(tipo_autor != 'pessoa' && tipo_autor != 'instituição') {
                return res.status(403).json({
                errors: ["Tipo de autor precisa ser ou 'pessoa' ou 'instituição'."],
                });
            }

            const autor = await Autor.create({
                nome,
                data_nascimento,
                cidade,
                tipo_autor,
            });

            return res.json(autor)

        } catch (error){
            throw error;
        }
    },

    //Mostrar autor específico por Id
    async show(req,res) {
        const { autor_id } = req.params;

        const autor = await Autor.findByPk(autor_id);

        if(!autor) {
            return res.status(400).json({ error: 'Autor não achado' });
        }

        return res.json(autor);
    },

    //Listagem de autores por paginação
    async list(req,res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;

            const offset = (page - 1) * limit;

            const { count, rows } = await Autor.findAndCountAll({
            limit,
            offset,
            order: [['created_at', 'DESC']],
            });

            return res.status(200).json({
            totalRegistros: count,
            totalPaginas: Math.ceil(count / limit),
            paginaAtual: page,
            resultados: rows,
            });
        } catch (error) {
            console.error(err);
            res.status(500).json({ erro: 'Erro ao listar livros' });
        }
    },
}