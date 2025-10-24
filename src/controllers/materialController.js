const Livro = require('../models/Livros.js');
const Artigo = require('../models/Artigos.js');
const Video = require('../models/Videos.js');

const User = require('../models/User.js');
const Autor = require('../models/Autores.js');

const axios = require('axios');
const { Op } = require('sequelize');

module.exports = {
    //Registro de material (livro/artigo/video)
    async register(req, res) {
        let materialCriado = null; 
        
        try {
            const { userId } = req;
            const {
                tipo,
                titulo,
                descricao,
                status,
                autor,
                isbn,
                numero_paginas,
                doi,
                duracao,
            } = req.body;

            const user = await User.findByPk(userId);
            if (!user) {
                return res.status(401).json({
                    errors: ["Usuário não logado"],
                });
            }

            if (!tipo || !status || !autor) {
                return res.status(400).json({
                    errors: ["Material precisa de um autor, tipo (livro, artigo ou video) e status!"],
                });
            }

            const dadosComuns = {
                titulo,
                descricao,
                status,
                autor,
                usuario_criador: userId,
            };

            if (tipo === 'livro') {
                if (!isbn) {
                    return res.status(400).json({
                        errors: ["Livro precisa de ISBN e Número de Páginas válidos!"],
                    });
                }

                let data;

                if (!titulo || !numero_paginas) {
                    const bookInfo = await axios.get(`https://openlibrary.org/isbn/${isbn}`);
                    data = bookInfo.data;
                }

                materialCriado = await Livro.create({
                    ...dadosComuns,
                    titulo: titulo || data?.title,
                    isbn,
                    numero_paginas: numero_pagina || data?.number_of_pages,
                });

            } else if (tipo === 'artigo') {
                if (!titulo || !status || !autor) {
                    return res.status(400).json({
                        errors: ["Os campos título, status e autor são obrigatórios!"],
                    });
                }

                if (!doi) {
                    return res.status(400).json({
                        errors: ["Artigo precisa ter um DOI!"],
                    });
                }

                materialCriado = await Artigo.create({
                    ...dadosComuns,
                    doi,
                });

            } else if (tipo === 'video') {
                if (!titulo || !status || !autor) {
                    return res.status(400).json({
                        errors: ["Os campos título, status e autor são obrigatórios!"],
                    });
                }

                if (!duracao || duracao <= 0) {
                    return res.status(400).json({
                        errors: ["Vídeo precisa de uma duração válida (maior que 0)!"],
                    });
                }

                materialCriado = await Video.create({
                    ...dadosComuns,
                    duracao,
                });

            } else {
                return res.status(400).json({
                    errors: ["Tipo de material inválido. Use: livro, artigo ou video."],
                });
            }

            if (!materialCriado) {
                return res.status(500).json({ errors: ["Falha desconhecida ao criar o material."] });
            }
            
            return res.status(201).json(materialCriado);

        } catch (error) {
            console.error('Erro ao criar material:', error);
            return res.status(500).json({ error: 'Erro interno do servidor ao processar a requisição.' });
        }
    },

    //Update no status do material (podendo ser: rascunho, publicado e arquivado)
    //Só podendo ser feito pelo usuário que o cadastrou
    async update_status(req,res) {
        try {
            const { userId } = req;
            const { material_id, tipo } = req.params;

            const { status } = req.body;

            const user = await User.findByPk(userId);
            if (!user) {
                return res.status(401).json({
                    errors: ["Usuário não logado"],
                });
            }

            if (tipo === 'livro') {
                MaterialModel = Livro;
            } if (tipo === 'artigo') {
                MaterialModel = Artigo;
            } if (tipo === 'video') {
                MaterialModel = Video;
            }

            const material = await MaterialModel.findByPk(material_id);

            if (!material) {
                return res.status(404).json({ error: 'Material não encontrado.' });
            }

            if (material.usuario_criador != userId) {
                return res.status(401).json({ error: 'Livro não cadastrado por usuário logado!' });
            }

            const [updatedRows] = await MaterialModel.update(
                { status: status },
                { where: { id: material_id } }
            );

            if (updatedRows === 0) {
                return res.status(500).json({ error: 'Falha ao atualizar o status.' });
            }

            return res.status(200).json({ message: 'Status atualizado com sucesso!', new_status: status });

        } catch (error) {
            throw error;
        }
    },

    //Deletar material (só podendo ser feito pelo usuário que o cadastrou)
    async delete(req,res) {
        const { userId } = req;
        const { material_id, tipo } = req.params;

        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(401).json({
            errors: ["Usuário não logado"],
            });
        }

        if (tipo === 'livro') {
            MaterialModel = Livro;
        } if (tipo === 'artigo') {
            MaterialModel = Artigo;
        } if (tipo === 'video') {
            MaterialModel = Video;
        }

        const material = await MaterialModel.findByPk(material_id);

        if (!material) {
            return res.status(404).json({ error: 'Material não encontrado.' });
        }

        if (material.usuario_criador != userId) {
            return res.status(401).json({ error: 'Livro não cadastrado por usuário logado!' });
        }

        await MaterialModel.destroy({
                where: {
                    id: material_id
                }
            });

            if (material.usuario_criador !== userId) {
                return res.status(401).json({ error: 'Material não pertence ao usuário logado!' });
            }

            await material.destroy();

            return res.status(200).json({ message: 'Material deletado com sucesso' });

    },

    //Pesquisa de material por título, descrição e autor
    async search(req, res) {
        const { userId } = req;
        const { tipo } = req.params;

        const { pesquisa, page = 1, pageSize = 10 } = req.query;

        if (!pesquisa || pesquisa.trim() === '') {
            return res.status(400).json({
                errors: ["O termo de pesquisa não pode estar vazio."],
            });
        }

        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(401).json({
                errors: ["Usuário não logado"],
            });
        }

        let MaterialModel;

        switch (tipo) {
            case 'livro':
                MaterialModel = Livro;
                break;
            case 'artigo':
                MaterialModel = Artigo;
                break;
            case 'video':
                MaterialModel = Video;
                break;
            default:
                return res.status(400).json({ error: 'Tipo de material inválido.' });
        }

        const limit = parseInt(pageSize, 10);
        const offset = (parseInt(page, 10) - 1) * limit;

        const searchParam = `%${pesquisa.trim()}%`;

        try {
            const queryOptions = {
                where: {
                    [Op.or]: [
                        { titulo: { [Op.like]: searchParam } },
                        { descricao: { [Op.like]: searchParam } },
                    ],
                },
                limit,
                offset,
                include: [{
                    model: Autor,
                    required: false,
                    where: {
                        nome: { [Op.like]: searchParam }
                    }
                }],
                subQuery: false,
            };

            queryOptions.where[Op.or].push({ '$Autore.nome$': { [Op.like]: searchParam } });


            const { count, rows: materiais } = await MaterialModel.findAndCountAll(queryOptions);

            const totalCount = typeof count === 'number' ? count : count.length;
            const totalPages = Math.ceil(totalCount / limit);

            return res.status(200).json({
                pesquisa: pesquisa,
                tipo: tipo,
                paginaAtual: parseInt(page, 10),
                limitePorPagina: limit,
                totalMateriais: totalCount,
                totalPaginas: totalPages,
                materiais,
            });

        } catch (error) {
            console.error('Erro na pesquisa de material:', error);
            return res.status(500).json({ error: 'Erro interno ao realizar a pesquisa.' });
        }
    }
}