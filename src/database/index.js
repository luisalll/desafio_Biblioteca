const Sequelize = require('sequelize');
const dbConfig = require('../config/database');

//Models
const User = require('../models/User.js');
const Autores = require('../models/Autores.js');
const Livros = require('../models/Livros.js');
const Artigos = require('../models/Artigos.js');
const Videos = require('../models/Videos.js');

const models = [User, Autores, Livros, Artigos, Videos];

const connection = new Sequelize(dbConfig);

//Conexão com os models
models.forEach((model) => model.init(connection));
models.forEach(
  (model) => model.associate && model.associate(connection.models)
);

module.exports = connection;