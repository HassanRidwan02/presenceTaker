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

export async function handleAttendance(req, res) {
    const file = path.join(__dirname, '../data/attendance.json');
    let attendance = await readJSON(file);

    // GET: Fetch all attendance records
    if (req.method === "GET") {
        res.writeHead(200, { "Content-Type": "application/json" });
        return res.end(JSON.stringify(attendance));
    }

    // POST: Mark attendance
    if (req.method === "POST") {
        let body = "";
        req.on("data", chunk => body += chunk);
        req.on("end", async () => {
            const { studentId, date, status } = JSON.parse(body);

            // Check if record exists for this student on this day
            const index = attendance.findIndex(
                r => r.studentId === studentId && r.date === date
            );

            const record = {
                id: index !== -1 ? attendance[index].id : Date.now(),
                studentId,
                date,
                status // "Present" or "Absent"
            };

            if (index !== -1) {
                // Update existing
                attendance[index] = record;
            } else {
                // Add new
                attendance.push(record);
            }

            await writeJSON(file, attendance);
            res.writeHead(201, { "Content-Type": "application/json" });
            res.end(JSON.stringify(record));
        });
        return;
    }

    res.writeHead(404);
    res.end("Attendance API error");
}
