import http from 'node:http'
import { serveStatic } from './serveStatic.js'
import { handleAPI } from './handleAPI.js'

const PORT = process.env.PORT || 3000;

// const PORT = 8000

const server = http.createServer((req, res) => {
  if (req.url.startsWith('/api')) {
    handleAPI(req, res);
  } else {
    serveStatic(req, res);
  }
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});