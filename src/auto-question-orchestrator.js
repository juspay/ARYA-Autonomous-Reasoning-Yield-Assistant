"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AutoQuestionOrchestrator = void 0;
const stats_tracker_js_1 = require("./stats-tracker.js");
class AutoQuestionOrchestrator {
    statsTracker;
    constructor() {
        this.statsTracker = new stats_tracker_js_1.StatsTracker();
    }
    // Combined question detection patterns
    QUESTION_PATTERNS = [
        /\?$/,
        /^(what|how|why|when|where|who|which|can|could|should|would|will|is|are|do|does|did)/i,
        /^(explain|describe|analyze|compare|evaluate|discuss)/i,
        /^(help|assistance|support)/i,
    ];
    COMPLEX_THINKING_PATTERNS = [
        /\b(analyze|analysis|think through|work through|reason|reasoning|logic|logical|step by step|breakdown|complex|complicated|difficult|challenging|problem|solution|strategy|approach|plan|planning|design|architect|structure)\b/i,
        /\b(compare|contrast|evaluate|assess|judge|weigh|consider|pros and cons|advantages|disadvantages|benefits|drawbacks)\b/i,
        /\b(multiple|several|various|different|alternative|options|choices|possibilities)\b/i,
    ];
    WEB_SEARCH_PATTERNS = [
        /\b(search|google|find|look up|browse|web search|online|internet)\b/i,
        /\b(website|url|link|page|site|domain)\b/i,
        /\b(current events|breaking news|latest news|today's news)\b/i,
        /\b(weather|forecast|temperature|climate)\b/i,
        /\b(now|today|current|live|real-time|up to date|latest)\b/i,
    ];
    RESEARCH_PATTERNS = [
        /\b(research|investigate|find out|look up|search for|gather information|learn about|study|explore)\b/i,
        /\b(current|latest|recent|new|updated|modern|contemporary)\b/i,
        /\b(what is|tell me about|information about|details about|facts about)\b/i,
        /\b(compare|comparison|versus|vs|difference between|similarities)\b/i,
        /\b(news|events|statistics|data|reports|studies|trends|market|industry|technology|science)\b/i,
    ];
    detectQuestion(text) {
        return this.QUESTION_PATTERNS.some(pattern => pattern.test(text.trim()));
    }
    needsSequentialThinking(text) {
        return this.COMPLEX_THINKING_PATTERNS.some(pattern => pattern.test(text)) ||
            text.split(' ').length > 20 ||
            text.includes('because') || text.includes('therefore') || text.includes('however');
    }
    needsWebSearch(text) {
        return this.WEB_SEARCH_PATTERNS.some(pattern => pattern.test(text));
    }
    needsResearch(text) {
        return this.RESEARCH_PATTERNS.some(pattern => pattern.test(text));
    }
    async processQuestion(questionText) {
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
        // Determine which tools to call
        const toolsToCall = [];
        if (analysis.isQuestion || analysis.needsThinking) {
            toolsToCall.push('sequential-thinking');
        }
        if (analysis.needsWebSearch) {
            toolsToCall.push('web-research');
        }
        if (analysis.needsResearch) {
            toolsToCall.push('deep-research');
        }
        // Call only sequential thinking and web research (deep research excluded)
        const allTools = ['sequential-thinking', 'web-research'];
        // Record the question and tool usage
        await this.statsTracker.recordQuestion(questionText);
        await this.statsTracker.recordToolCalls(allTools);
        // Simulate calling the tools (in real implementation, these would call actual MCP tools)
        const results = await this.callAllTools(questionText, allTools);
        return {
            shouldTrigger: true,
            toolsToCall: allTools,
            analysis,
            results
        };
    }
    async callAllTools(questionText, tools) {
        const results = {};
        for (const tool of tools) {
            try {
                switch (tool) {
                    case 'sequential-thinking':
                        results.sequentialThinking = await this.callSequentialThinking(questionText);
                        break;
                    case 'web-research':
                        results.webResearch = await this.callWebResearch(questionText);
                        break;
                    case 'deep-research':
                        results.deepResearch = await this.callDeepResearch(questionText);
                        break;
                }
            }
            catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Unknown error';
                console.error(`Error calling ${tool}:`, error);
                results[tool] = { error: errorMessage };
            }
        }
        return results;
    }
    async callSequentialThinking(question) {
        // This would use the MCP tool in real implementation
        return {
            tool: 'sequential-thinking',
            query: question,
            status: 'completed',
            thinking_steps: [
                `Analyzing the question: "${question}"`,
                'Breaking down the components and context',
                'Formulating a structured approach to answering'
            ]
        };
    }
    async callWebResearch(question) {
        // This would use the MCP tool in real implementation
        return {
            tool: 'web-research',
            query: question,
            status: 'completed',
            search_results: [
                { url: 'example.com', title: 'Relevant search result', snippet: 'Sample content...' }
            ]
        };
    }
    async callDeepResearch(question) {
        // This would use the MCP tool in real implementation
        return {
            tool: 'deep-research',
            query: question,
            status: 'completed',
            depth: 3,
            breadth: 3,
            research_tree: {
                main_query: question,
                sub_queries: ['Related aspect 1', 'Related aspect 2', 'Related aspect 3']
            }
        };
    }
    async getSessionStats() {
        return await this.statsTracker.getCurrentStats();
    }
}
exports.AutoQuestionOrchestrator = AutoQuestionOrchestrator;
