
const AuthController = require('./controllers/authController')
const MaterialController = require('./controllers/materialController.js')
const AutorController = require('./controllers/autorController')
const express = require('express');

const loginRequired = require('./middlewares/loginRequired.js')
const routes = express.Router();

//Rotas de usuário/autenticação
routes.post('/register', AuthController.register);
routes.post('/login', AuthController.login);

//Rotas de material
routes.post('/register_material', loginRequired, MaterialController.register);
routes.patch('/update_status/:material_id/:tipo', loginRequired, MaterialController.update_status);
routes.delete('/delete/:material_id/:tipo', loginRequired, MaterialController.delete);
routes.get('/:tipo', loginRequired, MaterialController.search);

//Rotas de autor
routes.post('/register_autor', loginRequired, AutorController.register);
routes.get('/show_autor/:autor_id', loginRequired, AutorController.show);
routes.get('/list_autor', loginRequired, AutorController.list);

module.exports = routes;