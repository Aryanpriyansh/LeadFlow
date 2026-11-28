
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import {
  getLeads,
  addLead,
  updateLead,
  deleteLead,
} from "./leads.js";

export function createMcpServer() {
  const server = new McpServer({
    name: "LeadFlow",
    version: "1.0.0",
  });

  // 1. Add a new lead
  server.registerTool(
    "add_lead",
    {
      description: "Add a new sales lead to LeadFlow",
      inputSchema: {
        name: z.string(),
        company: z.string().optional(),
        email: z.string().optional(),
        service: z.string().optional(),
        budget: z.number().min(0).optional(),
      },
    },
    async (data) => {
      const lead = addLead(data);

      return {
        content: [{
          type: "text",
          text: `Lead created successfully: ${JSON.stringify(lead)}`,
        }],
      };
    }
  );

  // 2. Get all leads
  server.registerTool(
    "get_leads",
    {
      description: "View all sales leads in LeadFlow",
      inputSchema: {},
    },
    async () => {
      return {
        content: [{
          type: "text",
          text: JSON.stringify(getLeads(), null, 2),
        }],
      };
    }
  );

  // 3. Update a lead
  server.registerTool(
    "update_lead",
    {
      description: "Update information about an existing lead using its ID",
      inputSchema: {
        id: z.string(),
        name: z.string().optional(),
        company: z.string().optional(),
        email: z.string().optional(),
        service: z.string().optional(),
        budget: z.number().min(0).optional(),
      },
    },
    async ({ id, ...data }) => {
      const lead = updateLead(id, data);

      return {
        content: [{
          type: "text",
          text: lead ? JSON.stringify(lead) : "Lead not found",
        }],
        isError: !lead,
      };
    }
  );

  // 4. Delete a lead
  server.registerTool(
    "delete_lead",
    {
      description: "Delete a lead using its ID",
      inputSchema: {
        id: z.string(),
      },
    },
    async ({ id }) => {
      const deleted = deleteLead(id);

      return {
        content: [{
          type: "text",
          text: deleted ? "Lead deleted successfully" : "Lead not found",
        }],
        isError: !deleted,
      };
    }
  );

  // 5. Update lead status
  server.registerTool(
    "update_status",
    {
      description: "Change the sales pipeline status of a lead",
      inputSchema: {
        id: z.string(),
        status: z.enum([
          "New",
          "Contacted",
          "Qualified",
          "Proposal",
          "Won",
          "Lost",
        ]),
      },
    },
    async ({ id, status }) => {
      const lead = updateLead(id, { status });

      return {
        content: [{
          type: "text",
          text: lead
            ? `Lead status updated: ${JSON.stringify(lead)}`
            : "Lead not found",
        }],
        isError: !lead,
      };
    }
  );

  return server;
}
