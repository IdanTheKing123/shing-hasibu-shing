export declare class MmService {
    private readonly logger;
    private readonly queues;
    joinQueue(userId: string, region: string, tableSize: number): Promise<string>;
    private formMatch;
    leaveQueue(userId: string, queueId: string): Promise<void>;
    getQueueInfo(region: string, tableSize: number): {
        position: number;
        estimatedWaitTime: number;
    };
    private calculateEstimatedWaitTime;
}
