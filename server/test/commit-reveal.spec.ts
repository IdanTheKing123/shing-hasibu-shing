import { Test, TestingModule } from '@nestjs/testing';
import { CommitRevealService } from '../src/game/commit-reveal.service';

describe('CommitRevealService', () => {
  let service: CommitRevealService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CommitRevealService],
    }).compile();

    service = module.get<CommitRevealService>(CommitRevealService);
  });

  describe('RNG commit-reveal hash validity', () => {
    it('should generate valid commits and reveals for 1000 rounds', () => {
      for (let i = 0; i < 1000; i++) {
        const roundId = `round_${i}`;
        const commit = service.generateCommit(roundId);
        
        expect(commit.hash).toBeDefined();
        expect(commit.card).toMatch(/^(SHING|BLANK)$/);
        expect(commit.nonce).toBeDefined();
        expect(commit.roundId).toBe(roundId);

        const reveal = service.reveal(commit.hash);
        
        expect(reveal.card).toBe(commit.card);
        expect(reveal.nonce).toBe(commit.nonce);
        expect(reveal.isValid).toBe(true);

        // Verify hash integrity
        const isValid = CommitRevealService.verifyHash(
          commit.hash,
          reveal.card,
          reveal.nonce,
          roundId
        );
        expect(isValid).toBe(true);
      }
    });

    it('should detect hash tampering', () => {
      const commit = service.generateCommit('test_round');
      const reveal = service.reveal(commit.hash);
      
      // Try to verify with wrong nonce
      const isValidWrongNonce = CommitRevealService.verifyHash(
        commit.hash,
        reveal.card,
        'wrong_nonce',
        'test_round'
      );
      expect(isValidWrongNonce).toBe(false);

      // Try to verify with wrong card
      const wrongCard = reveal.card === 'SHING' ? 'BLANK' : 'SHING';
      const isValidWrongCard = CommitRevealService.verifyHash(
        commit.hash,
        wrongCard as any,
        reveal.nonce,
        'test_round'
      );
      expect(isValidWrongCard).toBe(false);
    });

    it('should maintain proper SHING/BLANK probability distribution', () => {
      const trials = 1000;
      let shingCount = 0;

      for (let i = 0; i < trials; i++) {
        const commit = service.generateCommit(`round_${i}`);
        if (commit.card === 'SHING') {
          shingCount++;
        }
      }

      // SHING should appear approximately 1/8 of the time (12.5%)
      // Allow for some variance: 8% - 17% range
      const percentage = (shingCount / trials) * 100;
      expect(percentage).toBeGreaterThan(8);
      expect(percentage).toBeLessThan(17);
    });
  });

  describe('Card set generation', () => {
    it('should generate valid card sets with proper composition', () => {
      for (let i = 0; i < 100; i++) {
        const cardSet = service.generateCardSet();
        
        expect(cardSet.cards).toHaveLength(8);
        expect(cardSet.selectedCard).toMatch(/^(SHING|BLANK)$/);
        
        // Count SHING and BLANK cards
        const shingCards = cardSet.cards.filter(card => card === 'SHING');
        const blankCards = cardSet.cards.filter(card => card === 'BLANK');
        
        expect(shingCards).toHaveLength(1);
        expect(blankCards).toHaveLength(7);
        
        // Selected card should be one of the cards in the set
        expect(cardSet.cards[0]).toBe(cardSet.selectedCard);
      }
    });
  });

  describe('Test utilities', () => {
    it('should generate predetermined commits', () => {
      const testCard = 'SHING';
      const roundId = 'test_round';
      
      const commit = service.generateTestCommit(testCard, roundId);
      expect(commit.card).toBe(testCard);
      expect(commit.roundId).toBe(roundId);
      
      const reveal = service.reveal(commit.hash);
      expect(reveal.card).toBe(testCard);
    });

    it('should track commit statistics', () => {
      const initialStats = service.getCommitStats();
      
      service.generateCommit('test1');
      service.generateCommit('test2');
      
      const stats = service.getCommitStats();
      expect(stats.totalCommits).toBe(initialStats.totalCommits + 2);
      expect(stats.pendingReveals).toBe(initialStats.pendingReveals + 2);
    });
  });
});