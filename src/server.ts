import express from "express";
import { patientsRouter } from "./routes/patients.routes.js";
import { encountersRouter } from "./routes/encounters.routes.js";
import { NotFoundError } from "./errors/HttpError.js";
import { errorHandler } from "./middlewares/errorHandler.js";

const app = express();
const PORT = Number(process.env.PORT ?? 3000);

app.use(express.json());
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.use("/api/patients", patientsRouter);
app.use("/api/patients/:id/encounters", encountersRouter);

app.use("/api", (_request, _response) => {
  throw new NotFoundError("Rota não encontrada");
});
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Mini-Prontuario no ar em http://localhost:${PORT}`);
});
