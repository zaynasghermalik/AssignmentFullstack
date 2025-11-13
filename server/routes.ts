import type { Express } from "express";
import { createServer, type Server } from "http";
import { spawn } from "child_process";
import path from "path";

// Start Flask server
const FLASK_PORT = 5001;
let flaskProcess: any = null;

function startFlaskServer() {
  const pythonPath = 'python3';
  const apiPath = path.join(process.cwd(), 'api', 'app.py');
  
  flaskProcess = spawn(pythonPath, [apiPath], {
    env: { ...process.env, FLASK_PORT: FLASK_PORT.toString() },
    stdio: 'inherit',
    shell: true,
  });

  flaskProcess.on('error', (error: Error) => {
    console.error('Failed to start Flask server:', error);
  });

  flaskProcess.on('exit', (code: number | null) => {
    if (code !== null && code !== 0) {
      console.error(`Flask server exited with code ${code}`);
    }
  });

  console.log(`Flask API server starting on port ${FLASK_PORT}`);
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Start Flask server
  startFlaskServer();

  // Proxy API requests to Flask
  app.use('/api', async (req, res) => {
    try {
      const url = `http://localhost:${FLASK_PORT}${req.path}`;
      const fetch = (await import('node-fetch')).default;
      
      const options: any = {
        method: req.method,
        headers: {
          'Content-Type': 'application/json',
        },
      };

      if (req.method !== 'GET' && req.method !== 'HEAD') {
        options.body = JSON.stringify(req.body);
      }

      const response = await fetch(url, options);
      
      // Handle PDF download
      if (req.path === '/export/pdf' && response.ok) {
        const buffer = await response.arrayBuffer();
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', response.headers.get('Content-Disposition') || 'attachment; filename=resume.pdf');
        res.send(Buffer.from(buffer));
        return;
      }

      const data = await response.json();
      res.status(response.status).json(data);
    } catch (error) {
      console.error('Proxy error:', error);
      res.status(500).json({ error: 'Failed to communicate with API server' });
    }
  });

  const httpServer = createServer(app);

  // Cleanup on exit
  process.on('exit', () => {
    if (flaskProcess) {
      flaskProcess.kill();
    }
  });

  process.on('SIGINT', () => {
    if (flaskProcess) {
      flaskProcess.kill();
    }
    process.exit(0);
  });

  return httpServer;
}
