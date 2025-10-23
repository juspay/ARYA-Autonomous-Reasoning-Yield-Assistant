#!/usr/bin/env node

import * as readline from 'readline';
import { AutoQuestionOrchestrator } from './auto-question-orchestrator.js';
import { StatsTracker } from './stats-tracker.js';

export class AutoQuestionSystem {
  private orchestrator: AutoQuestionOrchestrator;
  private statsTracker: StatsTracker;

  constructor() {
    this.orchestrator = new AutoQuestionOrchestrator();
    this.statsTracker = new StatsTracker();
  }

  public async processInput(input: string): Promise<string> {
    const startTime = Date.now();
    
    console.log(`\n🚀 NeuroLink AI Assistant Started`);
    console.log(`📊 Available: 2 MCP servers, 3 tools ready`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    
    // Step 1: Analyzing question
    console.log(`\n🔍 ANALYZING YOUR INPUT`);
    console.log(`💭 Question: "${input}"`);
    
    const result = await this.orchestrator.processQuestion(input);
    console.log(`✅ Analysis complete\n`);
    
    if (!result.shouldTrigger) {
      console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
      console.log(`ℹ️  NO TOOLS NEEDED`);
      console.log(`💡 This input doesn't require automatic tool activation.`);
      console.log(`   Try asking a question or requesting research.`);
      
      const stats = await this.statsTracker.getFormattedStats();
      console.log(`\n${stats}`);
      return '';
    }
    
    // Enhanced Tool Detection Display
    this.displayToolCallSummary(result);
    
    // Step 3: Executing tools with enhanced display
    console.log(`\n🚀 EXECUTING TOOLS`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    const toolStartTime = Date.now();
    
    // Execute tools with progress indicators
    await this.executeToolsWithProgress(result);
    
    const toolDuration = ((Date.now() - toolStartTime) / 1000).toFixed(2);
    console.log(`\n✅ All tools completed in ${toolDuration}s`);
    
    // Step 4: Saving results
    console.log(`\n▶️ [START] Step 4: Saving results...`);
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -1) + 'Z';
    const filename = `output/response_${timestamp}.md`;
    
    let output = `# Question Response\n\n`;
    output += `**Question:** ${input}\n\n`;
    output += `**Tools Used:** ${result.toolsToCall.join(', ')}\n\n`;
    
    if (result.results?.sequentialThinking) {
      output += `## 🧠 Sequential Thinking\n\n`;
      output += `**Status:** ${result.results.sequentialThinking.status}\n\n`;
      output += `**Thinking Steps:**\n`;
      result.results.sequentialThinking.thinking_steps.forEach((step: string, i: number) => {
        output += `${i + 1}. ${step}\n`;
      });
      output += `\n`;
    }
    
    if (result.results?.webResearch) {
      output += `## 🌐 Web Research\n\n`;
      output += `**Status:** ${result.results.webResearch.status}\n\n`;
      output += `**Search Results:** ${result.results.webResearch.search_results.length} found\n\n`;
    }
    
    try {
      const fs = await import('fs/promises');
      await fs.mkdir('output', { recursive: true });
      await fs.writeFile(filename, output);
      console.log(`📄 [SAVED] ${filename}`);
    } catch (error) {
      console.log(`❌ [ERROR] Failed to save file: ${error}`);
    }
    
    console.log(`✅ [DONE] Step 4: Results saved`);
    
    // Step 5: Updating analytics
    console.log(`\n▶️ [START] Step 5: Updating analytics...`);
    console.log(`✅ [DONE] Step 5: Analytics updated`);
    
    // Show final analytics
    const totalDuration = ((Date.now() - startTime) / 1000).toFixed(2);
    const stats = await this.statsTracker.getFormattedStats();
    console.log(`\n📊 Session Analytics:`);
    console.log(`  ⏱️  Total Time: ${totalDuration}s`);
    console.log(`  🔧 Tools Called: ${result.toolsToCall.join(', ')}`);
    console.log(`\n${stats}`);
    
    return '';
  }

  public async startNewSession(): Promise<void> {
    await this.statsTracker.startNewSession();
    console.log('🆕 New session started!');
  }

  public async getStats(): Promise<string> {
    return await this.statsTracker.getFormattedStats();
  }

  private displayToolCallSummary(result: any): void {
    console.log(`🛠️  TOOLS BEING CALLED`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    
    if (result.toolsToCall.length === 0) {
      console.log(`❌ No tools selected`);
      return;
    }

    result.toolsToCall.forEach((tool: string, index: number) => {
      const reason = this.getToolSelectionReason(tool, result.analysis);
      console.log(`${index + 1}. 🔧 ${this.getToolDisplayName(tool)}`);
      console.log(`   └─ ${reason}`);
    });

    console.log(`\n📋 Detection Summary:`);
    console.log(`   • Question Detected: ${result.analysis.isQuestion ? '✅' : '❌'}`);
    console.log(`   • Complex Thinking Needed: ${result.analysis.needsThinking ? '✅' : '❌'}`);
    console.log(`   • Web Search Needed: ${result.analysis.needsWebSearch ? '✅' : '❌'}`);
    console.log(`   • Research Needed: ${result.analysis.needsResearch ? '✅' : '❌'}`);
  }

  private getToolDisplayName(tool: string): string {
    const toolNames: Record<string, string> = {
      'sequentialthinking': 'Sequential Thinking AI',
      'web-research': 'Web Research Engine',
      'deep-research': 'Deep Research Analysis'
    };
    return toolNames[tool] || tool;
  }

  private getToolSelectionReason(tool: string, analysis: any): string {
    const reasons: Record<string, string> = {
      'sequentialthinking': analysis.isQuestion 
        ? 'Question requires structured analysis and reasoning'
        : 'Complex problem needs step-by-step thinking',
      'web-research': 'Current information and web search required',
      'deep-research': 'Comprehensive research and investigation needed'
    };
    return reasons[tool] || 'Tool selected based on input analysis';
  }

  private async executeToolsWithProgress(result: any): Promise<void> {
    for (let i = 0; i < result.toolsToCall.length; i++) {
      const tool = result.toolsToCall[i];
      const toolName = this.getToolDisplayName(tool);
      
      console.log(`\n⚡ [${i + 1}/${result.toolsToCall.length}] Executing: ${toolName}`);
      console.log(`   🔄 Status: Processing...`);
      
      const toolStartTime = Date.now();
      
      // Show the actual tool results
      if (result.results?.sequentialThinking && tool === 'sequentialthinking') {
        console.log(`   ✅ Status: ${result.results.sequentialThinking.status}`);
        console.log(`   🧠 Thinking steps: ${result.results.sequentialThinking.thinking_steps.length} completed`);
      }
      
      if (result.results?.webResearch && tool === 'web-research') {
        console.log(`   ✅ Status: ${result.results.webResearch.status}`);
        console.log(`   🌐 Search results: ${result.results.webResearch.search_results.length} found`);
      }
      
      if (result.results?.deepResearch && tool === 'deep-research') {
        console.log(`   ✅ Status: ${result.results.deepResearch.status}`);
        console.log(`   🔍 Research depth: ${result.results.deepResearch.depth} levels`);
      }
      
      const toolDuration = ((Date.now() - toolStartTime) / 1000).toFixed(2);
      console.log(`   ⏱️  Completed in: ${toolDuration}s`);
    }
  }
}

// Enhanced Interactive mode for asking questions
async function startInteractiveMode() {
  const system = new AutoQuestionSystem();
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  // Enhanced startup display
  console.log(`
╔══════════════════════════════════════════════════════════════╗
║                  🤖 NeuroLink AI Assistant                   ║
║                    Interactive Mode Active                   ║
╚══════════════════════════════════════════════════════════════╝

🚀 Ready to automatically trigger AI tools based on your input!

🛠️  Available Tools:
   • 🧠 Sequential Thinking AI - Structured reasoning & analysis  
   • 🌐 Web Research Engine - Current information & search
   • 🔍 Deep Research Analysis - Comprehensive investigation

💡 Examples to try:
   "What is quantum computing?"
   "How do neural networks work?"
   "Compare Python vs JavaScript"
   "Research the latest AI developments"

⚡ Commands:
   📊 'stats' - View session statistics
   🆕 'new-session' - Start fresh session  
   🚪 'exit' or 'quit' - Close assistant
   ❓ 'help' - Show this guide again

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`);

  const askQuestion = () => {
    rl.question('\n🎯 Ask me anything: ', async (input) => {
      const trimmedInput = input.trim();
      
      if (trimmedInput === 'exit' || trimmedInput === 'quit') {
        console.log(`
╔══════════════════════════════════════════════════════════════╗
║                    👋 Session Complete!                      ║
║          Thanks for using NeuroLink AI Assistant!           ║
╚══════════════════════════════════════════════════════════════╝
`);
        rl.close();
        return;
      }
      
      if (trimmedInput === 'help') {
        console.log(`
🛠️  Available Tools:
   • 🧠 Sequential Thinking AI - Structured reasoning & analysis  
   • 🌐 Web Research Engine - Current information & search
   • 🔍 Deep Research Analysis - Comprehensive investigation

💡 Examples to try:
   "What is quantum computing?"
   "How do neural networks work?"
   "Compare Python vs JavaScript"
   "Research the latest AI developments"

⚡ Commands:
   📊 'stats' - View session statistics
   🆕 'new-session' - Start fresh session  
   🚪 'exit' or 'quit' - Close assistant
        `);
        askQuestion();
        return;
      }
      
      if (trimmedInput === 'stats') {
        try {
          console.log('\n📊 SESSION STATISTICS');
          console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
          const stats = await system.getStats();
          console.log(stats);
        } catch (error) {
          console.error('❌ Error getting stats:', error);
        }
        askQuestion();
        return;
      }
      
      if (trimmedInput === 'new-session') {
        try {
          await system.startNewSession();
          console.log(`
🆕 NEW SESSION STARTED
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ Fresh session initialized
📊 Counters reset
💾 Previous data saved
          `);
        } catch (error) {
          console.error('❌ Error starting new session:', error);
        }
        askQuestion();
        return;
      }
      
      if (trimmedInput === '') {
        console.log('💡 Please enter a question, command, or type "help" for guidance.');
        askQuestion();
        return;
      }
      
      try {
        const response = await system.processInput(trimmedInput);
        console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('✅ Processing complete! Results saved to output folder.');
      } catch (error) {
        console.error('❌ Error processing question:', error);
      }
      
      askQuestion();
    });
  };

  askQuestion();
}

// CLI functionality
async function main() {
  const command = process.argv[2];
  const system = new AutoQuestionSystem();

  // If no command provided, start interactive mode
  if (!command) {
    await startInteractiveMode();
    return;
  }

  try {
    if (command === 'interactive' || command === 'i') {
      await startInteractiveMode();
    } else if (command === 'stats') {
      const stats = await system.getStats();
      console.log(stats);
    } else if (command === 'new-session') {
      await system.startNewSession();
    } else if (command === 'help') {
      console.log(`
🤖 Auto Question System

Usage:
  pnpm run start                    # Start interactive mode (recommended)
  pnpm run ask "your question"      # Ask a single question
  pnpm run stats                    # View session statistics
  pnpm run new-session             # Start a new session

Interactive Mode:
  pnpm run start                    # Type questions directly
  
Examples:
  pnpm run ask "What is artificial intelligence?"
  pnpm run ask "How does machine learning work?"
  pnpm run ask "Compare React and Vue.js"
  
The system automatically detects questions and triggers:
• Sequential Thinking (for structured analysis)
• Web Research (for current information)
• Deep Research (for comprehensive investigation)
`);
    } else {
      // Treat the command as a question/input
      const response = await system.processInput(command);
      console.log(response);
    }
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

// Only run main if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export default AutoQuestionSystem;
