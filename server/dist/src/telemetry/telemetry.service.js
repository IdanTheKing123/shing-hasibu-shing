"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var TelemetryService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelemetryService = void 0;
const common_1 = require("@nestjs/common");
let TelemetryService = TelemetryService_1 = class TelemetryService {
    constructor() {
        this.logger = new common_1.Logger(TelemetryService_1.name);
        this.metrics = new Map();
    }
    trackRTT(rttMs, region) {
        this.incrementMetric(`rtt_${region}_count`);
        this.addToAverage(`rtt_${region}_avg`, rttMs);
        if (rttMs <= 50)
            this.incrementMetric(`rtt_${region}_p50`);
        if (rttMs <= 200)
            this.incrementMetric(`rtt_${region}_p95`);
        this.logger.debug(`RTT ${region}: ${rttMs}ms`);
    }
    updateActiveCount(tables, players) {
        this.setMetric('tables_active', tables);
        this.setMetric('players_online', players);
    }
    trackMatchDuration(durationSec) {
        this.addToAverage('match_duration_sec', durationSec);
        this.incrementMetric('matches_completed');
    }
    trackDisconnection(reason) {
        this.incrementMetric('disconnects_total');
        this.incrementMetric(`disconnects_${reason}`);
    }
    trackError(errorCode) {
        this.incrementMetric(`errors_${errorCode}`);
        this.incrementMetric('errors_total');
    }
    trackCheatAttempt(type) {
        this.incrementMetric(`cheat_${type}_count`);
        this.incrementMetric('cheat_attempts_total');
        this.logger.warn(`Potential cheat attempt: ${type}`);
    }
    trackGameEvent(event) {
        this.incrementMetric(`game_${event}_count`);
    }
    incrementMetric(key, amount = 1) {
        const current = this.metrics.get(key) || 0;
        this.metrics.set(key, current + amount);
    }
    setMetric(key, value) {
        this.metrics.set(key, value);
    }
    addToAverage(key, value) {
        const countKey = `${key}_count`;
        const totalKey = `${key}_total`;
        const count = this.metrics.get(countKey) || 0;
        const total = this.metrics.get(totalKey) || 0;
        this.metrics.set(countKey, count + 1);
        this.metrics.set(totalKey, total + value);
        this.metrics.set(key, (total + value) / (count + 1));
    }
    getMetrics() {
        return new Map(this.metrics);
    }
    resetMetrics() {
        this.metrics.clear();
    }
    logEvent(event, data, correlationId) {
        const logEntry = {
            timestamp: new Date().toISOString(),
            event,
            data,
            correlationId: correlationId || this.generateCorrelationId(),
        };
        this.logger.log(JSON.stringify(logEntry));
    }
    generateCorrelationId() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
    getHealthMetrics() {
        return {
            uptime: process.uptime(),
            memory: process.memoryUsage(),
            activeConnections: this.metrics.get('players_online') || 0,
            activeTables: this.metrics.get('tables_active') || 0,
            errorRate: this.calculateErrorRate(),
        };
    }
    calculateErrorRate() {
        const errors = this.metrics.get('errors_total') || 0;
        const requests = this.metrics.get('requests_total') || 1;
        return errors / requests;
    }
};
exports.TelemetryService = TelemetryService;
exports.TelemetryService = TelemetryService = TelemetryService_1 = __decorate([
    (0, common_1.Injectable)()
], TelemetryService);
//# sourceMappingURL=telemetry.service.js.map