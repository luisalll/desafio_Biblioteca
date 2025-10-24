const { Model, DataTypes } = require('sequelize');
const bcryptjs = require('bcryptjs');

//Model de Autores com seus atributos definidos
class Autores extends Model {
    static init(sequelize) {
        super.init({
            nome: {
                type: DataTypes.STRING(120),
                allowNull: false,
                validate: {
                    len(value) {
                    if (value.length < 3) {
                        throw new Error('O nome deve ter pelo menos 3 caracteres.');
                    }
                    },
                    tamanhoPorTipo(value) {
                    if (this.tipo_autor === 'pessoa' && value.length > 80) {
                        throw new Error('Nome de pessoa não pode ter mais de 80 caracteres.');
                    }
                    if (this.tipo_autor === 'instituicao' && value.length > 120) {
                        throw new Error('Nome de instituição não pode ter mais de 120 caracteres.');
                    }
                    },
                },
            },
            data_nascimento: {
                type: DataTypes.DATEONLY,
                allowNull: true,
                validate: {
                    isBeforeToday(value) {
                        if (value && new Date(value) > new Date()) {
                            throw new Error('A data de nascimento não pode ser futura.');
                        }
                    },
                },
            },
            cidade: {
                type: DataTypes.STRING(80),
                allowNull: true,
            },
            tipo_autor: {
                type: DataTypes.STRING(11),
                allowNull: false,
            }
          }, {
            sequelize,
            tableName: 'autores',
            modelName: 'Autores'
        });
    }
}

module.exports = Autores;