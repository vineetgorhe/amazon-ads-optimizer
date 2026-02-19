import type { Express } from "express";
import { createServer, type Server } from "http";
import { spawn, type ChildProcess } from "child_process";

const PYTHON_SERVICE_URL = "http://localhost:5001";
let pythonProcess: ChildProcess | null = null;

function startPythonService() {
  if (pythonProcess) return;

  console.log("[strands] Starting Python Strands agent service on port 5001...");
  pythonProcess = spawn("python3", ["-m", "uvicorn", "python_service.app:app", "--host", "0.0.0.0", "--port", "5001"], {
    cwd: process.cwd(),
    stdio: "inherit",
  });

  pythonProcess.on("exit", (code) => {
    console.log(`[strands] Python service exited with code ${code}`);
    pythonProcess = null;
  });

  process.on("exit", () => {
    if (pythonProcess) {
      pythonProcess.kill();
    }
  });
}

async function waitForPythonService(maxRetries = 15, delayMs = 1000): Promise<boolean> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(`${PYTHON_SERVICE_URL}/health`);
      if (response.ok) {
        console.log("[strands] Python Strands agent service is ready");
        return true;
      }
    } catch {}
    await new Promise(r => setTimeout(r, delayMs));
  }
  console.warn("[strands] Python service did not start in time, will retry on requests");
  return false;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  startPythonService();
  await waitForPythonService();

  app.get("/api/categories", async (_req, res) => {
    try {
      const response = await fetch(`${PYTHON_SERVICE_URL}/api/categories`);
      const data = await response.json();
      res.json(data);
    } catch {
      res.json({ categories: ["Electronics", "Health & Fitness", "Home & Kitchen", "Beauty & Personal Care", "Pets", "Office & School"] });
    }
  });

  app.post("/api/pipeline/step/:stepNum", async (req, res) => {
    const stepNum = parseInt(req.params.stepNum);
    const { previousData, category } = req.body;

    try {
      const response = await fetch(`${PYTHON_SERVICE_URL}/api/pipeline/step/${stepNum}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ previousData: previousData || {}, category: category || "Electronics" }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        res.status(response.status).json(errData);
        return;
      }

      const data = await response.json();
      res.json(data);
    } catch (error) {
      res.status(502).json({ error: "Python agent service unavailable. Make sure the Strands service is running on port 5001." });
    }
  });

  return httpServer;
}
