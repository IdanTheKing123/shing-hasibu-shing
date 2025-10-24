import { Injectable, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';

interface QueueEntry {
  userId: string;
  region: string;
  tableSize: number;
  queueTime: Date;
  elo?: number;
}

@Injectable()
export class MmService {
  private readonly logger = new Logger(MmService.name);
  private readonly queues = new Map<string, QueueEntry[]>();

  async joinQueue(userId: string, region: string, tableSize: number): Promise<string> {
    const queueId = uuidv4();
    const queueKey = `${region}_${tableSize}`;
    
    if (!this.queues.has(queueKey)) {
      this.queues.set(queueKey, []);
    }

    const queue = this.queues.get(queueKey)!;
    queue.push({
      userId,
      region,
      tableSize,
      queueTime: new Date(),
      elo: 1000, // Default ELO
    });

    this.logger.log(`User ${userId} joined queue ${queueKey}. Queue size: ${queue.length}`);

    // Check if we can form a match
    if (queue.length >= tableSize) {
      await this.formMatch(queueKey);
    }

    return queueId;
  }

  private async formMatch(queueKey: string) {
    const queue = this.queues.get(queueKey)!;
    const [region, tableSizeStr] = queueKey.split('_');
    const tableSize = parseInt(tableSizeStr);

    // Take the first N players from the queue
    const players = queue.splice(0, tableSize);
    
    this.logger.log(`Forming match with ${players.length} players in region ${region}`);

    // In a real implementation, this would:
    // 1. Create a new Match entity in the database
    // 2. Assign seats to players
    // 3. Initialize the game state
    // 4. Send match notifications to all players
    
    // For now, we'll just log the match formation
    const matchId = uuidv4();
    this.logger.log(`Match ${matchId} created with players: ${players.map(p => p.userId).join(', ')}`);
  }

  async leaveQueue(userId: string, queueId: string) {
    // Remove user from all queues
    for (const [queueKey, queue] of this.queues.entries()) {
      const index = queue.findIndex(entry => entry.userId === userId);
      if (index !== -1) {
        queue.splice(index, 1);
        this.logger.log(`User ${userId} left queue ${queueKey}`);
        break;
      }
    }
  }

  getQueueInfo(region: string, tableSize: number): { position: number; estimatedWaitTime: number } {
    const queueKey = `${region}_${tableSize}`;
    const queue = this.queues.get(queueKey) || [];
    
    return {
      position: queue.length,
      estimatedWaitTime: this.calculateEstimatedWaitTime(queue.length, tableSize),
    };
  }

  private calculateEstimatedWaitTime(queueSize: number, tableSize: number): number {
    // Simple estimate: assume 30 seconds per match formation
    const tablesNeeded = Math.ceil(queueSize / tableSize);
    return tablesNeeded * 30000; // in milliseconds
  }
}