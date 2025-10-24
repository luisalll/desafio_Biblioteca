const jwt = require("jsonwebtoken");
const User = require('../models/User.js')

module.exports = {
    //Registro de usuários com email e senha tokenizada
    async register(req, res) {
        try {
            const {
                email,
                senha
            } = req.body;

            const hasUser = await User.findOne({
                where: {
                email,
                },
            });

            if (hasUser) {
                return res.status(403).json({
                errors: ["Email já cadastrado!"],
                });
            }

            const user = await User.create({
                email,
                senha,
            });

            return res.json(user);
        } catch (error) {
            throw error;
        }
    },

    //Login de usuários que retorna token
    async login(req, res) {
        try {
        
            const { email, senha } = req.body;
        
            if (!email || !senha) {
            return res.status(401).json({
                errors: ["Credenciais inválidas"],
            });
            }
        
            const user = await User.findOne({ where: { email } });
        
            if (!user) {
                return res.status(401).json({
                    errors: ["Credenciais inválidas"],
                });
            }
        
            const isPasswordValid = await user.passwordIsValid(senha);
        
            if (!isPasswordValid) {
            return res.status(401).json({
                errors: ["Credenciais inválidas"],
            });
            }
        
            const { id } = user;
        
            const token = jwt.sign({ id, email }, process.env.TOKEN_SECRET, {
            expiresIn: process.env.TOKEN_EXPIRATION,
            });
        
            return res.json({ id, token });
        } catch (error) {
        throw error;
        }
    },
}