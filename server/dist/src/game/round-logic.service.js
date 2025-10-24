"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var RoundLogicService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoundLogicService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const round_entity_1 = require("./entities/round.entity");
const commit_reveal_service_1 = require("./commit-reveal.service");
let RoundLogicService = RoundLogicService_1 = class RoundLogicService {
    constructor(roundRepository, commitRevealService) {
        this.roundRepository = roundRepository;
        this.commitRevealService = commitRevealService;
        this.logger = new common_1.Logger(RoundLogicService_1.name);
    }
    async processBet(round, userId) {
        round.state = 'CALL_WINDOW';
        await this.roundRepository.save(round);
        this.logger.log(`Round ${round.id}: User ${userId} bet, transitioning to CALL_WINDOW`);
    }
    async processPass(round, userId) {
        this.logger.log(`Round ${round.id}: User ${userId} passed`);
    }
    async processCall(round, userId) {
        round.state = 'SHOWDOWN';
        await this.roundRepository.save(round);
        this.logger.log(`Round ${round.id}: User ${userId} called, transitioning to SHOWDOWN`);
    }
    async processDeclare(round, userId, choice) {
        this.logger.log(`Round ${round.id}: User ${userId} declared ${choice}`);
        await this.revealAndPayout(round);
    }
    async revealAndPayout(round) {
        const revealResult = this.commitRevealService.reveal(round.commitHash);
        round.revealCard = revealResult.card;
        round.revealNonce = revealResult.nonce;
        round.state = 'END';
        round.endedAt = new Date();
        await this.roundRepository.save(round);
        await this.calculatePayouts(round);
        this.logger.log(`Round ${round.id}: Revealed ${revealResult.card}, round ended`);
    }
    async calculatePayouts(round) {
        this.logger.log(`Round ${round.id}: Calculating payouts for pot of ${round.pot}`);
    }
    async startNewRound(matchId, roundNum, dealerSeat) {
        const commitResult = this.commitRevealService.generateCommit();
        const round = new round_entity_1.Round();
        round.matchId = matchId;
        round.roundNum = roundNum;
        round.dealerSeat = dealerSeat;
        round.commitHash = commitResult.hash;
        round.state = 'ANTE';
        round.pot = 0;
        return this.roundRepository.save(round);
    }
};
exports.RoundLogicService = RoundLogicService;
exports.RoundLogicService = RoundLogicService = RoundLogicService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(round_entity_1.Round)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        commit_reveal_service_1.CommitRevealService])
], RoundLogicService);
//# sourceMappingURL=round-logic.service.js.map