import type { ErrorRequestHandler, RequestHandler } from "express";

export const logRequests: RequestHandler = (req, res, next) => {
  const start = Date.now();

  res.on("finish", () => {
    console.log(
      `${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`
    );
  });

  next();
};

export const methodNotAllowed: RequestHandler = (req, res) => {
  res.status(405).json({ error: "Method not allowed" });
};

export const notFound: RequestHandler = (req, res) => {
  res.status(404).json({ error: "Route not found" });
};

export const handleErrors: ErrorRequestHandler = (err, req, res, next) => {
  if (err?.type === "entity.parse.failed") {
    res.status(400).json({ error: "Body must be valid JSON" });
    return;
  }

  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
};