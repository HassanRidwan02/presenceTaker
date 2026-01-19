// import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url"


export async function serveStatic(req, res) {

    const __filename = fileURLToPath(import.meta.url)
    const __dirname = path.dirname(__filename)

    const filePath = path.join(__dirname, '../client',
        req.url === '/' ? 'index.html' : req.url
    )

    try {
        const data = await fs.readFile(filePath)
        res.statusCode = 200
        res.setHeader('Content-Type', getContentType(filePath))
        res.end(data)
    }
    catch (err) {
        res.writeHead(404)
        res.end("Not Found")

    }
}


function getContentType(file) {
    if (file.endsWith(".css")) return "text/css";
    if (file.endsWith(".js")) return "text/javascript";
    return "text/html";
}