import { handleStudents } from './handleStudents.js';

export async function handleAPI(req, res) {
  if (req.url.startsWith("/api/students")) {
    return handleStudents(req, res);
  }

  res.writeHead(404);
  res.end("API Not Found");
}
