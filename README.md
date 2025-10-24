## Desafio Backend Rails - Sistema Biblioteca Digital

Esta é uma PI RESTful desenvolvida em Node.js e Sequelize para simular e gerenciar uma biblioteca digital. Nela é possível criar um usuário, cadastrar autores e materiais, mudar o status desses materiais entre demais funções.

## Instruções de Instalação e Configuração

### Pré-requisitos
Node.js ou Yarn para configurações no terminal.<br>
<br>
### 1. Instalação de Dependências
npm init -y<br>
npm install pg pg-hstore sequelize dotenv axios<br>
npm install nodemon --save-dev<br>

### 2. Configuração do Ambiente
Crie um arquivo .env na raiz do projeto com suas credenciais de banco de dados e chave secreta para autenticação (JWT).<br>

## Migrações
<br>
Para criar a estrutura de tabelas no banco de dados corretamente, execute:<br>
npx sequelize db:migrate<br>
<br>
Essa instrução irá gerar no seu banco de dados as tabelas descritas nas migrações(.database/migrations)<br>

## Rotas da API
As rotas que contam com 'loginRequired' são rotas que necessitam o login do usuário (token retornado do login na autorização: bearer token)<br>

### 1. Rotas de Usuário/Autenticação<br>
1.1 Registro de usuários e tokenização da senha:<br>
routes.post('/register', AuthController.register);<br>
1.2. Login do usuário já cadastrado:<br>
routes.post('/login', AuthController.login);<br>
<br>
### 2. Rotas de Material (Livro, Artigo, Vídeo)<br>
O parâmetro :tipo deve ser substituído por livro, artigo ou video.<br>
O parâmetro :material_id deve ser substituido pelo id do material desejado<br>

2.1 Registro de materiais:<br>
routes.post('/register_material', loginRequired, MaterialController.register);<br>
2.2 Mudança do atributo 'status' do material (apenas pelo usuário que o registrou):<br>
routes.patch('/update_status/:material_id/:tipo', loginRequired, MaterialController.update_status);<br>
2.3 Deletando o material registrado (apenas pelo usuário que o registrou):<br>
routes.delete('/delete/:material_id/:tipo', loginRequired, MaterialController.delete);<br>
2.4 Pesquisando material (busca paginada):<br>
routes.get('/:tipo', loginRequired, MaterialController.search);<br>
<br>
Exemplo de Pesquisa: http://localhost:3333/video/?pesquisa=video<br>

### 3. Rotas de Autor<br>
3.1 Registro de autores:<br>
routes.post('/register_autor', loginRequired, AutorController.register);<br>
3.2 Pesquisa de autor por Id:<br>
routes.get('/show_autor/:autor_id', loginRequired, AutorController.show);<br>
3.3 Listagem de todos autores por paginação:<br>
routes.get('/list_autor', loginRequired, AutorController.list);<br>
