import { NeuroLink } from "@juspay/neurolink";
import * as dotenv from "dotenv";
import * as readline from "readline";
import * as fs from "fs";
import * as path from "path";
import { EnhancedPromptEngine } from "./src/enhanced-prompt-engine.ts";

// dotenv.config({ path: "../sequential-thinking/.env" });
dotenv.config();

// Self-contained question analysis logic (no external dependencies)
class InlineQuestionAnalyzer {
  // Combined question detection patterns
  private readonly QUESTION_PATTERNS = [
    /\?$/,
    /^(what|how|why|when|where|who|which|can|could|should|would|will|is|are|do|does|did)/i,
    /^(explain|describe|analyze|compare|evaluate|discuss)/i,
    /\b(analyze|explain|describe|compare|evaluate|discuss)\b/i,
    /^(help|assistance|support)/i,
    /\b(research|investigate|find|look up|tell me|show me)\b/i,
    /\b(latest|trends|impact|developments|information)\b/i,
    /^(take|create|build|develop|design|make|generate)/i,
    /\b(skill|learn|teach|guide|tutorial|course|training|education|study)/i,
    /\b(step by step|walkthrough|instructions|how to)/i,
    /^(track|monitor|examine|assess|study|analyze|review)/i,
    /\b(track|monitor|examine|assess|implications|analysis|overview)\b/i,
  ];

  private readonly COMPLEX_THINKING_PATTERNS = [
    /\b(analyze|analysis|think through|work through|reason|reasoning|logic|logical|step by step|breakdown|complex|complicated|difficult|challenging|problem|solution|strategy|approach|plan|planning|design|architect|structure)\b/i,
    /\b(compare|contrast|evaluate|assess|judge|weigh|consider|pros and cons|advantages|disadvantages|benefits|drawbacks)\b/i,
    /\b(multiple|several|various|different|alternative|options|choices|possibilities)\b/i,
    // Technical building and implementation patterns
    /\b(build|builds|building|create|creates|creating|develop|develops|developing|implement|implements|implementing|construct|constructs|constructing)\b/i,
    /\b(system|systems|architecture|architectures|framework|frameworks|algorithm|algorithms|model|models|engine|engines)\b/i,
    /\b(integrate|integrates|integrating|optimize|optimizes|optimizing|automate|automates|automating|scale|scales|scaling)\b/i,
    // AI/ML specific complexity indicators
    /\b(machine learning|deep learning|neural network|artificial intelligence|reinforcement learning|evolutionary|genetic algorithm|optimization)\b/i,
    // Technical complexity terms
    /\b(pipeline|pipelines|workflow|workflows|deployment|infrastructure|scalable|distributed|multi-objective|real-time)\b/i,
    // Comprehensive technical domains
    /\b(programming|coding|software|hardware|database|network|security|cybersecurity|blockchain|cloud|devops|microservices)\b/i,
    /\b(data science|analytics|statistics|mathematics|physics|chemistry|biology|engineering|robotics|automation)\b/i,
    /\b(computer vision|natural language processing|nlp|speech recognition|image processing|signal processing)\b/i,
    // Process and methodology terms
    /\b(procedure|process|method|methodology|technique|approach|workflow|protocol|best practices|guidelines)\b/i,
    /\b(tutorial|guide|walkthrough|instructions|steps|phases|stages|implementation|execution)\b/i,
    // Academic and scientific terms
    /\b(theory|concept|principle|hypothesis|research|study|analysis|investigation|experiment|evaluation)\b/i,
    /\b(academic|scientific|technical|professional|industry|enterprise|commercial|business)\b/i,
    // Problem-solving and decision-making
    /\b(troubleshoot|debug|solve|fix|repair|improve|enhance|optimize|refactor|redesign)\b/i,
    /\b(decision|choice|selection|recommendation|suggestion|advice|guidance|consultation)\b/i,
  ];

