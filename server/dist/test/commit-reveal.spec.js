"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const commit_reveal_service_1 = require("../src/game/commit-reveal.service");
describe('CommitRevealService', () => {
    let service;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [commit_reveal_service_1.CommitRevealService],
        }).compile();
        service = module.get(commit_reveal_service_1.CommitRevealService);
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
                const isValid = commit_reveal_service_1.CommitRevealService.verifyHash(commit.hash, reveal.card, reveal.nonce, roundId);
                expect(isValid).toBe(true);
            }
        });
        it('should detect hash tampering', () => {
            const commit = service.generateCommit('test_round');
            const reveal = service.reveal(commit.hash);
            const isValidWrongNonce = commit_reveal_service_1.CommitRevealService.verifyHash(commit.hash, reveal.card, 'wrong_nonce', 'test_round');
            expect(isValidWrongNonce).toBe(false);
            const wrongCard = reveal.card === 'SHING' ? 'BLANK' : 'SHING';
            const isValidWrongCard = commit_reveal_service_1.CommitRevealService.verifyHash(commit.hash, wrongCard, reveal.nonce, 'test_round');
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
                const shingCards = cardSet.cards.filter(card => card === 'SHING');
                const blankCards = cardSet.cards.filter(card => card === 'BLANK');
                expect(shingCards).toHaveLength(1);
                expect(blankCards).toHaveLength(7);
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
//# sourceMappingURL=commit-reveal.spec.js.map