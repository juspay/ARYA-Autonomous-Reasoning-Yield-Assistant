"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.StatsTracker = void 0;
const fs = __importStar(require("fs/promises"));
const path = __importStar(require("path"));
class StatsTracker {
    statsFilePath;
    stats = null;
    constructor() {
        this.statsFilePath = path.join(process.cwd(), 'usage-stats.json');
    }
    async loadStats() {
        if (this.stats) {
            return this.stats;
        }
        try {
            const data = await fs.readFile(this.statsFilePath, 'utf-8');
            this.stats = JSON.parse(data);
            return this.stats;
        }
        catch (error) {
            // If file doesn't exist or is corrupted, create default stats
            this.stats = {
                lastUpdated: new Date().toISOString(),
                totalSessions: 1,
                currentSession: {
                    startTime: new Date().toISOString(),
                    toolCalls: 0,
                    questions: 0
                },
                toolUsage: {}
            };
            await this.saveStats();
            return this.stats;
        }
    }
    async saveStats() {
        if (!this.stats)
            return;
        this.stats.lastUpdated = new Date().toISOString();
        await fs.writeFile(this.statsFilePath, JSON.stringify(this.stats, null, 2));
    }
    async recordQuestion(questionText) {
        const stats = await this.loadStats();
        stats.currentSession.questions += 1;
        await this.saveStats();
    }
    async recordToolCalls(tools) {
        const stats = await this.loadStats();
        // Increment total tool calls
        stats.currentSession.toolCalls += tools.length;
        // Track individual tool usage
        for (const tool of tools) {
            stats.toolUsage[tool] = (stats.toolUsage[tool] || 0) + 1;
        }
        await this.saveStats();
    }
    async getCurrentStats() {
        return await this.loadStats();
    }
    async getFormattedStats() {
        const stats = await this.loadStats();
        const sessionDuration = this.calculateSessionDuration(stats.currentSession.startTime);
        return `📊 Session Analytics:
  ⏱️  Session Duration: ${sessionDuration}
  💭 Questions Asked: ${stats.currentSession.questions}
  🔧 Total Tool Calls: ${stats.currentSession.toolCalls}

🛠️ Tool Usage Breakdown:
${Object.entries(stats.toolUsage)
            .map(([tool, count]) => `  • ${tool}: ${count} calls`)
            .join('\n') || '  No tools used yet'}

📈 Session Summary:
  • Total Sessions: ${stats.totalSessions}
  • Last Updated: ${new Date(stats.lastUpdated).toLocaleString()}`;
    }
    calculateSessionDuration(startTime) {
        const start = new Date(startTime);
        const now = new Date();
        const diffMs = now.getTime() - start.getTime();
        const minutes = Math.floor(diffMs / (1000 * 60));
        const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
        if (minutes > 0) {
            return `${minutes}m ${seconds}s`;
        }
        else {
            return `${seconds}s`;
        }
    }
    async startNewSession() {
        const stats = await this.loadStats();
        stats.totalSessions += 1;
        stats.currentSession = {
            startTime: new Date().toISOString(),
            toolCalls: 0,
            questions: 0
        };
        await this.saveStats();
    }
}
exports.StatsTracker = StatsTracker;
