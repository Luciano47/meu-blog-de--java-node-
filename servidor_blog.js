// Servidor de blog em Node puro (sem dependências).
// Uso normal:  node servidor_blog.js        (sobe na porta 3000)
// Autoteste:   node servidor_blog.js --teste (sobe em porta livre,
//              faz requisições reais, encerra e imprime TESTE OK)

const http = require("node:http");

const posts = [
  {
    id: 1,
    titulo: "Começando com Node",
    texto: "Primeiro servidor HTTP com Node puro, sem instalar nada.",
    tags: ["node", "javascript"],
  },
  {
    id: 2,
    titulo: "Segurança de dados",
    texto: "Estudando detecção de ataques em logs com Python e ciência de dados.",
    tags: ["seguranca", "python"],
  },
  {
    id: 3,
    titulo: "Do Java ao JavaScript",
    texto: "Comparando o que aprendi nos cursos de Java com o JavaScript do dia a dia.",
    tags: ["java", "javascript"],
  },
];

function paginaInicial() {
  const itens = posts
    .map((p) => `<li><a href="/posts/${p.id}">${p.titulo}</a> — ${p.texto}</li>`)
    .join("\n");
  return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="UTF-8">
<title>Meu Blog — Luciano</title></head>
<body><h1>Meu Blog</h1><ul>\n${itens}\n</ul>
<p>API JSON: <a href="/api/posts">/api/posts</a></p></body></html>`;
}

const servidor = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(paginaInicial());
  } else if (url.pathname === "/api/posts") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(posts));
  } else if (url.pathname.startsWith("/posts/")) {
    const id = Number(url.pathname.split("/")[2]);
    const post = posts.find((p) => p.id === id);
    if (!post) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Post não encontrado");
      return;
    }
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8">` +
      `<title>${post.titulo}</title></head><body><h1>${post.titulo}</h1>` +
      `<p>${post.texto}</p><p><a href="/">Voltar</a></p></body></html>`);
  } else {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Página não encontrada");
  }
});

async function autoteste() {
  const assert = require("node:assert/strict");
  await new Promise((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const porta = servidor.address().port;
  try {
    const home = await fetch(`http://127.0.0.1:${porta}/`);
    assert.equal(home.status, 200);
    const html = await home.text();
    assert.ok(html.includes("Meu Blog"));
    assert.ok(html.includes("Começando com Node"));

    const api = await fetch(`http://127.0.0.1:${porta}/api/posts`);
    assert.equal(api.status, 200);
    const dados = await api.json();
    assert.equal(dados.length, 3);
    assert.equal(dados[0].titulo, "Começando com Node");

    const post = await fetch(`http://127.0.0.1:${porta}/posts/2`);
    assert.equal(post.status, 200);
    assert.ok((await post.text()).includes("Segurança de dados"));

    const naoExiste = await fetch(`http://127.0.0.1:${porta}/posts/999`);
    assert.equal(naoExiste.status, 404);
    console.log(`Servidor testado na porta ${porta}: /, /api/posts, /posts/2, 404`);
    console.log("TESTE OK");
  } finally {
    servidor.close();
  }
}

if (process.argv.includes("--teste")) {
  autoteste().catch((erro) => {
    console.error("TESTE FALHOU:", erro.message);
    servidor.close();
    process.exit(1);
  });
} else {
  const porta = process.env.PORT || 3000;
  servidor.listen(porta, () => {
    console.log(`Blog no ar em http://localhost:${porta}/ (Ctrl+C para parar)`);
  });
}