  private readonly WEB_SEARCH_PATTERNS = [
    /\b(search\w*|google|find|look up|browse|web search|online|internet)\b/i,
    /\b(website\w*|url|link\w*|page\w*|site\w*|domain\w*)\b/i,
    /\b(current events|breaking news|latest news|today's news|recent news)\b/i,
    /\b(weather|forecast\w*|temperature\w*|climate\w*)\b/i,
    /\b(now|today|current|live|real-time|up to date|latest|last|recent|when was|when did)\b/i,
    /\b(olympics|sports events|competitions|tournaments|championships)\b/i,
    /\b(database\w*|data|metric\w*|statistic\w*|stats|global data|international data)\b/i,
    /\b(track\w*|monitor\w*|collect\w*|gather\w*|access\w*|retriev\w*|quer\w*)\b/i,
    /\b(open.?source|open source|github|repositor\w*|repos|project\w*)\b/i,
    /\b(blog\w*|corporate blog\w*|tech blog\w*|developer blog\w*|release note\w*|changelog\w*)\b/i,
    /\b(framework\w*|librar\w*|packag\w*|releas\w*|version\w*)\b/i,
    // Technical building and implementation patterns that need current info
    /\b(build|builds|building|create|creates|creating|develop|develops|developing|implement|implements|implementing)\b/i,
    /\b(system|systems|architecture|architectures|framework|frameworks|algorithm|algorithms|model|models)\b/i,
    /\b(tool|tools|library|libraries|package|packages|solution|solutions|platform|platforms)\b/i,
    // AI/ML specific terms that need current information
    /\b(machine learning|deep learning|neural network|artificial intelligence|reinforcement learning|evolutionary|genetic algorithm)\b/i,
    /\b(tensorflow|pytorch|scikit-learn|hugging face|openai|api|apis|cloud|aws|azure|gcp)\b/i,
    // Comprehensive technical domains that need current info
    /\b(programming|coding|software|hardware|database|network|security|cybersecurity|blockchain|cryptocurrency)\b/i,
    /\b(web development|mobile development|app development|frontend|backend|fullstack|devops|microservices)\b/i,
    /\b(data science|analytics|big data|data engineering|business intelligence|dashboard|visualization)\b/i,
    /\b(cloud computing|serverless|kubernetes|docker|containerization|deployment|infrastructure)\b/i,
    // AI/ML comprehensive terms
    /\b(chatbot|bot|conversational ai|voice assistant|nlp|computer vision|speech recognition|image processing)\b/i,
    /\b(emotion detection|sentiment analysis|facial recognition|object detection|recommendation system)\b/i,
    /\b(gpt|bert|transformer|llm|large language model|generative ai|stable diffusion|midjourney)\b/i,
    // Current tech trends and tools
    /\b(react|angular|vue|next\.js|node\.js|python|javascript|typescript|rust|go|kotlin|swift)\b/i,
    /\b(tutorial|guide|example|demo|walkthrough|documentation|best practices|how to)\b/i,
    // Process and methodology terms that need examples
    /\b(procedure|process|method|methodology|technique|approach|workflow|implementation|execution)\b/i,
    /\b(comparison|compare|versus|vs|difference|similar|alternative|option|choice)\b/i,
    // Industry and business terms
    /\b(startup|company|industry|market|trend|innovation|technology|digital transformation)\b/i,
  ];

  private readonly RESEARCH_PATTERNS = [
    /\b(research\w*|investigat\w*|find out|look up|search\w*|gather\w*|learn\w*|stud\w*|explor\w*)\b/i,
    /\b(current|latest|recent|new|updated|modern|contemporary|last|previous|past)\b/i,
    /\b(what is|tell me about|information about|details about|facts about)\b/i,
    /\b(compar\w*|versus|vs|difference\w*|similar\w*)\b/i,
    /\b(news|events|statistic\w*|data|reports|stud\w*|trends|market\w*|industr\w*|technolog\w*|scienc\w*|olympics|histor\w*)\b/i,
    /\b(when is|when was|when did|when will|what year|which year|how long ago)\b/i,
    /\b(where is|where was|where did|where can)\b/i,
    /\b(who is|who was|who did|who has)\b/i,
    /\b(birthday|birth date|born|age|died|death)\b/i,
    /\b(biograph\w*|life|career|achievement\w*)\b/i,
    /\b(inflation|gdp|econom\w*|financial\w*|trade|fiscal|monetary|market\w*|financ\w*)\b/i,
    /\b(macro|micro|macroeconomic|microeconomic|implication\w*|analys\w*|metric\w*)\b/i,
    /\b(unemployment|interest rate|bonds|stocks|commodities|currency|exchange rate)\b/i,
    /\b(predict\w*|forecast\w*|adopt\w*|technolog\w*|framework\w*)\b/i,
    /\b(open.?source|open source|github|develop\w*|program\w*)\b/i,
    /\b(corporat\w*|compan\w*|organiz\w*|enterpris\w*|startup\w*)\b/i,
    // Technical building and implementation patterns that need research
    /\b(build|builds|building|create|creates|creating|develop|develops|developing|implement|implements|implementing)\b/i,
    /\b(system|systems|architecture|architectures|framework|frameworks|algorithm|algorithms|model|models)\b/i,
    /\b(method|methods|approach|approaches|technique|techniques|strategy|strategies|solution|solutions)\b/i,
    // AI/ML specific research patterns
    /\b(machine learning|deep learning|neural network|artificial intelligence|reinforcement learning|evolutionary|genetic algorithm)\b/i,
    /\b(optimization|training|inference|deployment|scalability|performance|accuracy|benchmark|evaluation)\b/i,
    // Technical research domains
    /\b(computer science|data science|software engineering|robotics|natural language processing|computer vision)\b/i,
    // Comprehensive academic and scientific domains
    /\b(mathematics|physics|chemistry|biology|psychology|sociology|philosophy|economics|political science|history)\b/i,
    /\b(engineering|mechanical|electrical|civil|chemical|biomedical|aerospace|industrial|environmental)\b/i,
    /\b(medicine|medical|healthcare|pharmaceutical|clinical|therapeutic|diagnostic|treatment|therapy)\b/i,
    /\b(education|pedagogy|curriculum|learning|teaching|academic|university|research|scholarly)\b/i,
    // AI/ML comprehensive research areas
    /\b(chatbot|bot|conversational ai|voice assistant|speech recognition|emotion detection|sentiment analysis)\b/i,
    /\b(facial recognition|object detection|image processing|computer vision|pattern recognition)\b/i,
    /\b(recommendation system|personalization|user experience|human-computer interaction|interface design)\b/i,
    // Process and methodology research
    /\b(procedure|process|methodology|best practices|guidelines|standards|protocol|workflow)\b/i,
    /\b(analysis|evaluation|assessment|comparison|review|survey|meta-analysis|systematic review)\b/i,
    // Innovation and technology research
    /\b(innovation|breakthrough|advancement|cutting-edge|state-of-the-art|emerging|novel|pioneering)\b/i,
    /\b(interdisciplinary|multidisciplinary|cross-functional|collaborative|integrated|holistic)\b/i,
    // Problem-solving and investigation
    /\b(investigation|exploration|examination|inquiry|analysis|study|research|survey|review)\b/i,
    /\b(comprehensive|thorough|detailed|in-depth|extensive|exhaustive|complete|full)\b/i,
  ];

  private detectQuestion(text: string): boolean {
    const trimmedText = text.trim();
    
    // Direct question markers
    if (trimmedText.endsWith('?')) return true;
    
    // Question word patterns
    return this.QUESTION_PATTERNS.some(pattern => pattern.test(trimmedText));
  }

  private needsSequentialThinking(text: string): boolean {
    return this.COMPLEX_THINKING_PATTERNS.some(pattern => pattern.test(text)) || 
           text.split(' ').length > 20 ||
           text.includes('because') || text.includes('therefore') || text.includes('however');
  }

  private needsWebSearch(text: string): boolean {
    // Check web search patterns
    for (let i = 0; i < this.WEB_SEARCH_PATTERNS.length; i++) {
      const pattern = this.WEB_SEARCH_PATTERNS[i];
      if (pattern.test(text)) {
        console.log(`🔍 [DEBUG] ✅ Web search TRIGGERED by web search`);
        return true;
      }
    }
    
    // Also check research patterns since they need web search too
    for (let i = 0; i < this.RESEARCH_PATTERNS.length; i++) {
      const pattern = this.RESEARCH_PATTERNS[i];
      if (pattern.test(text)) {
        console.log(`🔍 [DEBUG] ✅ Web search TRIGGERED by research`);
        return true;
      }
    }
    
    return false;
  }

  private needsResearch(text: string): boolean {
    for (let i = 0; i < this.RESEARCH_PATTERNS.length; i++) {
      const pattern = this.RESEARCH_PATTERNS[i];
      if (pattern.test(text)) {
        console.log(`🔍 [DEBUG] ✅ Research TRIGGERED`);
        return true;
      }
    }
    
    return false;
  }

  public analyzeQuestion(questionText: string): {
    shouldTrigger: boolean;
    toolsToCall: string[];
    analysis: {
      isQuestion: boolean;
      needsThinking: boolean;
      needsWebSearch: boolean;
      needsResearch: boolean;
    };
  } {
    const analysis = {
      isQuestion: this.detectQuestion(questionText),
      needsThinking: this.needsSequentialThinking(questionText),
      needsWebSearch: this.needsWebSearch(questionText),
      needsResearch: this.needsResearch(questionText)
    };

    const shouldTrigger = analysis.isQuestion || analysis.needsThinking || 
                         analysis.needsWebSearch || analysis.needsResearch;

    if (!shouldTrigger) {
      return {
        shouldTrigger: false,
        toolsToCall: [],
        analysis
      };
    }

    // Determine which tools to call - sequential thinking, web search, and deep research
    const toolsToCall = [];
    if (analysis.isQuestion || analysis.needsThinking) {
      toolsToCall.push('sequentialthinking');
    }
    if (analysis.needsWebSearch) {
      // Use the actual web research tools available from webresearch MCP server
      toolsToCall.push('visit_page'); // This is likely the actual tool name
    }
    if (analysis.needsResearch) {
      // Add deep research tool for comprehensive analysis
      toolsToCall.push('deep-research');
    }

    return {
      shouldTrigger: true,
      toolsToCall: toolsToCall,
      analysis
    };
  }
}

// Create readline interface for user input
function getUserInput(prompt: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

// Get multi-line input for template using improved approach
function getMultiLineInput(prompt: string): Promise<string> {
  return new Promise((resolve) => {
    console.log(prompt);
    console.log("Paste your template and press Enter twice when done\n");
    
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: false
    });
    
    let lines: string[] = [];
    let emptyLineCount = 0;
    let isComplete = false;
    
    // Add timeout to handle large pastes
    let timeoutId: NodeJS.Timeout;
    
    const finishInput = () => {
      if (isComplete) return;
      isComplete = true;
      
      clearTimeout(timeoutId);
      rl.close();
      
      const result = lines.join('\n').trim();
      console.log(`✅ Template captured (${result.length} characters)\n`);
      
      // Clear any remaining input from stdin buffer
      process.stdin.removeAllListeners();
      
      resolve(result);
    };
    
    rl.on('line', (line) => {
      if (isComplete) return;
      
      if (line.trim() === '') {
        emptyLineCount++;
        if (emptyLineCount >= 2) {
          // Two consecutive empty lines - finish input
          finishInput();
          return;
        }
      } else {
        emptyLineCount = 0;
      }
      
      lines.push(line);
      
      // Reset timeout on each line
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        if (lines.length > 0 && !isComplete) {
          console.log('\n⏰ Auto-completing after timeout...');
          finishInput();
        }
      }, 2000); // 2 second timeout after last input
    });
    
