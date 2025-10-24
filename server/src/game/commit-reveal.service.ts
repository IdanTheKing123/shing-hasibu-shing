import { Injectable } from '@nestjs/common';
import { createHash, randomBytes } from 'crypto';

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

@Injectable()
export class CommitRevealService {
  private commits = new Map<string, { card: 'SHING' | 'BLANK'; nonce: string; roundId: string }>();

  generateCommit(roundId?: string): CommitResult {
    // Randomly select SHING (1/8 chance) or BLANK (7/8 chance)
    const random = Math.random();
    const card: 'SHING' | 'BLANK' = random < 0.125 ? 'SHING' : 'BLANK';
    
    // Generate a cryptographically secure nonce
    const nonce = randomBytes(32).toString('hex');
    
    // Create the commit hash: SHA256(card || nonce || roundId)
    const data = `${card}${nonce}${roundId || ''}`;
    const hash = createHash('sha256').update(data).digest('hex');
    
    // Store the commit for later revelation
    this.commits.set(hash, { card, nonce, roundId: roundId || '' });
    
    return {
      hash,
      card,
      nonce,
      roundId: roundId || '',
    };
  }

  reveal(hash: string): RevealResult {
    const commit = this.commits.get(hash);
    
    if (!commit) {
      throw new Error('Commit not found');
    }

    // Clean up the stored commit
    this.commits.delete(hash);
    
    return {
      card: commit.card,
      nonce: commit.nonce,
      isValid: true,
    };
  }

  verifyCommit(hash: string, card: 'SHING' | 'BLANK', nonce: string, roundId: string): boolean {
    // Recreate the hash and verify it matches
    const data = `${card}${nonce}${roundId}`;
    const computedHash = createHash('sha256').update(data).digest('hex');
    
    return computedHash === hash;
  }

  // Static method for client-side verification
  static verifyHash(hash: string, card: 'SHING' | 'BLANK', nonce: string, roundId: string): boolean {
    const data = `${card}${nonce}${roundId}`;
    const computedHash = createHash('sha256').update(data).digest('hex');
    return computedHash === hash;
  }

  // Generate multiple cards for testing (simulates shuffling 8 cards and picking one)
  generateCardSet(): { selectedCard: 'SHING' | 'BLANK'; cards: string[] } {
    const cards = ['SHING', 'BLANK', 'BLANK', 'BLANK', 'BLANK', 'BLANK', 'BLANK', 'BLANK'];
    
    // Shuffle the cards using Fisher-Yates algorithm
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    
    // Select the first card (into the "Bag")
    const selectedCard = cards[0] as 'SHING' | 'BLANK';
    
    return {
      selectedCard,
      cards,
    };
  }

  // For testing purposes - generate commits with predetermined outcomes
  generateTestCommit(card: 'SHING' | 'BLANK', roundId?: string): CommitResult {
    const nonce = randomBytes(32).toString('hex');
    const data = `${card}${nonce}${roundId || ''}`;
    const hash = createHash('sha256').update(data).digest('hex');
    
    this.commits.set(hash, { card, nonce, roundId: roundId || '' });
    
    return {
      hash,
      card,
      nonce,
      roundId: roundId || '',
    };
  }

  // Cleanup old commits (should be called periodically)
  cleanupOldCommits(): void {
    // In a production system, you'd want to clean up commits older than a certain time
    // For now, we'll keep them until revealed
  }

  // Get statistics for testing/monitoring
  getCommitStats(): { totalCommits: number; pendingReveals: number } {
    return {
      totalCommits: this.commits.size,
      pendingReveals: this.commits.size,
    };
  }
}