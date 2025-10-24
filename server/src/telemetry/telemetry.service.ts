import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class TelemetryService {
  private readonly logger = new Logger(TelemetryService.name);
  private metrics = new Map<string, number>();

  // Track RTT metrics
  trackRTT(rttMs: number, region: string) {
    this.incrementMetric(`rtt_${region}_count`);
    this.addToAverage(`rtt_${region}_avg`, rttMs);
    
    // Track p50, p95 buckets
    if (rttMs <= 50) this.incrementMetric(`rtt_${region}_p50`);
    if (rttMs <= 200) this.incrementMetric(`rtt_${region}_p95`);
    
    this.logger.debug(`RTT ${region}: ${rttMs}ms`);
  }

  // Track active tables and players
  updateActiveCount(tables: number, players: number) {
    this.setMetric('tables_active', tables);
    this.setMetric('players_online', players);
  }

  // Track match duration
  trackMatchDuration(durationSec: number) {
    this.addToAverage('match_duration_sec', durationSec);
    this.incrementMetric('matches_completed');
  }

  // Track disconnections
  trackDisconnection(reason: string) {
    this.incrementMetric('disconnects_total');
    this.incrementMetric(`disconnects_${reason}`);
  }

  // Track errors by code
  trackError(errorCode: string) {
    this.incrementMetric(`errors_${errorCode}`);
    this.incrementMetric('errors_total');
  }

  // Track potential cheating attempts
  trackCheatAttempt(type: 'hash_mismatch' | 'invalid_action' | 'timing_violation') {
    this.incrementMetric(`cheat_${type}_count`);
    this.incrementMetric('cheat_attempts_total');
    this.logger.warn(`Potential cheat attempt: ${type}`);
  }

  // Track game-specific metrics
  trackGameEvent(event: 'round_started' | 'bet_placed' | 'call_made' | 'card_revealed') {
    this.incrementMetric(`game_${event}_count`);
  }

  // Helper methods
  private incrementMetric(key: string, amount: number = 1) {
    const current = this.metrics.get(key) || 0;
    this.metrics.set(key, current + amount);
  }

  private setMetric(key: string, value: number) {
    this.metrics.set(key, value);
  }

  private addToAverage(key: string, value: number) {
    const countKey = `${key}_count`;
    const totalKey = `${key}_total`;
    
    const count = this.metrics.get(countKey) || 0;
    const total = this.metrics.get(totalKey) || 0;
    
    this.metrics.set(countKey, count + 1);
    this.metrics.set(totalKey, total + value);
    this.metrics.set(key, (total + value) / (count + 1));
  }

  // Get all metrics (for Prometheus scraping)
  getMetrics(): Map<string, number> {
    return new Map(this.metrics);
  }

  // Reset metrics (for testing)
  resetMetrics() {
    this.metrics.clear();
  }

  // Log structured event with correlation ID
  logEvent(event: string, data: any, correlationId?: string) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      event,
      data,
      correlationId: correlationId || this.generateCorrelationId(),
    };
    
    this.logger.log(JSON.stringify(logEntry));
  }

  private generateCorrelationId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // Health check metrics
  getHealthMetrics() {
    return {
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      activeConnections: this.metrics.get('players_online') || 0,
      activeTables: this.metrics.get('tables_active') || 0,
      errorRate: this.calculateErrorRate(),
    };
  }

  private calculateErrorRate(): number {
    const errors = this.metrics.get('errors_total') || 0;
    const requests = this.metrics.get('requests_total') || 1;
    return errors / requests;
  }
}