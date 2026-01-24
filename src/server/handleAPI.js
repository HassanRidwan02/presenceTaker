import { handleStudents } from './handleStudents.js';
import { handleAttendance } from './handleAttendance.js';

export async function handleAPI(req, res) {
  if (req.url.startsWith("/api/students")) {
    return handleStudents(req, res);
  }

  if (req.url.startsWith("/api/attendance")) {
    return handleAttendance(req, res);
  }

  res.writeHead(404);
  res.end("API Not Found");
}
