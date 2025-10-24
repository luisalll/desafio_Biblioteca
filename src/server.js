//Rodando a aplicação
const express = require('express');
const routes = require('./routes.js');

require('dotenv').config();

require('./database')

const app = express();

app.use(express.json());
app.use(routes);

app.listen(3333);