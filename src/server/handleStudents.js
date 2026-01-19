import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function readJSON(file) {
    try {
        const data = await fs.readFile(file, "utf-8");
        return JSON.parse(data);
    } catch (error) {
        if (error.code === 'ENOENT') {
            const dataDir = path.dirname(file);
            await fs.mkdir(dataDir, { recursive: true });
            await fs.writeFile(file, '[]', 'utf-8');
            return [];
        }
        throw error;
    }
}

async function writeJSON(file, data) {
    await fs.writeFile(file, JSON.stringify(data, null, 2));
}

export async function handleStudents(req, res) {
    const file = path.join(__dirname, '../data/students.json');
    let students = await readJSON(file);

    // READ
    if (req.method === "GET" && req.url === "/api/students") {
        res.writeHead(200, { "Content-Type": "application/json" });
        return res.end(JSON.stringify(students));
    }

    // CREATE
    if (req.method === "POST" && req.url === "/api/students") {
        let body = "";
        req.on("data", chunk => body += chunk);
        req.on("end", async () => {
            const { name, matricNumber } = JSON.parse(body);

            const student = { id: Date.now(), name, matricNumber };
            students.push(student);

            await writeJSON(file, students);
            res.writeHead(201, { "Content-Type": "application/json" });
            res.end(JSON.stringify(student));
        });
        return;
    }

    // UPDATE & DELETE
    const match = req.url.match(/^\/api\/students\/(\d+)$/);
    if (match) {
        const id = Number(match[1]);

        // UPDATE
        if (req.method === "PUT") {
            let body = "";
            req.on("data", chunk => body += chunk);
            req.on("end", async () => {
                const { name, matricNumber } = JSON.parse(body);
                const student = students.find(s => s.id === id);

                if (!student) {
                    res.writeHead(404);
                    return res.end("Student not found");
                }

                student.name = name;
                student.matricNumber = matricNumber;
                await writeJSON(file, students);
                res.writeHead(200);
                res.end("Updated");
            });
            return;
        }

        // DELETE
        if (req.method === "DELETE") {
            students = students.filter(s => s.id !== id);
            await writeJSON(file, students);
            res.writeHead(204);
            res.end();
            return;
        }
    }

    res.writeHead(404);
    res.end("Student API error");
}
