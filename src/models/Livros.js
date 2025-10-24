const { Model, DataTypes } = require('sequelize');
const bcryptjs = require('bcryptjs');

//Model de Livros com seus atributos definidos
class Livros extends Model {
    static init(sequelize) {
        super.init({
            titulo: {
                type: DataTypes.STRING(100),
                allowNull: false,
                validate: {
                    len: {
                        args: [3, 100],
                        msg: 'Títulos precisam ter mais de 3 caracteres',
                    },
                },
            },
            descricao: {
                type: DataTypes.STRING(1000),
                allowNull: true
            },
            status: {
                type: DataTypes.STRING(10),
                allowNull: false,
                validate: {
                    isIn: {
                        args: [['rascunho', 'publicado', 'arquivado']],
                        msg: 'O status deve ser "rascunho", "publicado" ou "arquivado".',
                    },
                }
            },
            autor: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            usuario_criador: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            isbn: {
                type: DataTypes.STRING(13),
                allowNull: false,
                unique: true,
            },
            numero_paginas: {
                type: DataTypes.INTEGER,
                allowNull: false
            }
        }, {
            sequelize,
            tableName: 'livros',
            createdAt: 'created_at',
            updatedAt: 'updated_at'
        })

    }

    //Associações com as demais tabelas (autor e usuário)
    static associate(models) {
        this.belongsTo(models.Autores, { foreignKey: "autor"});
        this.belongsTo(models.User, { foreignKey: "usuario_criador", as: "user"});
    }
}

module.exports = Livros;