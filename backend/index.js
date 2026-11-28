
import http from "node:http";
import { URL } from "node:url";

import {
  getLeads,
  addLead,
  updateLead,
  deleteLead,
} from "./leads.js";

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from
  "@modelcontextprotocol/sdk/server/streamableHttp.js";

import { createMcpServer } from "./mcp.js";

const PORT = 3000;

// Read JSON request body
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";

    req.on("data", chunk => {
      body += chunk;
    });

    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });

    req.on("error", reject);
  });
}

// Create HTTP server
const server = http.createServer(async (req, res) => {
  // CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PATCH, DELETE, OPTIONS"
  );
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID"
  );
  res.setHeader(
    "Access-Control-Expose-Headers",
    "Mcp-Session-Id, Mcp-Protocol-Version"
  );

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  const url = new URL(req.url, `http://${req.headers.host}`);

  // MCP endpoint - stateless mode
  if (url.pathname === "/mcp") {
    if (req.method !== "POST") {
      res.writeHead(405, {
        "Content-Type": "application/json",
        "Allow": "POST",
      });

      return res.end(JSON.stringify({
        error: "Method not allowed",
      }));
    }

    let mcpServer;
    let transport;

    try {
      const body = await readBody(req);

      // Create a fresh server and transport for every request
      mcpServer = createMcpServer();

      transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
        enableJsonResponse: true,
      });

      await mcpServer.connect(transport);

      await transport.handleRequest(req, res, body);

    } catch (error) {
      console.error("MCP error:", error);

      if (!res.headersSent) {
        res.writeHead(400, {
          "Content-Type": "application/json",
        });

        res.end(JSON.stringify({
          error: "MCP request failed",
          details: error.message,
        }));
      }
    } finally {
      if (transport) {
        await transport.close().catch(() => {});
      }

      if (mcpServer) {
        await mcpServer.close().catch(() => {});
      }
    }

    return;
  }

  // Health check
  if (req.method === "GET" && url.pathname === "/health") {
    res.writeHead(200, {
      "Content-Type": "application/json",
    });

    return res.end(JSON.stringify({
      status: "running",
    }));
  }

  // Get all leads
  if (req.method === "GET" && url.pathname === "/api/leads") {
    res.writeHead(200, {
      "Content-Type": "application/json",
    });

    return res.end(JSON.stringify(getLeads()));
  }

  // Create lead
  if (req.method === "POST" && url.pathname === "/api/leads") {
    try {
      const data = await readBody(req);
      const lead = addLead(data);

      res.writeHead(201, {
        "Content-Type": "application/json",
      });

      return res.end(JSON.stringify(lead));
    } catch {
      res.writeHead(400, {
        "Content-Type": "application/json",
      });

      return res.end(JSON.stringify({
        error: "Invalid request",
      }));
    }
  }

  const match = url.pathname.match(/^\/api\/leads\/([^/]+)$/);

  // Update lead
  if (match && req.method === "PATCH") {
    try {
      const data = await readBody(req);
      const lead = updateLead(match[1], data);

      res.writeHead(lead ? 200 : 404, {
        "Content-Type": "application/json",
      });

      return res.end(JSON.stringify(
        lead || { error: "Lead not found" }
      ));
    } catch {
      res.writeHead(400, {
        "Content-Type": "application/json",
      });

      return res.end(JSON.stringify({
        error: "Invalid request",
      }));
    }
  }

  // Delete lead
  if (match && req.method === "DELETE") {
    const deleted = deleteLead(match[1]);

    res.writeHead(deleted ? 200 : 404, {
      "Content-Type": "application/json",
    });

    return res.end(JSON.stringify({
      success: deleted,
    }));
  }

  // Unknown route
  res.writeHead(404, {
    "Content-Type": "application/json",
  });

  res.end(JSON.stringify({
    error: "Route not found",
  }));
});

// Start server
server.listen(PORT, () => {
  console.log(`LeadFlow running at http://localhost:${PORT}`);
  console.log(`MCP endpoint: http://localhost:${PORT}/mcp`);
});
