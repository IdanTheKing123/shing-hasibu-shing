export declare class TelemetryService {
    private readonly logger;
    private metrics;
    trackRTT(rttMs: number, region: string): void;
    updateActiveCount(tables: number, players: number): void;
    trackMatchDuration(durationSec: number): void;
    trackDisconnection(reason: string): void;
    trackError(errorCode: string): void;
    trackCheatAttempt(type: 'hash_mismatch' | 'invalid_action' | 'timing_violation'): void;
    trackGameEvent(event: 'round_started' | 'bet_placed' | 'call_made' | 'card_revealed'): void;
    private incrementMetric;
    private setMetric;
    private addToAverage;
    getMetrics(): Map<string, number>;
    resetMetrics(): void;
    logEvent(event: string, data: any, correlationId?: string): void;
    private generateCorrelationId;
    getHealthMetrics(): {
        uptime: number;
        memory: NodeJS.MemoryUsage;
        activeConnections: number;
        activeTables: number;
        errorRate: number;
    };
    private calculateErrorRate;
}
