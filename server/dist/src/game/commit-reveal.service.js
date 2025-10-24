"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommitRevealService = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
let CommitRevealService = class CommitRevealService {
    constructor() {
        this.commits = new Map();
    }
    generateCommit(roundId) {
        const random = Math.random();
        const card = random < 0.125 ? 'SHING' : 'BLANK';
        const nonce = (0, crypto_1.randomBytes)(32).toString('hex');
        const data = `${card}${nonce}${roundId || ''}`;
        const hash = (0, crypto_1.createHash)('sha256').update(data).digest('hex');
        this.commits.set(hash, { card, nonce, roundId: roundId || '' });
        return {
            hash,
            card,
            nonce,
            roundId: roundId || '',
        };
    }
    reveal(hash) {
        const commit = this.commits.get(hash);
        if (!commit) {
            throw new Error('Commit not found');
        }
        this.commits.delete(hash);
        return {
            card: commit.card,
            nonce: commit.nonce,
            isValid: true,
        };
    }
    verifyCommit(hash, card, nonce, roundId) {
        const data = `${card}${nonce}${roundId}`;
        const computedHash = (0, crypto_1.createHash)('sha256').update(data).digest('hex');
        return computedHash === hash;
    }
    static verifyHash(hash, card, nonce, roundId) {
        const data = `${card}${nonce}${roundId}`;
        const computedHash = (0, crypto_1.createHash)('sha256').update(data).digest('hex');
        return computedHash === hash;
    }
    generateCardSet() {
        const cards = ['SHING', 'BLANK', 'BLANK', 'BLANK', 'BLANK', 'BLANK', 'BLANK', 'BLANK'];
        for (let i = cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [cards[i], cards[j]] = [cards[j], cards[i]];
        }
        const selectedCard = cards[0];
        return {
            selectedCard,
            cards,
        };
    }
    generateTestCommit(card, roundId) {
        const nonce = (0, crypto_1.randomBytes)(32).toString('hex');
        const data = `${card}${nonce}${roundId || ''}`;
        const hash = (0, crypto_1.createHash)('sha256').update(data).digest('hex');
        this.commits.set(hash, { card, nonce, roundId: roundId || '' });
        return {
            hash,
            card,
            nonce,
            roundId: roundId || '',
        };
    }
    cleanupOldCommits() {
    }
    getCommitStats() {
        return {
            totalCommits: this.commits.size,
            pendingReveals: this.commits.size,
        };
    }
};
exports.CommitRevealService = CommitRevealService;
exports.CommitRevealService = CommitRevealService = __decorate([
    (0, common_1.Injectable)()
], CommitRevealService);
//# sourceMappingURL=commit-reveal.service.js.map