    rl.on('close', () => {
      if (!isComplete) {
        finishInput();
      }
    });
  });
}

// Function for true real-time character-by-character streaming display
async function realTimeStreamingDisplay(content: string): Promise<void> {
  const charDelayMs = 8; // 8ms per character for smooth typewriter effect
  const punctuationDelayMs = 150; // Pause at punctuation for natural rhythm
  const punctuation = ['.', '!', '?', ';', ':'];
  
  for (let i = 0; i < content.length; i++) {
    const char = content[i];
    process.stdout.write(char);
    
    // Longer pause at punctuation for natural reading rhythm
    if (punctuation.includes(char)) {
      await new Promise(resolve => setTimeout(resolve, punctuationDelayMs));
    } else {
      await new Promise(resolve => setTimeout(resolve, charDelayMs));
    }
  }
}

// Function for word-by-word streaming display (faster alternative)
async function wordByWordStreamingDisplay(content: string): Promise<void> {
  const words = content.split(' ');
  const wordDelayMs = 40; // 40ms per word
  
  for (let i = 0; i < words.length; i++) {
    process.stdout.write(words[i] + ' ');
    await new Promise(resolve => setTimeout(resolve, wordDelayMs));
  }
}

// Function to save markdown file
function saveMarkdownFile(content: string, question: string): string {
  const outputDir = path.join(process.cwd(), 'output');
  
  // Create output directory if it doesn't exist
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  // Generate timestamp filename
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T');
  const dateStr = timestamp[0];
  const timeStr = timestamp[1].split('.')[0];
  const filename = `response_${dateStr}_${timeStr}.md`;
  const filepath = path.join(outputDir, filename);
  
  // Add metadata header to the file
  const fileContent = `# AI Response

**Question:** ${question}
**Generated:** ${new Date().toISOString()}

---

${content}`;
  
  fs.writeFileSync(filepath, fileContent, 'utf8');
  return filepath;
}

