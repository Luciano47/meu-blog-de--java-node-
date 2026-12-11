# meu-blog-de--java-node-

Servidor de blog em **Node puro** (só o módulo `http`, sem instalar nada): página inicial em HTML com a lista de posts, página de cada post e API JSON em `/api/posts`.

## Como rodar

```bash
node servidor_blog.js          # sobe em http://localhost:3000/
node servidor_blog.js --teste  # autoteste: sobe em porta livre, faz requisições reais e encerra
```

Rotas: `/` (lista), `/posts/<id>` (um post), `/api/posts` (JSON). Rota inexistente responde 404.
