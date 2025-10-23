// This file will act as a custom wrapper for the deep-research server.
// We will import the server logic from the cloned repository and start it here.

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  {
    name: "custom-deep-research-server", 
    version: "0.1.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Research trigger patterns
const RESEARCH_PATTERNS = [
  /\b(research|investigate|find out|look up|search for|gather information|learn about|study|explore)\b/i,
  /\b(current|latest|recent|new|updated|modern|contemporary)\b/i,
  /\b(what is|tell me about|information about|details about|facts about)\b/i,
  /\b(compare|comparison|versus|vs|difference between|similarities)\b/i,
];

const EXTERNAL_INFO_PATTERNS = [
  /\b(news|events|statistics|data|reports|studies|trends|market|industry|technology|science)\b/i,
  /\b(who is|biography|profile|background|history of)\b/i,
  /\b(price|cost|rate|value|worth|market value)\b/i,
];

function needsResearch(text: string): boolean {
  return RESEARCH_PATTERNS.some(pattern => pattern.test(text)) ||
         EXTERNAL_INFO_PATTERNS.some(pattern => pattern.test(text));
}

async function autoResearch(queryText: string) {
  if (!needsResearch(queryText)) {
    return null;
  }

  // Mock research function - in real implementation this would call the actual deep research
  return {
    query: queryText,
    autoDetected: true,
    researchInitiated: true,
    message: "Deep research would be automatically triggered for this query"
  };
}

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "deep-research",
      description: "Perform deep research on a topic using AI-powered web search",
      inputSchema: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "The research query to investigate"
          },
          depth: {
            type: "number",
            minimum: 1,
            maximum: 5,
            description: "How deep to go in the research tree (1-5)"
          },
          breadth: {
            type: "number", 
            minimum: 1,
            maximum: 5,
            description: "How broad to make each research level (1-5)"
          }
        },
        required: ["query", "depth", "breadth"]
      }
    },
    {
      name: "auto-research-detector",
      description: "Automatically detects when research is needed and triggers deep research",
      inputSchema: {
        type: "object",
        properties: {
          text: {
            type: "string",
            description: "The text to analyze for research needs"
          }
        },
        required: ["text"]
      }
    }
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request: any) => {
  if (request.params.name === "deep-research") {
    // This would call the actual deep research implementation
    return {
      content: [{
        type: "text",
        text: `Deep research initiated for: ${request.params.arguments.query}`
      }]
    };
  }

  if (request.params.name === "auto-research-detector") {
    const { text } = request.params.arguments as { text: string };
    
    const autoResult = await autoResearch(text);
    
    if (autoResult) {
      return {
        content: [{
          type: "text",
          text: `Auto-detected research need. Deep research would be initiated:\n\n${JSON.stringify(autoResult, null, 2)}`
        }]
      };
    } else {
      return {
        content: [{
          type: "text",
          text: "No research needed for this input."
        }]
      };
    }
  }

  return {
    content: [{
      type: "text",
      text: `Unknown tool: ${request.params.name}`
    }],
    isError: true
  };
});

async function runServer() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Custom Deep Research MCP Server running on stdio");
}

runServer().catch((error) => {
  console.error("Fatal error running server:", error);
  process.exit(1);
});