// Interface for usage statistics
interface ToolStats {
  totalCalls: number;
  totalSteps?: number;
  totalQueries?: number;
  totalSearches?: number;
  averageSteps?: number;
  averageSearches?: number;
  averageDepth?: number;
  lastUsed: string;
}

interface UsageStats {
  lastUpdated: string;
  totalSessions: number;
  currentSession: {
    startTime: string;
    toolCalls: number;
    questions: number;
    duration?: string;
  };
  toolUsage: Record<string, ToolStats>;
}

// Function to load usage statistics
function loadUsageStats(): UsageStats {
  const statsFile = path.join(process.cwd(), 'usage-stats.json');
  
  if (fs.existsSync(statsFile)) {
    try {
      const data = fs.readFileSync(statsFile, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.warn('⚠️  Error reading usage stats, creating new file');
    }
  }
  
  // Default stats structure
  return {
    lastUpdated: new Date().toISOString(),
    totalSessions: 0,
    currentSession: {
      startTime: new Date().toISOString(),
      toolCalls: 0,
      questions: 0
    },
    toolUsage: {}
  };
}

// Function to save usage statistics
function saveUsageStats(stats: UsageStats): void {
  const statsFile = path.join(process.cwd(), 'usage-stats.json');
  stats.lastUpdated = new Date().toISOString();
  
  try {
    fs.writeFileSync(statsFile, JSON.stringify(stats, null, 2), 'utf8');
  } catch (error) {
    console.error('❌ Error saving usage stats:', error);
  }
}

// Function to update tool usage
function updateToolUsage(stats: UsageStats, toolName: string, additionalSteps: number = 0): void {
  const now = new Date().toISOString();
  
  // Handle legacy data cleanup - convert old number entries to proper objects
  if (typeof stats.toolUsage[toolName] === 'number') {
    const oldCount = stats.toolUsage[toolName] as number;
    stats.toolUsage[toolName] = {
      totalCalls: oldCount,
      lastUsed: now
    };
  }
  
  if (!stats.toolUsage[toolName] || typeof stats.toolUsage[toolName] !== 'object') {
    stats.toolUsage[toolName] = {
      totalCalls: 0,
      lastUsed: now
    };
  }
  
  const tool = stats.toolUsage[toolName];
  tool.totalCalls++;
  tool.lastUsed = now;
  
  // Special handling for sequential thinking steps
  if (toolName === 'sequentialthinking') {
    if (!tool.totalSteps) tool.totalSteps = 0;
    tool.totalSteps += additionalSteps || 1; // Default to 1 step if not specified
    tool.averageSteps = tool.totalSteps / tool.totalCalls;
  }
  
  // Special handling for web research searches
  if (toolName === 'websearchGrounding') {
    if (!tool.totalSearches) tool.totalSearches = 0;
    tool.totalSearches += additionalSteps || 1; // Default to 1 search if not specified
    tool.averageSearches = tool.totalSearches / tool.totalCalls;
  }
  
  // Special handling for deep research queries (handle both possible tool names)
  if (toolName === 'deep-research' || toolName === 'deep_research' || toolName === 'deepresearch') {
    if (!tool.totalQueries) tool.totalQueries = 0;
    tool.totalQueries += additionalSteps || 1; // Default to 1 query if not specified
    tool.averageDepth = tool.totalQueries / tool.totalCalls;
  }
  
  stats.currentSession.toolCalls++;
}

// Function to format duration
function formatDuration(startTime: string): string {
  const start = new Date(startTime);
  const now = new Date();
  const diffMs = now.getTime() - start.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffSecs = Math.floor((diffMs % 60000) / 1000);
  return `${diffMins}m ${diffSecs}s`;
}

// Function to display comprehensive analytics
function displayAnalytics(stats: UsageStats): void {
  // Sequential thinking details
  const seqThinking = stats.toolUsage['sequentialthinking'];
  if (seqThinking && seqThinking.totalCalls > 0) {
    console.log(`\n📈 Sequential Thinking Details:`);
    console.log(`  🧠 Calls: ${seqThinking.totalCalls} | Steps: ${seqThinking.totalSteps || 0} | Avg: ${(seqThinking.averageSteps || 0).toFixed(1)} steps/call`);
  }
  
  // Web research details
  const webResearch = stats.toolUsage['websearchGrounding'];
  if (webResearch && webResearch.totalCalls > 0) {
    console.log(`\n🌐 Web Research Details:`);
    console.log(`  🔍 Calls: ${webResearch.totalCalls} | Searches: ${webResearch.totalSearches || 0} | Avg: ${(webResearch.averageSearches || 0).toFixed(1)} searches/call`);
  }
  
  // Deep research details
  const deepResearch = stats.toolUsage['deep-research'];
  if (deepResearch && deepResearch.totalCalls > 0) {
    console.log(`\n🔬 Deep Research Details:`);
    console.log(`  📚 Calls: ${deepResearch.totalCalls} | Queries: ${deepResearch.totalQueries || 0} | Depth: ${(deepResearch.averageDepth || 0).toFixed(1)}`);
  }
}

// Enhanced Tool Display Functions
function displayToolCallSummary(questionAnalysis: any): void {
  console.log(`🛠️  TOOLS BEING CALLED`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  
  if (questionAnalysis.toolsToCall.length === 0) {
    console.log(`❌ No tools selected`);
    return;
  }

  questionAnalysis.toolsToCall.forEach((tool: string, index: number) => {
    const reason = getToolSelectionReason(tool, questionAnalysis.analysis);
    console.log(`${index + 1}. 🔧 ${getToolDisplayName(tool)}`);
    console.log(`   └─ ${reason}`);
  });

  console.log(`\n📋 Detection Summary:`);
  console.log(`   • Complex Thinking Needed: ${questionAnalysis.analysis.needsThinking ? '✅' : '❌'}`);
  console.log(`   • Web Search Needed: ${questionAnalysis.analysis.needsWebSearch ? '✅' : '❌'}`);
  console.log(`   • Research Needed: ${questionAnalysis.analysis.needsResearch ? '✅' : '❌'}`);
}

function getToolDisplayName(tool: string): string {
  const toolNames: Record<string, string> = {
    'sequentialthinking': 'Sequential Thinking AI',
    'websearchGrounding': 'Web Grounding Search Engine',
    'deep-research': 'Deep Research Analysis',
    'visit_page': 'Web Page Analyzer'
  };
  return toolNames[tool] || tool;
}

function getToolSelectionReason(tool: string, analysis: any): string {
  const reasons: Record<string, string> = {
    'sequentialthinking': analysis.isQuestion 
      ? 'Question requires structured analysis and reasoning'
      : 'Complex problem needs step-by-step thinking',
    'websearchGrounding': 'Web grounding search and research required',
    'deep-research': 'Comprehensive research and in-depth analysis required',
    'visit_page': 'Web page content analysis required'
  };
  return reasons[tool] || 'Tool selected based on input analysis';
}

async function main() {
  const neurolink = new NeuroLink({
  conversationMemory: {
    enabled: true
  },
});

  // Initialize enhanced prompt engine and question analyzer
  const enhancedPromptEngine = new EnhancedPromptEngine();
  const questionAnalyzer = new InlineQuestionAnalyzer();

  // Enhanced startup display
  console.log(`
╔══════════════════════════════════════════════════════════════╗
║                  🚀 NeuroLink AI Assistant                   ║
║                    Enhanced Test Mode                        ║
╚══════════════════════════════════════════════════════════════╝`);

  // Load persistent usage statistics
  const usageStats = loadUsageStats();
  usageStats.totalSessions++;
  usageStats.currentSession = {
    startTime: new Date().toISOString(),
    toolCalls: 0,
    questions: 0
  };

  // Get MCP status for summary
  const mcpStatus = await neurolink.getMCPStatus();
  const allTools = await neurolink.getAllAvailableTools();
  
  console.log(`\n Ready to automatically trigger AI tools based on your input!`);
  console.log(`\n🛠️  Available Tools:`);
  console.log(`   • 🧠 Sequential Thinking AI - Structured reasoning & analysis`);
  console.log(`   • 🌐 Google Web Search - Current information & search`);
  console.log(`   • 🔍 Deep Research Analysis - Comprehensive investigation`);
  console.log(`   • 📄 Web Page Analyzer - Content extraction & analysis`);
  
  console.log(`\n📊 System Status:`);
  console.log(`   • MCP Servers: ${mcpStatus.totalServers} connected`);
  console.log(`   • Available Tools: ${allTools.length} ready`);
  console.log(`   • Session #${usageStats.totalSessions}`);
  console.log(`   • Previous Tool Calls: ${Object.values(usageStats.toolUsage).reduce((sum, tool) => sum + tool.totalCalls, 0)}`);

  console.log(`\n💡 Examples to try:`);
  console.log(`   "What is quantum computing?"`);
  console.log(`   "How do neural networks work?"`);
  console.log(`   "Research the latest AI developments"`);
  console.log(`   "Compare Python vs JavaScript"`);
  
  console.log(`\n⚡ Commands: 'exit' or 'quit' to close, 'help' for more info`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  
  let continueConversation = true;
  
  while (continueConversation) {
    const userQuestion = await getUserInput("Enter your question: ");
    
    // Check for exit commands
    const trimmedQuestion = userQuestion.trim().toLowerCase();
    if (!userQuestion.trim() || trimmedQuestion === 'exit' || trimmedQuestion === 'quit') {
      console.log("\n👋 Goodbye!");
      
      // Display final session analytics
      console.log("\n" + "=".repeat(50));
      console.log("📊 FINAL SESSION SUMMARY");
      console.log("=".repeat(50));
      displayAnalytics(usageStats);
      
      // Save final statistics
      saveUsageStats(usageStats);
      console.log(`\n💾 Session data saved to usage-stats.json`);
      
      continueConversation = false;
      break;
    }

    // Auto-detect question and analyze tool needs
    console.log(`\n▶️ [START] Step 0: Analyzing question...`);
    console.log(`🔍 [INFO] Question: "${userQuestion}"`);
    
    const questionAnalysis = questionAnalyzer.analyzeQuestion(userQuestion);
    console.log(`🔍 [INFO] Analysis:`);
    console.log(`  • Is Question: ${questionAnalysis.analysis.isQuestion}`);
    console.log(`  • Needs Thinking: ${questionAnalysis.analysis.needsThinking}`);
    console.log(`  • Needs Web Search: ${questionAnalysis.analysis.needsWebSearch}`);
    console.log(`  • Needs Research: ${questionAnalysis.analysis.needsResearch}`);
    
    if (questionAnalysis.shouldTrigger) {
      console.log(`🔧 [INFO] Auto-detected tools: ${questionAnalysis.toolsToCall.join(', ')}`);
      console.log(`✅ [DONE] Step 0: Question analysis complete\n`);
      
      // Enhanced Tool Call Display
      displayToolCallSummary(questionAnalysis);
    } else {
      console.log(`ℹ️  [INFO] No automatic tools detected for this input`);
      console.log(`✅ [DONE] Step 0: Question analysis complete`);
    }
    
    // Get output format template (optional)
    console.log("\nEnter output format template (or press Enter to use default markdown format):");
    console.log("(If providing template, paste it and press Enter twice when done)\n");
    
    const formatInput = await getUserInput("Press Enter for default, or type 'custom' to provide template: ");
    
    let instruction: string = '';
    let useCustomFormat = false;
    
    if (formatInput.trim().toLowerCase() === 'custom') {
      const outputFormat = await getMultiLineInput("\nPaste your template:");
      
      if (!outputFormat.trim()) {
        console.log("⚠️  No template provided. Using default format...\n");
        useCustomFormat = false;
      } else {
        useCustomFormat = true;
        instruction = `Question: ${userQuestion}

IMPORTANT: You must fill in the following template with accurate information about the question above. Replace all placeholders (text in square brackets like [TOPIC], [Description], etc.) with actual content. Maintain the exact structure and formatting of the template.

NOTE: Your response will be automatically saved as a markdown file for future reference.

Template to fill:
${outputFormat}

Fill in the template now with relevant information:`;
      }
    }
    
    if (!useCustomFormat) {
      // Use enhanced prompt engineering for dramatically improved answer quality
      console.log(`🔍 [INFO] Analyzing question for enhanced prompt generation...`);
      const enhancedAnalysis = enhancedPromptEngine.analyzeQuestion(userQuestion);
      
      console.log(`🎯 [INFO] Enhanced Analysis:`);
      console.log(`  • Question Type: ${enhancedAnalysis.type.toUpperCase()}`);
      console.log(`  • Complexity Level: ${enhancedAnalysis.complexity.toUpperCase()}`);
      console.log(`  • Domain: ${enhancedAnalysis.domain.join(', ')}`);
      console.log(`  • Expected Depth: ${enhancedAnalysis.expectedDepth.toUpperCase()}`);
      console.log(`  • Required Tools: ${enhancedAnalysis.requiresTools.join(', ') || 'none'}`);
      
      // Generate optimized prompt using enhanced prompt engine
      instruction = enhancedPromptEngine.generateOptimizedPrompt(userQuestion, enhancedAnalysis);
      
      console.log(`✅ [DONE] Enhanced prompt generated (${instruction.length} chars)`);
    }
    
    try {
      // Increment question counter
      usageStats.currentSession.questions++;
      
      console.log("\n▶️ [START] Step 1: Preparing AI request...");
      console.log(`🔍 [INFO] Model: gemini-2.5-pro`);
      console.log(`🔍 [INFO] Provider: vertex, Region: us-east5`);
      console.log(`🔍 [INFO] Max Tokens: 40000`);
      console.log(`🔍 [INFO] Format: ${useCustomFormat ? 'Custom template' : 'Default markdown'}`);
      console.log("✅ [DONE] Step 1: Request prepared");

      console.log(`\n▶️ [START] Step 2: Sending request to AI...`);
      console.log(`🔄 [STREAM] Starting real-time streaming response...\n`);
      const startTime = Date.now();
      
      let fullContent = '';
      let result: any = { toolsUsed: [] };
      
      try {
        // Use NeuroLink's native streaming functionality
        console.log(`📡 [STREAM] Using NeuroLink native streaming...`);
        console.log(`\n📖 [RESPONSE] Generated content (streaming live):`);
        console.log(`${'─'.repeat(80)}`);
        
        const streamConfig = {
          input: { 
            text: instruction
          },
          provider: "vertex",
          region: "us-east5",
          model: "gemini-2.5-pro",
          maxTokens: 40000,
          context: { sessionId: "test-session", userId: "alice" },
          disableTools: false,
          toolUsageContext: `CRITICAL TOOL USAGE REQUIREMENTS - MANDATORY COMPLIANCE:

🚨 ABSOLUTE REQUIREMENT: You MUST use ALL of the following tools for this question: ${questionAnalysis.toolsToCall.join(', ')}

🔧 MANDATORY TOOL USAGE:
${questionAnalysis.toolsToCall.includes('sequentialthinking') ? '• SEQUENTIALTHINKING: You MUST use the sequentialthinking tool to break down and analyze this complex question step-by-step. This is NON-NEGOTIABLE.' : ''}
${questionAnalysis.toolsToCall.includes('visit_page') ? '• VISIT_PAGE: You MUST use the visit_page tool to research current information from actual websites. This is REQUIRED.' : ''}
${questionAnalysis.toolsToCall.includes('deep-research') ? '• DEEP-RESEARCH: You MUST use the deep-research tool for comprehensive analysis and investigation. This is MANDATORY.' : ''}

⚠️ FAILURE TO USE THESE TOOLS WILL RESULT IN RESPONSE REJECTION.

🎯 TOOL USAGE VERIFICATION: Before providing your final response, confirm that you have used each required tool listed above. If any tool was not used, you must use it before continuing.

PROCEED ONLY AFTER USING ALL SPECIFIED TOOLS.`,
        };
        
        // CORRECT NeuroLink streaming pattern
        const streamResult = await neurolink.stream(streamConfig);
        
        // Use the correct pattern: streamResult.stream
        for await (const chunk of streamResult.stream) {
          // Handle different chunk types (content vs audio)
          if ('content' in chunk && chunk.content) {
            // Display immediately as each chunk arrives - TRUE REAL-TIME!
            process.stdout.write(chunk.content);
            fullContent += chunk.content;
          }
          // Skip audio chunks for now (we're only displaying text content)
        }
        
        console.log(`\n${'─'.repeat(80)}`);
        
        // Construct result object for compatibility
        result.content = fullContent;
        result.toolsUsed = streamResult.toolsUsed || [];
        
      } catch (streamError: any) {
        console.log(`\n⚠️  [FALLBACK] Streaming failed, using standard mode...`);
        console.log(`Error: ${streamError?.message || streamError}`);
        
        // Fallback to generate() if streaming fails
        result = await neurolink.generate({
          input: { 
            text: instruction
          },
          provider: "vertex",
          region: "us-east5",
          model: "gemini-2.5-pro",
          maxTokens: 40000,
          context: { sessionId: "test-session", userId: "alice" },
          disableTools: false,
          toolUsageContext: `CRITICAL TOOL USAGE REQUIREMENTS - MANDATORY COMPLIANCE:

🚨 ABSOLUTE REQUIREMENT: You MUST use ALL of the following tools for this question: ${questionAnalysis.toolsToCall.join(', ')}

🔧 MANDATORY TOOL USAGE:
${questionAnalysis.toolsToCall.includes('sequentialthinking') ? '• SEQUENTIALTHINKING: You MUST use the sequentialthinking tool to break down and analyze this complex question step-by-step. This is NON-NEGOTIABLE.' : ''}
${questionAnalysis.toolsToCall.includes('visit_page') ? '• VISIT_PAGE: You MUST use the visit_page tool to research current information from actual websites. This is REQUIRED.' : ''}
${questionAnalysis.toolsToCall.includes('deep-research') ? '• DEEP-RESEARCH: You MUST use the deep-research tool for comprehensive analysis and investigation. This is MANDATORY.' : ''}

⚠️ FAILURE TO USE THESE TOOLS WILL RESULT IN RESPONSE REJECTION.

🎯 TOOL USAGE VERIFICATION: Before providing your final response, confirm that you have used each required tool listed above. If any tool was not used, you must use it before continuing.

PROCEED ONLY AFTER USING ALL SPECIFIED TOOLS.`,
        });
        
        fullContent = result.content;
        console.log(`\n📖 [RESPONSE] Generated content:\n${result.content}\n`);
      }

      const duration = ((Date.now() - startTime) / 1000).toFixed(2);
      console.log(`✅ [DONE] Step 2: Streaming response completed (${duration}s, ${fullContent.length} chars)`);

      // Track MCP tool usage with enhanced analytics
      if (result.toolsUsed && result.toolsUsed.length > 0) {
        console.log(`\n▶️ [START] Step 3: Processing tools...`);
        result.toolsUsed.forEach((tool: string, index: number) => {
          console.log(`🔍 [INFO] Tool ${index + 1}: ${tool}`);
          
          // Update persistent usage statistics
          updateToolUsage(usageStats, tool);
        });
        console.log(`✅ [DONE] Step 3: Tools processed`);
      }

      // Save response to markdown file
      console.log(`\n▶️ [START] Step 4: Saving to markdown file...`);
      const savedFilePath = saveMarkdownFile(result.content, userQuestion);
      const relativePath = path.relative(process.cwd(), savedFilePath);
      console.log(`� [SAVED] ${relativePath}`);
      console.log(`✅ [DONE] Step 4: File saved`);
      
      // Save usage statistics after each question
      console.log(`\n▶️ [START] Step 5: Updating analytics...`);
      saveUsageStats(usageStats);
      console.log(`✅ [DONE] Step 5: Analytics saved`);

      // Show tools used summary
      if (result.toolsUsed && result.toolsUsed.length > 0) {
        console.log(`\n🔧 Tools: ${result.toolsUsed.join(', ')}`);
      }

      // Display comprehensive analytics
      displayAnalytics(usageStats);
      
      console.log(`\n${result.content}\n`);
    } catch (error) {
      console.error("❌ Error:", error instanceof Error ? error.message : error);
      console.log();
    }
  }
}

main().catch(console.error);
