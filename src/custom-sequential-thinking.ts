// This file will act as a custom wrapper for the sequential-thinking server.
// We will import the server logic from the cloned repository and start it here.

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
// @ts-ignore
import { SEQUENTIAL_THINKING_TOOL, SequentialThinkingServer } from '../../../mcp-servers/servers/src/sequentialthinking/index.js';

const server = new Server(
  {
    name: "custom-sequential-thinking-server",
    version: "0.1.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

const thinkingServer = new SequentialThinkingServer();

// Question detection patterns
const QUESTION_PATTERNS = [
  /\?$/,
  /^(what|how|why|when|where|who|which|can|could|should|would|will|is|are|do|does|did)/i,
  /^(explain|describe|analyze|compare|evaluate|discuss)/i,
  /^(help|assistance|support)/i,
];

const COMPLEX_THINKING_PATTERNS = [
  /\b(analyze|analysis|think through|work through|reason|reasoning|logic|logical|step by step|breakdown|complex|complicated|difficult|challenging|problem|solution|strategy|approach|plan|planning|design|architect|structure)\b/i,
  /\b(compare|contrast|evaluate|assess|judge|weigh|consider|pros and cons|advantages|disadvantages|benefits|drawbacks)\b/i,
  /\b(multiple|several|various|different|alternative|options|choices|possibilities)\b/i,
];

function detectQuestion(text: string): boolean {
  return QUESTION_PATTERNS.some(pattern => pattern.test(text.trim()));
}

function needsSequentialThinking(text: string): boolean {
  return COMPLEX_THINKING_PATTERNS.some(pattern => pattern.test(text)) || 
         text.split(' ').length > 20 || // Long queries likely need structured thinking
         text.includes('because') || text.includes('therefore') || text.includes('however');
}

async function autoProcessQuestion(questionText: string) {
  if (!detectQuestion(questionText) && !needsSequentialThinking(questionText)) {
    return null;
  }

  // Automatically call sequential thinking for the question
  const result = await thinkingServer.processThought({
    thought: `I need to analyze this question/request: "${questionText}". Let me think through this systematically.`,
    nextThoughtNeeded: true,
    thoughtNumber: 1,
    totalThoughts: 3
  });

  return result;
}

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    SEQUENTIAL_THINKING_TOOL,
    {
      name: "auto-question-analyzer",
      description: "Automatically analyzes questions and applies sequential thinking when appropriate",
      inputSchema: {
        type: "object",
        properties: {
          text: {
            type: "string",
            description: "The question or text to analyze"
          }
        },
        required: ["text"]
      }
    }
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name === "sequentialthinking") {
    return thinkingServer.processThought(request.params.arguments);
  }

  if (request.params.name === "auto-question-analyzer") {
    const { text } = request.params.arguments as { text: string };
    
    const autoResult = await autoProcessQuestion(text);
    
    if (autoResult) {
      return {
        content: [{
          type: "text",
          text: `Auto-detected question/complex topic. Sequential thinking initiated:\n\n${JSON.stringify(autoResult, null, 2)}`
        }]
      };
    } else {
      return {
        content: [{
          type: "text",
          text: "No automatic tool calling needed for this input."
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
  console.error("Custom Sequential Thinking MCP Server running on stdio");
}

runServer().catch((error) => {
  console.error("Fatal error running server:", error);
  process.exit(1);
});
