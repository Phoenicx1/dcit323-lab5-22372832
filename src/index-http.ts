import { createHttpApp } from "./http-server.ts";

const port = Number(process.env.PORT) || 3001;
const server = createHttpApp();

server.listen(port, () => {
  console.log(`HTTP API running at http://localhost:${port}`);
});