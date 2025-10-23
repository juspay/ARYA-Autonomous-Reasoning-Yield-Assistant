# Auto Question Detection System with MCP Integration

## Overview

This system automatically detects questions and triggers three research tools whenever you ask a question:
- **Sequential Thinking** (for structured analysis)
- **Web Research** (for current information) 
- **Deep Research** (for comprehensive investigation)

The system also maintains real-time session analytics tracking your questions and tool usage.

## Features

✅ **Automatic Question Detection** - Uses advanced regex patterns to identify questions and research requests  
✅ **Multi-Tool Integration** - Automatically calls all three research tools simultaneously  
✅ **Real-Time Analytics** - Tracks session duration, questions asked, and tool usage  
✅ **Smart Filtering** - Only triggers for actual questions, not statements  
✅ **Comprehensive Results** - Displays results from all tools in an organized format  

## Quick Start

### Prerequisites
- Node.js 18+ 
- pnpm (recommended) or npm

### Installation
```bash
# Install dependencies
pnpm install

# Compile TypeScript
pnpm run build
```

### Usage

#### Ask a Question
```bash
pnpm run ask "What is artificial intelligence?"
pnpm run ask "How does machine learning work?"
pnpm run ask "Compare React and Vue.js"
```

#### View Session Statistics
```bash
pnpm run stats
```

#### Start New Session
```bash
pnpm run new-session
```

#### Test Multiple Questions
```bash
pnpm run test-questions
```

## How It Works

### Question Detection Patterns

The system uses multiple pattern categories to detect when to trigger tools:

**Question Patterns:**
- Ends with `?`
- Starts with question words: `what`, `how`, `why`, `when`, `where`, `who`, `which`, `can`, `could`, `should`, `would`, `will`, `is`, `are`, `do`, `does`, `did`
- Starts with analysis words: `explain`, `describe`, `analyze`, `compare`, `evaluate`, `discuss`

**Complex Thinking Patterns:**
- Contains analysis keywords: `analyze`, `think through`, `complex`, `strategy`, `approach`
- Contains comparison words: `compare`, `contrast`, `evaluate`, `pros and cons`
- Long queries (>20 words)

**Web Search Patterns:**
- Contains search terms: `search`, `google`, `find`, `look up`, `current events`, `latest news`
- Contains time-sensitive terms: `now`, `today`, `current`, `real-time`

**Research Patterns:**
- Contains research terms: `research`, `investigate`, `learn about`, `study`
- Contains information requests: `what is`, `tell me about`, `details about`

### Automatic Tool Calling

When a question is detected, the system automatically:

1. **Records the question** in session analytics
2. **Calls all three tools** simultaneously:
   - Sequential Thinking for structured analysis
   - Web Research for current information  
   - Deep Research for comprehensive investigation
3. **Updates tool usage statistics**
4. **Displays organized results** from all tools
5. **Shows updated session analytics**

### Session Analytics

The system tracks:
- **Session Duration** - How long the current session has been running
- **Questions Asked** - Total number of questions in the session
- **Tool Calls** - Total number of tool calls made
- **Tool Usage Breakdown** - Individual usage count per tool
- **Session Summary** - Overall statistics and timestamps

## Example Output

```
🤖 Processing input...

✅ Auto-detected question/research need!

📊 Analysis:
  • Is Question: true
  • Needs Thinking: false
  • Needs Web Search: false
  • Needs Research: true

🔧 Tools Called: sequential-thinking, web-research, deep-research

📋 Results Summary:

🧠 Sequential Thinking:
  Status: completed
  1. Analyzing the question: "What is artificial intelligence?"
  2. Breaking down the components and context
  3. Formulating a structured approach to answering

🌐 Web Research:
  Status: completed
  Search Results: 1 found

🔍 Deep Research:
  Status: completed
  Research Depth: 3
  Research Breadth: 3
  Sub-queries: 3

📊 Session Analytics:
  ⏱️  Session Duration: 13m 9s
  💭 Questions Asked: 2
  🔧 Total Tool Calls: 6

🛠️ Tool Usage Breakdown:
  • sequential-thinking: 2 calls
  • web-research: 2 calls
  • deep-research: 2 calls

📈 Session Summary:
  • Total Sessions: 5
  • Last Updated: 10/12/2025, 7:59:23 PM
```

## Configuration

### MCP Servers

The system is configured to use these MCP servers:

- **sequential-thinking**: `@modelcontextprotocol/server-sequential-thinking`
- **webresearch**: Custom web research server
- **deep-research**: Custom deep research server

Configuration is in `.mcp-config.json`.

### Available Scripts

| Script | Description |
|--------|-------------|
| `pnpm run build` | Compile TypeScript to JavaScript |
| `pnpm run ask "question"` | Ask a question and get auto-response |
| `pnpm run stats` | View current session statistics |
| `pnpm run new-session` | Start a new session |
| `pnpm run test-questions` | Run multiple test questions |

## Architecture

```
src/
├── main.ts                      # Main CLI interface
├── auto-question-orchestrator.ts # Question detection & tool orchestration
├── stats-tracker.ts             # Session analytics tracking
└── [custom MCP servers]         # Individual tool implementations
```

### Key Components

- **AutoQuestionSystem**: Main interface for processing questions
- **AutoQuestionOrchestrator**: Handles question detection and tool calling
- **StatsTracker**: Manages session analytics and persistence

## Files Generated

- `usage-stats.json` - Persistent session analytics data
- `dist/` - Compiled JavaScript output

## Integration with Real MCP Tools

The current implementation uses mock/simulated tool responses. To integrate with real MCP tools, modify the methods in `AutoQuestionOrchestrator`:

- `callSequentialThinking()` 
- `callWebResearch()`
- `callDeepResearch()`

Replace the mock implementations with actual MCP tool calls using the `use_mcp_tool` functionality.

## Troubleshooting

### Common Issues

1. **TypeScript compilation errors**: Run `pnpm run build` to see detailed errors
2. **Missing dependencies**: Run `pnpm install` to ensure all packages are installed
3. **MCP server connection issues**: Check `.mcp-config.json` configuration

### Debug Mode

For detailed logging, check the console output when running commands. The system provides comprehensive status information for each step.

## Future Enhancements

- Real MCP tool integration
- Custom question pattern configuration
- Export session analytics to different formats
- Web dashboard for analytics visualization
- Integration with external APIs for enhanced research capabilities
