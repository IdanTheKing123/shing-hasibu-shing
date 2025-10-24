"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var MmService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MmService = void 0;
const common_1 = require("@nestjs/common");
const uuid_1 = require("uuid");
let MmService = MmService_1 = class MmService {
    constructor() {
        this.logger = new common_1.Logger(MmService_1.name);
        this.queues = new Map();
    }
    async joinQueue(userId, region, tableSize) {
        const queueId = (0, uuid_1.v4)();
        const queueKey = `${region}_${tableSize}`;
        if (!this.queues.has(queueKey)) {
            this.queues.set(queueKey, []);
        }
        const queue = this.queues.get(queueKey);
        queue.push({
            userId,
            region,
            tableSize,
            queueTime: new Date(),
            elo: 1000,
        });
        this.logger.log(`User ${userId} joined queue ${queueKey}. Queue size: ${queue.length}`);
        if (queue.length >= tableSize) {
            await this.formMatch(queueKey);
        }
        return queueId;
    }
    async formMatch(queueKey) {
        const queue = this.queues.get(queueKey);
        const [region, tableSizeStr] = queueKey.split('_');
        const tableSize = parseInt(tableSizeStr);
        const players = queue.splice(0, tableSize);
        this.logger.log(`Forming match with ${players.length} players in region ${region}`);
        const matchId = (0, uuid_1.v4)();
        this.logger.log(`Match ${matchId} created with players: ${players.map(p => p.userId).join(', ')}`);
    }
    async leaveQueue(userId, queueId) {
        for (const [queueKey, queue] of this.queues.entries()) {
            const index = queue.findIndex(entry => entry.userId === userId);
            if (index !== -1) {
                queue.splice(index, 1);
                this.logger.log(`User ${userId} left queue ${queueKey}`);
                break;
            }
        }
    }
    getQueueInfo(region, tableSize) {
        const queueKey = `${region}_${tableSize}`;
        const queue = this.queues.get(queueKey) || [];
        return {
            position: queue.length,
            estimatedWaitTime: this.calculateEstimatedWaitTime(queue.length, tableSize),
        };
    }
    calculateEstimatedWaitTime(queueSize, tableSize) {
        const tablesNeeded = Math.ceil(queueSize / tableSize);
        return tablesNeeded * 30000;
    }
};
exports.MmService = MmService;
exports.MmService = MmService = MmService_1 = __decorate([
    (0, common_1.Injectable)()
], MmService);
//# sourceMappingURL=mm.service.js.map