## Desafio Backend Rails - Sistema Biblioteca Digital

AEsta é uma PI RESTful desenvolvida em Node.js e Sequelize para simular e gerenciar uma biblioteca digital. Nela é possível criar um usuário, cadastrar autores e materiais, mudar o status desses materiais entre demais funções.

## Instruções de Instalação e Configuração

### Pré-requisitos
Node.js ou Yarn para configurações no terminal.

### 1. Instalação de Dependências
npm init -y
npm install pg pg-hstore sequelize dotenv axios
npm install nodemon --save-dev

### 2. Configuração do Ambiente
Crie um arquivo .env na raiz do projeto com suas credenciais de banco de dados e chave secreta para autenticação (JWT).

## Migrações

Para criar a estrutura de tabelas no banco de dados corretamente, execute:
npx sequelize db:migrate

Essa instrução irá gerar no seu banco de dados as tabelas descritas nas migrações(.database/migrations)

## Rotas da API
As rotas que contam com 'loginRequired' são rotas que necessitam o login do usuário (token retornado do login na autorização: bearer token)

### 1. Rotas de Usuário/Autenticação
1.1 Registro de usuários e tokenização da senha:
routes.post('/register', AuthController.register);
1.2. Login do usuário já cadastrado:
routes.post('/login', AuthController.login);

### 2. Rotas de Material (Livro, Artigo, Vídeo)
O parâmetro :tipo deve ser substituído por livro, artigo ou video.
O parâmetro :material_id deve ser substituido pelo id do material desejado

2.1 Registro de materiais:
routes.post('/register_material', loginRequired, MaterialController.register);
2.2 Mudança do atributo 'status' do material (apenas pelo usuário que o registrou):
routes.patch('/update_status/:material_id/:tipo', loginRequired, MaterialController.update_status);
2.3 Deletando o material registrado (apenas pelo usuário que o registrou):
routes.delete('/delete/:material_id/:tipo', loginRequired, MaterialController.delete);
2.4 Pesquisando material (busca paginada):
routes.get('/:tipo', loginRequired, MaterialController.search);

Exemplo de Pesquisa: http://localhost:3333/video/?pesquisa=video

### 3. Rotas de Autor
3.1 Registro de autores:
routes.post('/register_autor', loginRequired, AutorController.register);
3.2 Pesquisa de autor por Id:
routes.get('/show_autor/:autor_id', loginRequired, AutorController.show);
3.3 Listagem de todos autores por paginação:
routes.get('/list_autor', loginRequired, AutorController.list);
