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

  private readonly SCREENSHOT_PATTERNS = [
    /\b(take|capture|grab|get|make)\s+(a\s+)?(screenshot|screen shot|capture|image|photo|picture)\b/i,
    /\b(screenshot|screen shot|capture|image|photo|picture)\s+(of|from|for)\b/i,
    /\bcapture\s+(page|site|website|webpage|web page)\b/i,
    /\bscreenshot\s+(this|the)\s+(page|site|url|link|website|webpage|web page)\b/i,
    /\b(visual|image|picture|photo)\s+(of|from|for)\s+(page|site|website|webpage|web page|url|link)\b/i,
  ];

  private readonly FILE_OPERATION_PATTERNS = [
    // File reading operations
    /\b(read|open|view|show|display|examine|analyze|check|look at|inspect)\b.*\b(file|document|text|code|script|data|content)\b/i,
    /\b(file|document|text|code|script|data|content)\b.*\b(read|open|view|show|display|examine|analyze|check|look at|inspect)\b/i,
    /read this file|open this file|view this file|show this file/i,
    // File writing operations
    /\b(write|create|save|generate|make|build|output|export)\b.*\b(file|document|text|code|script|data|content)\b/i,
    /\b(file|document|text|code|script|data|content)\b.*\b(write|create|save|generate|make|build|output|export)\b/i,
    /write to file|create file|save file|generate file/i,
    // Directory operations
    /\b(list|show|display|view|examine|explore|browse)\b.*\b(directory|folder|dir|contents|files)\b/i,
    /\b(directory|folder|dir|contents|files)\b.*\b(list|show|display|view|examine|explore|browse)\b/i,
    /list directory|show directory|explore folder|browse folder/i,
    // Repository operations
    /\b(explain|analyze|examine|explore|understand|describe)\b.*\b(repository|repo|project|codebase)\b/i,
    /\b(repository|repo|project|codebase)\b.*\b(explain|analyze|examine|explore|understand|describe)\b/i,
    /explain this repository|analyze this project|examine this codebase/i,
    // File search operations
    /\b(search|find|grep|locate|look for)\b.*\b(in files|within files|through files|files for|file for)\b/i,
    /search files|find in files|grep files|locate files/i,
    // File paths (Unix and Windows)
    /\/[A-Za-z0-9_\-\.\/~]+/,  // Unix/Mac file paths
    /[A-Z]:\\[A-Za-z0-9_\-\\.\\]+/,  // Windows file paths
    /~\/[A-Za-z0-9_\-\.\/]+/,  // Home directory paths
    // Math calculations
    /\b(calculate|compute|solve|evaluate|math|mathematical|arithmetic|formula|equation)\b/i,
    /\b(add|subtract|multiply|divide|sum|difference|product|quotient)\b/i,
    /\b(\d+\s*[\+\-\*\/]\s*\d+|\d+\s*[\+\-\*\/]|\d+\s*percent|percentage|%)\b/i,
  ];

  private readonly REPOSITORY_PATTERNS = [
    /\b(repository|repo|project|codebase|code base)\b/i,
    /\b(explain|analyze|examine|explore|understand|describe|summarize|overview)\b.*\b(repository|repo|project|codebase)\b/i,
    /\b(repository|repo|project|codebase)\b.*\b(explain|analyze|examine|explore|understand|describe|summarize|overview)\b/i,
    /explain this repository|analyze this project|examine this codebase|what is this project/i,
    /\/[A-Za-z0-9_\-\.\/~]*\/(src|lib|app|components|pages|modules|packages)\b/i, // Common directory structures
    /\/[A-Za-z0-9_\-\.\/~]*\/(package\.json|requirements\.txt|Cargo\.toml|go\.mod|pom\.xml)\b/i, // Package files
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

  private needsFileOperations(text: string): boolean {
    return this.FILE_OPERATION_PATTERNS.some(pattern => pattern.test(text));
  }

  private needsRepositoryAnalysis(text: string): boolean {
    return this.REPOSITORY_PATTERNS.some(pattern => pattern.test(text));
  }

  private needsScreenshot(text: string): boolean {
    for (let i = 0; i < this.SCREENSHOT_PATTERNS.length; i++) {
      const pattern = this.SCREENSHOT_PATTERNS[i];
      if (pattern.test(text)) {
        console.log(`🔍 [DEBUG] ✅ Screenshot TRIGGERED`);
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
      needsFileOperations: boolean;
      needsRepositoryAnalysis: boolean;
      needsScreenshot: boolean;
    };
  } {
    const analysis = {
      isQuestion: this.detectQuestion(questionText),
      needsThinking: this.needsSequentialThinking(questionText),
      needsWebSearch: this.needsWebSearch(questionText),
      needsResearch: this.needsResearch(questionText),
      needsFileOperations: this.needsFileOperations(questionText),
      needsRepositoryAnalysis: this.needsRepositoryAnalysis(questionText),
      needsScreenshot: this.needsScreenshot(questionText)
    };

    const shouldTrigger = analysis.isQuestion || analysis.needsThinking || 
                         analysis.needsWebSearch || analysis.needsResearch || 
                         analysis.needsFileOperations || analysis.needsRepositoryAnalysis ||
                         analysis.needsScreenshot;

    if (!shouldTrigger) {
      return {
        shouldTrigger: false,
        toolsToCall: [],
        analysis
      };
    }

    // Determine which tools to call - both MCP tools and NeuroLink built-in tools
    const toolsToCall = [];
    
    // MCP Tools for comprehensive analysis
    if (analysis.isQuestion || analysis.needsThinking || analysis.needsRepositoryAnalysis) {
      toolsToCall.push('sequentialthinking');
    }
    
    // Screenshot tool takes priority over visit_page for screenshot requests
    if (analysis.needsScreenshot) {
      toolsToCall.push('take_screenshot');
    } else if (analysis.needsWebSearch || analysis.needsRepositoryAnalysis) {
      toolsToCall.push('visit_page');
    }
    
    if (analysis.needsResearch || analysis.needsRepositoryAnalysis) {
      toolsToCall.push('deep-research');
    }
    
    // NeuroLink Built-in Tools based on file/directory operations
    if (analysis.needsFileOperations || analysis.needsRepositoryAnalysis) {
      // Check if this is a repository/directory analysis request
      if (analysis.needsRepositoryAnalysis || 
          /\b(repository|repo|project|codebase|directory|folder)\b/i.test(questionText)) {
        // For repositories/directories: use listDirectory first, then readFile for key files
        toolsToCall.push('listDirectory');
        toolsToCall.push('readFile');
      } else {
        // Check specific operation types for individual files
        const isWriteOperation = /\b(write|create|save|generate|make|build|output|export)\b.*\b(file|document|text|code|script|data|content)\b/i.test(questionText) ||
                                /\b(file|document|text|code|script|data|content)\b.*\b(write|create|save|generate|make|build|output|export)\b/i.test(questionText) ||
                                /write to file|create file|save file|generate file/i.test(questionText);
        
        const isReadOperation = /\b(read|open|view|show|display|examine|analyze|check|look at|inspect)\b.*\b(file|document|text|code|script|data|content)\b/i.test(questionText) ||
                               /\b(file|document|text|code|script|data|content)\b.*\b(read|open|view|show|display|examine|analyze|check|look at|inspect)\b/i.test(questionText) ||
                               /read this file|open this file|view this file|show this file/i.test(questionText);
        
        if (isWriteOperation) {
          toolsToCall.push('writeFile');
        }
        if (isReadOperation) {
          toolsToCall.push('readFile');
        }
        
        // If no specific operation detected but file paths exist, default to readFile
        if (!isWriteOperation && !isReadOperation && (/\/[A-Za-z0-9_\-\.\/~]+/.test(questionText) || /[A-Z]:\\[A-Za-z0-9_\-\\.\\]+/.test(questionText))) {
          toolsToCall.push('readFile');
        }
      }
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

// Function to check if text contains a URL
function isURL(text: string): boolean {
  return /^https?:\/\//.test(text) || /^www\./.test(text) || /https?:\/\//.test(text);
}

// Function to extract URL from user question
function extractURLFromQuestion(question: string): string | null {
  // Match full URLs with protocols
  const fullURL = question.match(/https?:\/\/[^\s]+/);
  if (fullURL) return fullURL[0];
  
  // Match www URLs without protocol
  const wwwURL = question.match(/www\.[^\s]+/);
  if (wwwURL) return `https://${wwwURL[0]}`;
  
  return null;
}

// Function to extract file path from user question (excluding URLs)
function extractFilePathFromQuestion(question: string): string | null {
  // Skip if this is a URL
  if (isURL(question)) return null;
  
  // Extract Unix/Windows file paths from user input
  const unixPath = question.match(/\/[\w\-\.\/~]+/);
  const windowsPath = question.match(/[A-Z]:\\[\w\-\\.\\]+/);
  const relativePath = question.match(/[\w\-\.]+\.[\w]+/);
  
  if (unixPath) return unixPath[0];
  if (windowsPath) return windowsPath[0];
  if (relativePath) return relativePath[0];
  
  return null;
}

// Function to extract content for file writing from user question
function extractContentFromQuestion(question: string): string | null {
  // Pattern 1: Content in quotes - "write 'content' to file"
  const quotedContent = question.match(/['"`]([^'"`]+)['"`]/);
  if (quotedContent) return quotedContent[1];
  
  // Pattern 2: Content after "with content:" or "content:"
  const contentAfterColon = question.match(/(?:with\s+)?content:\s*(.+)/i);
  if (contentAfterColon) return contentAfterColon[1].trim();
  
  // Pattern 3: JSON content in braces
  const jsonContent = question.match(/\{[^}]+\}/);
  if (jsonContent) return jsonContent[0];
  
  // Pattern 4: Content after "write" and before "to"
  const writeToPatter = question.match(/write\s+(.+?)\s+to/i);
  if (writeToPatter) return writeToPatter[1].trim().replace(/^['"`]|['"`]$/g, '');
  
  // Pattern 5: Content after "create file with"
  const createWithPattern = question.match(/create\s+(?:file\s+)?(?:[\w\-\.]+\s+)?with\s+(.+)/i);
  if (createWithPattern) return createWithPattern[1].trim();
  
  return null;
}

// Function to intelligently detect whether a path is a file or directory
async function detectPathType(neurolink: any, path: string): Promise<'file' | 'directory' | 'unknown'> {
  // Try listDirectory first (more likely to succeed for directories without reading content)
  try {
    console.log(`🔍 [DETECT] Testing if ${path} is a directory...`);
    const dirResult = await neurolink.executeTool('listDirectory', { path });
    
    // Check if the result indicates success (not an error)
    if (dirResult && typeof dirResult === 'object') {
      if (dirResult.data && dirResult.data.error && dirResult.data.error.includes('ENOTDIR')) {
        console.log(`🔍 [DETECT] ${path} is not a directory (ENOTDIR detected)`);
        // Fall through to try readFile
      } else {
        console.log(`✅ [DETECT] ${path} is a directory`);
        return 'directory';
      }
    } else if (typeof dirResult === 'string' && !dirResult.toLowerCase().includes('error')) {
      console.log(`✅ [DETECT] ${path} is a directory`);
      return 'directory';
    }
  } catch (dirError: any) {
    console.log(`🔍 [DETECT] listDirectory failed: ${dirError?.message || dirError}`);
  }
  
  // Try readFile for files
  try {
    console.log(`🔍 [DETECT] Testing if ${path} is a file...`);
    const fileResult = await neurolink.executeTool('readFile', { path });
    
    // Check if the result indicates success (not an EISDIR error)
    if (fileResult && typeof fileResult === 'object') {
      if (fileResult.data && fileResult.data.error && fileResult.data.error.includes('EISDIR')) {
        console.log(`🔍 [DETECT] ${path} is not a file (EISDIR detected)`);
        return 'unknown';
      } else {
        console.log(`✅ [DETECT] ${path} is a file`);
        return 'file';
      }
    } else if (typeof fileResult === 'string' && !fileResult.toLowerCase().includes('error')) {
      console.log(`✅ [DETECT] ${path} is a file`);
      return 'file';
    }
  } catch (fileError: any) {
    console.log(`🔍 [DETECT] readFile failed: ${fileError?.message || fileError}`);
  }
  
  console.log(`❓ [DETECT] Could not determine type of ${path}`);
  return 'unknown';
}

// Function to directly execute NeuroLink tools before AI processing
async function executeToolsDirectly(neurolink: any, questionAnalysis: any, userQuestion: string): Promise<{
  fileContent?: string;
  directoryListing?: string;
  filePath?: string;
  toolsExecuted: string[];
}> {
  const result: {
    fileContent?: string;
    directoryListing?: string;
    filePath?: string;
    toolsExecuted: string[];
  } = {
    toolsExecuted: []
  };
  
  const targetPath = extractFilePathFromQuestion(userQuestion);
  const targetURL = extractURLFromQuestion(userQuestion);
  
  // Check if this is a URL request - determine which tool to use based on analysis
  if (targetURL) {
    console.log(`\n🌐 [SMART] URL detected: ${targetURL}`);
    
    // Check if screenshot was requested
    if (questionAnalysis.toolsToCall.includes('take_screenshot')) {
      console.log(`📸 [SMART] Using take_screenshot tool for visual capture`);
      
      try {
        console.log(`🔧 [DIRECT] Executing take_screenshot tool for: ${targetURL}`);
        
        const screenshotResult = await neurolink.executeTool('take_screenshot', { 
          url: targetURL 
        });
        
        console.log(`🔍 [DEBUG] Screenshot result type: ${typeof screenshotResult}`);
        console.log(`🔍 [DEBUG] Screenshot result keys: ${Object.keys(screenshotResult || {}).join(', ')}`);
        
        // Handle screenshot result
        let screenshotContent: string;
        if (typeof screenshotResult === 'string') {
          screenshotContent = screenshotResult;
        } else if (screenshotResult && typeof screenshotResult === 'object') {
          // Handle screenshot response format
          if (screenshotResult.success) {
            screenshotContent = `Screenshot captured successfully from ${targetURL}`;
            if (screenshotResult.filename) {
              screenshotContent += `\nScreenshot saved as: ${screenshotResult.filename}`;
            }
            if (screenshotResult.path) {
              screenshotContent += `\nScreenshot path: ${screenshotResult.path}`;
            }
          } else if (screenshotResult.error) {
            screenshotContent = `Screenshot failed: ${screenshotResult.error}`;
          } else {
            screenshotContent = JSON.stringify(screenshotResult, null, 2);
          }
        } else {
          screenshotContent = String(screenshotResult || 'No screenshot result received');
        }
        
        result.fileContent = screenshotContent;
        result.filePath = targetURL;
        result.toolsExecuted.push('take_screenshot');
        
        console.log(`✅ [DIRECT] take_screenshot executed successfully`);
        console.log(`📸 [DEBUG] Screenshot result: ${screenshotContent.substring(0, 200)}...`);
        
      } catch (error: any) {
        console.log(`❌ [DIRECT] take_screenshot failed: ${error?.message || error}`);
      }
      
      return result; // Return early for screenshot processing
    } else {
      // Use visit_page for content analysis
      console.log(`🔧 [SMART] Using visit_page tool for web content analysis`);
      
      try {
        console.log(`🔧 [DIRECT] Executing visit_page tool for: ${targetURL}`);
        
        const urlResult = await neurolink.executeTool('visit_page', { 
          url: targetURL 
        });
      
      console.log(`🔍 [DEBUG] URL result type: ${typeof urlResult}`);
      console.log(`🔍 [DEBUG] URL result keys: ${Object.keys(urlResult || {}).join(', ')}`);
      
      // Extract web page content with proper error handling
      let webContent: string;
      
      if (typeof urlResult === 'string') {
        webContent = urlResult;
      } else if (urlResult && typeof urlResult === 'object') {
        // Handle visit_page response format: { content: "...", isError: boolean }
        if (urlResult.isError) {
          // Properly extract error message from object
          let errorMessage = 'Unknown error occurred';
          
          if (urlResult.error) {
            if (typeof urlResult.error === 'string') {
              errorMessage = urlResult.error;
            } else if (typeof urlResult.error === 'object') {
              errorMessage = JSON.stringify(urlResult.error, null, 2);
            } else {
              errorMessage = String(urlResult.error);
            }
          } else if (urlResult.content) {
            if (typeof urlResult.content === 'string') {
              errorMessage = urlResult.content;
            } else if (typeof urlResult.content === 'object') {
              // Extract meaningful info from error object
              if (urlResult.content.message) {
                errorMessage = urlResult.content.message;
              } else if (urlResult.content.error) {
                errorMessage = urlResult.content.error;
              } else if (urlResult.content.code) {
                errorMessage = `Error code: ${urlResult.content.code}`;
              } else {
                errorMessage = JSON.stringify(urlResult.content, null, 2);
              }
            } else {
              errorMessage = String(urlResult.content);
            }
          }
          
          webContent = `Error fetching page: ${errorMessage}`;
          console.log(`❌ [DIRECT] visit_page returned error: ${errorMessage}`);
        } else if (urlResult.content) {
          // Handle nested content object structure
          console.log(`🔍 [DEBUG] urlResult.content type: ${typeof urlResult.content}`);
          console.log(`🔍 [DEBUG] urlResult.content keys: ${typeof urlResult.content === 'object' ? Object.keys(urlResult.content).join(', ') : 'N/A'}`);
          
          if (typeof urlResult.content === 'string') {
            webContent = urlResult.content;
          } else if (typeof urlResult.content === 'object' && urlResult.content !== null) {
            // Debug the actual structure
            console.log(`🔍 [DEBUG] urlResult.content preview: ${JSON.stringify(urlResult.content, null, 2).substring(0, 500)}...`);
            
            // Extract actual content from nested object with comprehensive property checking
            const contentObj = urlResult.content;
            
            // Check each property individually and log what we find
            console.log(`🔍 [DEBUG] contentObj.text: ${typeof contentObj.text} = ${String(contentObj.text || 'undefined').substring(0, 100)}`);
            console.log(`🔍 [DEBUG] contentObj.content: ${typeof contentObj.content} = ${String(contentObj.content || 'undefined').substring(0, 100)}`);
            console.log(`🔍 [DEBUG] contentObj.html: ${typeof contentObj.html} = ${String(contentObj.html || 'undefined').substring(0, 100)}`);
            console.log(`🔍 [DEBUG] contentObj.body: ${typeof contentObj.body} = ${String(contentObj.body || 'undefined').substring(0, 100)}`);
            
            // Try to extract content step by step with type checking
            let extractedContent: any = null;
            
            if (contentObj.text && typeof contentObj.text === 'string') {
              extractedContent = contentObj.text;
              console.log(`✅ [DEBUG] Using contentObj.text (${extractedContent.length} chars)`);
            } else if (contentObj.content && typeof contentObj.content === 'string') {
              extractedContent = contentObj.content;
              console.log(`✅ [DEBUG] Using contentObj.content (${extractedContent.length} chars)`);
            } else if (contentObj.html && typeof contentObj.html === 'string') {
              extractedContent = contentObj.html;
              console.log(`✅ [DEBUG] Using contentObj.html (${extractedContent.length} chars)`);
            } else if (contentObj.body && typeof contentObj.body === 'string') {
              extractedContent = contentObj.body;
              console.log(`✅ [DEBUG] Using contentObj.body (${extractedContent.length} chars)`);
            } else if (contentObj.data && typeof contentObj.data === 'string') {
              extractedContent = contentObj.data;
              console.log(`✅ [DEBUG] Using contentObj.data (${extractedContent.length} chars)`);
            } else {
              // If nothing worked, try to stringify the whole object but in a smarter way
              console.log(`⚠️ [DEBUG] No string properties found, analyzing object structure...`);
              
              // Check if any properties are objects that might contain the content
              if (contentObj.content && typeof contentObj.content === 'object') {
                console.log(`🔍 [DEBUG] contentObj.content is object with keys: ${Object.keys(contentObj.content).join(', ')}`);
                const nestedContent = contentObj.content;
                extractedContent = nestedContent.text || nestedContent.content || nestedContent.html || nestedContent.body || JSON.stringify(nestedContent, null, 2);
              } else if (contentObj.data && typeof contentObj.data === 'object') {
                console.log(`🔍 [DEBUG] contentObj.data is object with keys: ${Object.keys(contentObj.data).join(', ')}`);
                const nestedData = contentObj.data;
                extractedContent = nestedData.text || nestedData.content || nestedData.html || nestedData.body || JSON.stringify(nestedData, null, 2);
              } else {
                console.log(`⚠️ [DEBUG] Falling back to full JSON stringify`);
                extractedContent = JSON.stringify(contentObj, null, 2);
              }
            }
            
            // Final safety check - ensure we have a string
            webContent = String(extractedContent || 'No content extracted');
            console.log(`🔍 [DEBUG] Final webContent type: ${typeof webContent}, length: ${webContent.length}`);
            
            // Additional check: if content looks like JSON array/object, try to parse and extract actual content
            if (webContent.startsWith('[') || webContent.startsWith('{')) {
              console.log(`🔍 [DEBUG] Content appears to be JSON, attempting to parse...`);
              try {
                let parsedContent = JSON.parse(webContent);
                console.log(`🔍 [DEBUG] Parsed JSON successfully, type: ${typeof parsedContent}`);
                
                // Handle array format: [{"type": "text", "text": "..."}]
                if (Array.isArray(parsedContent) && parsedContent.length > 0) {
                  console.log(`🔍 [DEBUG] Found JSON array with ${parsedContent.length} items`);
                  const firstItem = parsedContent[0];
                  if (firstItem.text) {
                    console.log(`🔍 [DEBUG] Found text field in array item`);
                    // Check if the text field is itself JSON
                    if (typeof firstItem.text === 'string' && (firstItem.text.startsWith('{') || firstItem.text.startsWith('['))) {
                      console.log(`🔍 [DEBUG] Text field appears to be nested JSON, parsing...`);
                      try {
                        const nestedParsed = JSON.parse(firstItem.text);
                        if (nestedParsed.content) {
                          webContent = nestedParsed.content;
                          console.log(`✅ [DEBUG] Extracted actual content from nested JSON (${webContent.length} chars)`);
                        } else {
                          webContent = firstItem.text;
                          console.log(`✅ [DEBUG] Using text field directly (${webContent.length} chars)`);
                        }
                      } catch (nestedError) {
                        webContent = firstItem.text;
                        console.log(`✅ [DEBUG] Using text field as-is (${webContent.length} chars)`);
                      }
                    } else {
                      webContent = firstItem.text;
                      console.log(`✅ [DEBUG] Using text field directly (${webContent.length} chars)`);
                    }
                  }
                } 
                // Handle direct object format: {"url": "...", "title": "...", "content": "..."}
                else if (typeof parsedContent === 'object' && parsedContent.content) {
                  console.log(`🔍 [DEBUG] Found direct content field in JSON object`);
                  webContent = parsedContent.content;
                  console.log(`✅ [DEBUG] Extracted content field (${webContent.length} chars)`);
                }
                
              } catch (parseError) {
                console.log(`⚠️ [DEBUG] JSON parsing failed, using content as-is: ${parseError}`);
              }
            }
            
            console.log(`🔍 [DEBUG] Final processed webContent length: ${webContent.length}`);
          } else {
            webContent = String(urlResult.content);
          }
        } else if (urlResult.data && typeof urlResult.data === 'object') {
          // Fallback: nested data structure
          webContent = String(urlResult.data.content || 
                     urlResult.data.text || 
                     urlResult.data.html ||
                     JSON.stringify(urlResult.data, null, 2));
        } else if (typeof urlResult.data === 'string') {
          webContent = urlResult.data;
        } else {
          // Last resort: try other common properties
          webContent = String(urlResult.text ||
                     urlResult.html ||
                     urlResult.body ||
                     JSON.stringify(urlResult, null, 2));
        }
      } else {
        webContent = String(urlResult || 'No content received');
      }
      
      // Ensure webContent is always a string
      if (typeof webContent !== 'string') {
        console.log(`⚠️ [DIRECT] webContent is not a string (${typeof webContent}), converting...`);
        webContent = JSON.stringify(webContent, null, 2);
      }
      
      result.fileContent = webContent; // Store web content as file content for processing
      result.filePath = targetURL;
      result.toolsExecuted.push('visit_page');
      
        console.log(`✅ [DIRECT] visit_page executed successfully (${webContent.length} chars)`);
        
        // Safe preview with proper error checking
        if (webContent && typeof webContent === 'string' && webContent.length > 0) {
          const previewLength = Math.min(200, webContent.length);
          console.log(`🌐 [DEBUG] Web content preview: ${webContent.substring(0, previewLength)}...`);
        } else {
          console.log(`🌐 [DEBUG] Web content is empty or invalid`);
        }
        
      } catch (error: any) {
        console.log(`❌ [DIRECT] visit_page failed: ${error?.message || error}`);
      }
      
      return result; // Return early for URL processing
    }
  }
  
  // Intelligent path detection for local files/directories - automatically determine if path is file or directory
  let pathType: 'file' | 'directory' | 'unknown' = 'unknown';
  if (targetPath) {
    console.log(`\n🔍 [SMART] Detecting path type for: ${targetPath}`);
    pathType = await detectPathType(neurolink, targetPath);
    console.log(`✅ [SMART] Path detected as: ${pathType.toUpperCase()}`);
  }
  
  // Execute appropriate tool based on detected path type
  if (pathType === 'directory' && targetPath) {
    // For directories: use listDirectory for repository analysis
    console.log(`📁 [SMART] Using directory analysis for repository`);
    
    try {
      console.log(`🔧 [DIRECT] Executing listDirectory tool for: ${targetPath}`);
      
      const directoryResult = await neurolink.executeTool('listDirectory', { 
        path: targetPath 
      });
      
      console.log(`🔍 [DEBUG] Directory result type: ${typeof directoryResult}`);
      console.log(`🔍 [DEBUG] Directory result keys: ${Object.keys(directoryResult || {}).join(', ')}`);
      
      // Extract directory listing content
      let directoryContent: string;
      if (typeof directoryResult === 'string') {
        directoryContent = directoryResult;
      } else if (directoryResult && typeof directoryResult === 'object') {
        if (directoryResult.data && typeof directoryResult.data === 'object') {
          directoryContent = directoryResult.data.content || 
                           directoryResult.data.text || 
                           directoryResult.data.listing ||
                           JSON.stringify(directoryResult.data, null, 2);
        } else if (typeof directoryResult.data === 'string') {
          directoryContent = directoryResult.data;
        } else {
          directoryContent = directoryResult.content || 
                           directoryResult.listing ||
                           JSON.stringify(directoryResult, null, 2);
        }
      } else {
        directoryContent = String(directoryResult);
      }
      
      result.directoryListing = directoryContent;
      result.toolsExecuted.push('listDirectory');
      
      console.log(`✅ [DIRECT] listDirectory executed successfully (${directoryContent.length} chars)`);
      console.log(`📁 [DEBUG] Directory content preview: ${directoryContent.substring(0, 200)}...`);
      
    } catch (error: any) {
      console.log(`❌ [DIRECT] listDirectory failed: ${error?.message || error}`);
    }
  } else if (pathType === 'file' && targetPath) {
    // For files: use readFile for content analysis
    console.log(`📄 [SMART] Using file analysis for individual file`);
    
    try {
      console.log(`🔧 [DIRECT] Executing readFile tool for: ${targetPath}`);
      
      const fileResult = await neurolink.executeTool('readFile', { 
        path: targetPath 
      });
      
      console.log(`🔍 [DEBUG] Raw fileResult type: ${typeof fileResult}`);
      console.log(`🔍 [DEBUG] Raw fileResult keys: ${Object.keys(fileResult || {}).join(', ')}`);
      
      // Properly extract file content from response
      let extractedContent: string;
      
      if (typeof fileResult === 'string') {
        extractedContent = fileResult;
      } else if (fileResult && typeof fileResult === 'object') {
        // Debug the data property specifically
        console.log(`🔍 [DEBUG] fileResult.data type: ${typeof fileResult.data}`);
        console.log(`🔍 [DEBUG] fileResult.data keys: ${fileResult.data ? Object.keys(fileResult.data).join(', ') : 'null/undefined'}`);
        
        // Handle nested data structure
        if (fileResult.data && typeof fileResult.data === 'object') {
          // Try common nested properties for file content
          extractedContent = fileResult.data.content || 
                           fileResult.data.text || 
                           fileResult.data.data || 
                           fileResult.data.result ||
                           fileResult.data.value ||
                           JSON.stringify(fileResult.data, null, 2);
        } else if (typeof fileResult.data === 'string') {
          extractedContent = fileResult.data;
        } else {
          // Fallback to other top-level properties
          extractedContent = fileResult.content || 
                           fileResult.text || 
                           fileResult.result ||
                           JSON.stringify(fileResult, null, 2);
        }
      } else {
        extractedContent = String(fileResult);
      }
      
      result.fileContent = extractedContent;
      result.filePath = targetPath;
      result.toolsExecuted.push('readFile');
      
      console.log(`✅ [DIRECT] readFile executed successfully (${result.fileContent?.length || 0} chars)`);
      
      // Safe substring with proper checking
      if (result.fileContent && typeof result.fileContent === 'string') {
        console.log(`📄 [DEBUG] Content preview: ${result.fileContent.substring(0, 100)}...`);
      } else {
        console.log(`📄 [DEBUG] Content is not a string: ${typeof result.fileContent}`);
      }
      
    } catch (error: any) {
      console.log(`❌ [DIRECT] readFile failed: ${error?.message || error}`);
    }
  }
  
  // Legacy fallback for when tools are explicitly requested but no intelligent detection
  if (questionAnalysis.toolsToCall.includes('listDirectory') && targetPath && pathType === 'unknown') {
    try {
      console.log(`🔧 [DIRECT] Executing listDirectory tool for: ${targetPath}`);
      
      const directoryResult = await neurolink.executeTool('listDirectory', { 
        path: targetPath 
      });
      
      console.log(`🔍 [DEBUG] Directory result type: ${typeof directoryResult}`);
      console.log(`🔍 [DEBUG] Directory result keys: ${Object.keys(directoryResult || {}).join(', ')}`);
      
      // Extract directory listing content
      let directoryContent: string;
      if (typeof directoryResult === 'string') {
        directoryContent = directoryResult;
      } else if (directoryResult && typeof directoryResult === 'object') {
        if (directoryResult.data && typeof directoryResult.data === 'object') {
          directoryContent = directoryResult.data.content || 
                           directoryResult.data.text || 
                           directoryResult.data.listing ||
                           JSON.stringify(directoryResult.data, null, 2);
        } else if (typeof directoryResult.data === 'string') {
          directoryContent = directoryResult.data;
        } else {
          directoryContent = directoryResult.content || 
                           directoryResult.listing ||
                           JSON.stringify(directoryResult, null, 2);
        }
      } else {
        directoryContent = String(directoryResult);
      }
      
      result.directoryListing = directoryContent;
      result.toolsExecuted.push('listDirectory');
      
      console.log(`✅ [DIRECT] listDirectory executed successfully (${directoryContent.length} chars)`);
      console.log(`📁 [DEBUG] Directory content preview: ${directoryContent.substring(0, 200)}...`);
      
    } catch (error: any) {
      console.log(`❌ [DIRECT] listDirectory failed: ${error?.message || error}`);
    }
  }
  
  // Execute readFile tool for specific files or fallback from directory errors
  if (questionAnalysis.toolsToCall.includes('readFile') && targetPath) {
    try {
      console.log(`🔧 [DIRECT] Executing readFile tool for: ${targetPath}`);
      
      // Direct NeuroLink tool execution
      const fileResult = await neurolink.executeTool('readFile', { 
        path: targetPath 
      });
      
      console.log(`🔍 [DEBUG] Raw fileResult type: ${typeof fileResult}`);
      console.log(`🔍 [DEBUG] Raw fileResult keys: ${Object.keys(fileResult || {}).join(', ')}`);
      
      // Check if this is an EISDIR error - if so, the directory listing should handle it
      if (fileResult && typeof fileResult === 'object' && fileResult.data && 
          fileResult.data.error && fileResult.data.error.includes('EISDIR')) {
        console.log(`ℹ️ [DIRECT] readFile detected directory - using listDirectory results instead`);
        // Don't add readFile to executed tools since it failed appropriately
        return result;
      }
      
      // Properly extract file content from response
      let extractedContent: string;
      
      if (typeof fileResult === 'string') {
        extractedContent = fileResult;
      } else if (fileResult && typeof fileResult === 'object') {
        // Debug the data property specifically
        console.log(`🔍 [DEBUG] fileResult.data type: ${typeof fileResult.data}`);
        console.log(`🔍 [DEBUG] fileResult.data keys: ${fileResult.data ? Object.keys(fileResult.data).join(', ') : 'null/undefined'}`);
        
        // Handle nested data structure
        if (fileResult.data && typeof fileResult.data === 'object') {
          // Try common nested properties for file content
          extractedContent = fileResult.data.content || 
                           fileResult.data.text || 
                           fileResult.data.data || 
                           fileResult.data.result ||
                           fileResult.data.value ||
                           JSON.stringify(fileResult.data, null, 2);
        } else if (typeof fileResult.data === 'string') {
          extractedContent = fileResult.data;
        } else {
          // Fallback to other top-level properties
          extractedContent = fileResult.content || 
                           fileResult.text || 
                           fileResult.result ||
                           JSON.stringify(fileResult, null, 2);
        }
      } else {
        extractedContent = String(fileResult);
      }
      
      result.fileContent = extractedContent;
      result.filePath = targetPath;
      result.toolsExecuted.push('readFile');
      
      console.log(`✅ [DIRECT] readFile executed successfully (${result.fileContent?.length || 0} chars)`);
      
      // Safe substring with proper checking
      if (result.fileContent && typeof result.fileContent === 'string') {
        console.log(`📄 [DEBUG] Content preview: ${result.fileContent.substring(0, 100)}...`);
      } else {
        console.log(`📄 [DEBUG] Content is not a string: ${typeof result.fileContent}`);
      }
      
    } catch (error: any) {
      console.log(`❌ [DIRECT] readFile failed: ${error?.message || error}`);
    }
  }
  
  // Execute writeFile tool for file creation/modification
  if (questionAnalysis.toolsToCall.includes('writeFile')) {
    const filePath = extractFilePathFromQuestion(userQuestion);
    const content = extractContentFromQuestion(userQuestion);
    
    if (filePath && content) {
      try {
        console.log(`🔧 [DIRECT] Executing writeFile tool for: ${filePath}`);
        console.log(`📝 [DIRECT] Content to write (${content.length} chars): ${content.substring(0, 100)}...`);
        
        // Direct NeuroLink tool execution
        const writeResult = await neurolink.executeTool('writeFile', { 
          path: filePath,
          content: content
        });
        
        console.log(`🔍 [DEBUG] writeFile result type: ${typeof writeResult}`);
        console.log(`🔍 [DEBUG] writeFile result keys: ${Object.keys(writeResult || {}).join(', ')}`);
        
        // Check if write was successful
        let writeSuccess = false;
        if (writeResult && typeof writeResult === 'object') {
          // Check for success indicators in the response
          writeSuccess = writeResult.success === true || 
                        (writeResult.data && writeResult.data.success === true) ||
                        !writeResult.error;
        } else if (typeof writeResult === 'string') {
          writeSuccess = !writeResult.toLowerCase().includes('error');
        }
        
        if (writeSuccess) {
          result.toolsExecuted.push('writeFile');
          console.log(`✅ [DIRECT] writeFile executed successfully - file created/modified: ${filePath}`);
          
          // Update result with write operation details
          result.filePath = filePath;
          result.fileContent = `File written successfully with ${content.length} characters.`;
        } else {
          console.log(`❌ [DIRECT] writeFile failed - check permissions and path: ${filePath}`);
        }
        
      } catch (error: any) {
        console.log(`❌ [DIRECT] writeFile failed: ${error?.message || error}`);
      }
    } else {
      console.log(`⚠️ [DIRECT] writeFile skipped - missing file path or content`);
      console.log(`  File path: ${filePath || 'not found'}`);
      console.log(`  Content: ${content ? `${content.length} chars` : 'not found'}`);
    }
  }
  
  return result;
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
    'visit_page': 'Web Page Analyzer',
    'take_screenshot': 'Screenshot Capture Tool'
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
    
    // Execute NeuroLink tools directly if needed
    if (questionAnalysis.shouldTrigger && questionAnalysis.toolsToCall.some(tool => ['readFile', 'writeFile', 'listDirectory', 'searchFiles', 'calculateMath'].includes(tool))) {
      console.log(`\n▶️ [START] Step 1: Executing NeuroLink tools directly...`);
      
      const directToolResults = await executeToolsDirectly(neurolink, questionAnalysis, userQuestion);
      
      if (directToolResults.toolsExecuted.length > 0) {
        console.log(`✅ [DIRECT] Executed ${directToolResults.toolsExecuted.length} tools: ${directToolResults.toolsExecuted.join(', ')}`);
        
        // Handle file/repository operations based on custom format preference
        if (directToolResults.directoryListing || directToolResults.fileContent) {
          if (useCustomFormat) {
            // For custom format: integrate file content into the existing custom template
            const fileDataContext = directToolResults.directoryListing 
              ? `REPOSITORY STRUCTURE DATA:\n\`\`\`\n${directToolResults.directoryListing}\n\`\`\`\n\n` 
              : `FILE CONTENT DATA from ${directToolResults.filePath}:\n\`\`\`\n${directToolResults.fileContent}\n\`\`\`\n\n`;
            
            // Prepend file data to custom template but preserve the template format
            instruction = fileDataContext + instruction;
            console.log(`📄 [DIRECT] File data added to custom template (${useCustomFormat ? 'CUSTOM FORMAT PRESERVED' : 'default format'})`);
          } else {
            // For default format: use the comprehensive analysis formats
            if (directToolResults.directoryListing) {
              const repositoryAnalysisSection = `📁 COMPREHENSIVE REPOSITORY DOCUMENTATION for ${directToolResults.filePath || 'the requested path'}:

\`\`\`
${directToolResults.directoryListing}
\`\`\`

Please create detailed, comprehensive documentation based on the repository structure above. This should be publication-ready documentation suitable for developers, technical leads, and project stakeholders:

# 📚 **COMPREHENSIVE PROJECT DOCUMENTATION**

## 🎯 **1. Executive Summary & Project Overview**
- **Project Name & Version**: Identify project name and current version
- **Purpose & Mission**: Detailed description of what this project accomplishes
- **Target Audience**: Who this project is built for (developers, end-users, enterprises)
- **Key Value Propositions**: Primary benefits and unique selling points
- **Project Scope**: What's included and what's not in scope
- **Development Stage**: Alpha, Beta, Production, Maintenance phase assessment
- **License & Legal**: License type, copyright, usage restrictions

## 🏗️ **2. Architecture & Technical Design**

### **2.1 System Architecture**
- **Overall Architecture Pattern**: Monolith, Microservices, Serverless, etc.
- **Layer Structure**: Presentation, Business Logic, Data Access layers
- **Design Patterns**: MVC, Repository, Factory, Observer patterns used
- **Module Dependencies**: How components interact and depend on each other
- **Data Flow**: How information moves through the system
- **API Design**: RESTful, GraphQL, RPC patterns and endpoints

### **2.2 Directory Structure Deep Dive**
- **Root Level Organization**: Purpose of each top-level directory
- **Source Code Structure**: Detailed breakdown of src/, lib/, app/ directories
- **Configuration Management**: Where and how configurations are stored
- **Asset Organization**: Static files, images, styles organization
- **Documentation Structure**: README files, docs/ folder analysis

### **2.3 File Organization Patterns**
- **Naming Conventions**: File and directory naming standards
- **Code Organization**: How modules, classes, functions are structured
- **Import/Export Patterns**: Module dependency management
- **Configuration Files**: Purpose and content of each config file

## 🛠️ **3. Technology Stack & Dependencies**

### **3.1 Core Technologies**
- **Programming Languages**: Versions, specific features used
- **Runtime Environment**: Node.js, Python version, JVM details
- **Framework Analysis**: React, Angular, Django, Spring Boot versions and configurations
- **Database Technologies**: SQL/NoSQL databases, ORMs, connection pooling

### **3.2 Dependency Analysis**
- **Production Dependencies**: Critical libraries and their purposes
- **Development Dependencies**: Tools for building, testing, linting
- **Peer Dependencies**: Required external dependencies
- **Dependency Vulnerabilities**: Security analysis of dependencies
- **Version Compatibility**: Compatibility matrix and upgrade paths

### **3.3 Build & Development Tools**
- **Build System**: Webpack, Vite, Gradle, Maven configurations
- **Package Management**: npm, yarn, pip, composer setup
- **Task Runners**: Scripts available in package.json or Makefile
- **Code Quality Tools**: ESLint, Prettier, SonarQube configurations
- **Testing Frameworks**: Jest, Mocha, PyTest, JUnit setup

## 📋 **4. Detailed File & Component Analysis**

### **4.1 Configuration Files Deep Dive**
- **Package.json/Requirements.txt**: Dependencies, scripts, metadata analysis
- **Environment Files**: .env, config files, their purposes and values
- **Build Configurations**: Webpack.config.js, tsconfig.json, babel.config.js
- **CI/CD Files**: GitHub Actions, Jenkins, Docker files analysis
- **Database Configurations**: Connection strings, migration files

### **4.2 Source Code Analysis**
- **Entry Points**: Main application entry files and their responsibilities
- **Core Modules**: Primary business logic components
- **Utility Functions**: Helper libraries and shared utilities
- **API Endpoints**: Available routes, controllers, middleware
- **Models & Schemas**: Data structures, database models

### **4.3 Documentation Assessment**
- **README Quality**: Completeness, clarity, examples
- **Code Comments**: Inline documentation quality
- **API Documentation**: Swagger, JSDoc, or other API docs
- **Architecture Docs**: Technical design documents
- **User Guides**: End-user documentation availability

## 🧪 **5. Testing & Quality Assurance**

### **5.1 Test Coverage & Strategy**
- **Test Types**: Unit, Integration, E2E test presence
- **Test Framework**: Testing tools and configurations used
- **Coverage Metrics**: Estimated test coverage based on file structure
- **Test Organization**: How tests are organized and named
- **Mock/Fixture Strategy**: Test data and mocking approaches

### **5.2 Code Quality Analysis**
- **Linting Setup**: Code style enforcement tools
- **Code Complexity**: Assessment based on file structure and naming
- **Security Practices**: Security-related configurations and practices
- **Performance Considerations**: Optimization techniques visible in structure

## 🚀 **6. Development & Deployment Guide**

### **6.1 Detailed Setup Instructions**
- **Prerequisites**: System requirements, software dependencies
- **Installation Steps**: Step-by-step environment setup
- **Configuration Setup**: Environment variables, database setup
- **First Run**: Commands to get the application running
- **Verification Steps**: How to confirm successful setup

### **6.2 Development Workflow**
- **Development Commands**: Available npm scripts, make targets
- **Hot Reload**: Development server configuration
- **Debugging Setup**: Debugging tools and configurations
- **Code Standards**: Contribution guidelines and code review process
- **Git Workflow**: Branching strategy, commit conventions

### **6.3 Build & Deployment**
- **Build Process**: How to create production builds
- **Environment Management**: Different environment configurations
- **Deployment Options**: Various deployment strategies
- **Performance Optimization**: Production optimization techniques
- **Monitoring & Logging**: Observability setup

## 🔧 **7. Troubleshooting & Maintenance**

### **7.1 Common Issues**
- **Setup Problems**: Typical installation and configuration issues
- **Runtime Errors**: Common application errors and solutions
- **Performance Issues**: Performance bottlenecks and optimization
- **Dependency Conflicts**: Version compatibility problems

### **7.2 Maintenance Guidelines**
- **Update Procedures**: How to update dependencies safely
- **Backup Strategies**: Data and configuration backup procedures
- **Security Maintenance**: Security update procedures
- **Performance Monitoring**: Key metrics to monitor

## 📊 **8. Project Metrics & Assessment**

### **8.1 Codebase Metrics**
- **Project Size**: Estimated lines of code, file count
- **Complexity Assessment**: Project complexity evaluation
- **Technical Debt**: Potential areas needing refactoring
- **Maintainability Score**: Overall maintainability assessment

### **8.2 Development Maturity**
- **Documentation Completeness**: Documentation quality score
- **Testing Maturity**: Test coverage and quality assessment
- **CI/CD Maturity**: Automation and deployment pipeline assessment
- **Community & Support**: Community activity, issue tracking

## 🔐 **9. Security & Compliance**

### **9.1 Security Analysis**
- **Security Dependencies**: Security-related libraries and tools
- **Authentication & Authorization**: Security implementation approach
- **Data Protection**: Data handling and protection measures
- **Vulnerability Assessment**: Known security considerations

### **9.2 Compliance & Standards**
- **Industry Standards**: Compliance with relevant standards
- **Code Standards**: Adherence to coding best practices
- **Accessibility**: Web accessibility implementation
- **Privacy Considerations**: GDPR, privacy policy compliance

## 📈 **10. Future Roadmap & Recommendations**

### **10.1 Improvement Opportunities**
- **Architecture Enhancements**: Suggested architectural improvements
- **Technology Upgrades**: Recommended technology updates
- **Performance Optimizations**: Areas for performance improvement
- **Security Enhancements**: Security hardening recommendations

### **10.2 Scalability Considerations**
- **Horizontal Scaling**: Scaling strategies for growth
- **Performance Bottlenecks**: Potential scaling challenges
- **Infrastructure Requirements**: Future infrastructure needs
- **Migration Strategies**: Technology migration pathways

---

**Note: Provide specific, actionable insights based on the actual directory structure and files visible. Include code examples, configuration snippets, and concrete recommendations where applicable. This documentation should serve as a comprehensive technical guide for anyone working with this repository.**`;
              
              instruction = repositoryAnalysisSection;
              console.log(`📁 [DIRECT] Repository structure included in prompt (${directToolResults.directoryListing.length} chars)`);
            } else if (directToolResults.fileContent && directToolResults.filePath) {
              const fileContentSection = `📄 FILE CONTENT from ${directToolResults.filePath}:
\`\`\`
${directToolResults.fileContent}
\`\`\`

Please analyze the file content above and provide:

1. **File Summary**: Brief description of what this file contains
2. **Key Components**: Main sections, configurations, or elements
3. **Purpose**: What this file is used for
4. **Important Details**: Notable settings, dependencies, or information
5. **Structure**: How the content is organized

Provide a clear, concise analysis suitable for understanding this file. Do not write a research paper - just analyze the file content directly.`;
              
              instruction = fileContentSection;
              console.log(`📄 [DIRECT] File content included in prompt (${directToolResults.fileContent.length} chars)`);
            }
          }
        }
        
        // Update tool usage stats for directly executed tools
        directToolResults.toolsExecuted.forEach(tool => {
          updateToolUsage(usageStats, tool);
        });
      }
      
      console.log(`✅ [DONE] Step 1: Direct tool execution complete`);
    }
    
    try {
      // Increment question counter
      usageStats.currentSession.questions++;
      
      console.log("\n▶️ [START] Step 2: Preparing AI request...");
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
      
      // Note: Content already displayed during streaming - no need to display again
    } catch (error) {
      console.error("❌ Error:", error instanceof Error ? error.message : error);
      console.log();
    }
  }
}

main().catch(console.error);
