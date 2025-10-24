const { Model, DataTypes } = require('sequelize');
const bcryptjs = require('bcryptjs');

//Model de Usuários com seus atributos definidos
class User extends Model {
    static init(sequelize) {
        super.init({
            email: {
                type: DataTypes.STRING(100),
                allowNull: false,
                unique: true,
                validate: {
                    isEmail: {
                    msg: 'O email precisa estar em um formato válido (ex: exemplo@dominio.com)',
                    },
                },
            },
            senha: {
                type: DataTypes.STRING(100),
                 allowNull: false,
                 validate: {
                     len: {
                         args: [6, 100], // mínimo 6, máximo 100
                         msg: 'A senha deve ter entre 6 e 100 caracteres',
                         },
                    notContainsSpaces(value) {
                        if (/\s/.test(value)) {
                            throw new Error('A senha não pode conter espaços');
                        }
                     },
                }
            },
            senha_enviada: DataTypes.VIRTUAL,
          }, {
            sequelize,
            tableName: 'users',
            createdAt: 'created_at',
            updatedAt: 'updated_at'
        })

        this.addHook('beforeSave', async user => {
            console.log(user, 'user')
            if (user.senha) {
                user.senha = await bcryptjs.hash(user.senha, 8);
            }
        });
    }

    //Validação da senha
    passwordIsValid(senha) {
        return bcryptjs.compare(senha, this.senha);
    }

    //Associações com as demais tabelas (livros, artigos e videos)
    static associate(models) {
        this.hasMany(models.Livros, { foreignKey: 'usuario_criador', as: 'usuario_livro' });
        this.hasMany(models.Artigos, { foreignKey: 'usuario_criador', as: 'usuario_artigo' });
        this.hasMany(models.Videos, { foreignKey: 'usuario_criador', as: 'usuario_video' });
    }
}

module.exports = User;