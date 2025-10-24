export interface CommitResult {
    hash: string;
    card: 'SHING' | 'BLANK';
    nonce: string;
    roundId: string;
}
export interface RevealResult {
    card: 'SHING' | 'BLANK';
    nonce: string;
    isValid: boolean;
}
export declare class CommitRevealService {
    private commits;
    generateCommit(roundId?: string): CommitResult;
    reveal(hash: string): RevealResult;
    verifyCommit(hash: string, card: 'SHING' | 'BLANK', nonce: string, roundId: string): boolean;
    static verifyHash(hash: string, card: 'SHING' | 'BLANK', nonce: string, roundId: string): boolean;
    generateCardSet(): {
        selectedCard: 'SHING' | 'BLANK';
        cards: string[];
    };
    generateTestCommit(card: 'SHING' | 'BLANK', roundId?: string): CommitResult;
    cleanupOldCommits(): void;
    getCommitStats(): {
        totalCommits: number;
        pendingReveals: number;
    };
}
