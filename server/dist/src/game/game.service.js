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
var GameService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const match_entity_1 = require("./entities/match.entity");
const round_entity_1 = require("./entities/round.entity");
const action_log_entity_1 = require("./entities/action-log.entity");
const round_logic_service_1 = require("./round-logic.service");
const chips_service_1 = require("../chips/chips.service");
let GameService = GameService_1 = class GameService {
    constructor(matchRepository, roundRepository, actionLogRepository, roundLogicService, chipsService) {
        this.matchRepository = matchRepository;
        this.roundRepository = roundRepository;
        this.actionLogRepository = actionLogRepository;
        this.roundLogicService = roundLogicService;
        this.chipsService = chipsService;
        this.logger = new common_1.Logger(GameService_1.name);
    }
    async resumeGame(userId, matchId, tableToken) {
        const match = await this.matchRepository.findOne({
            where: { id: matchId },
            relations: ['seats', 'rounds'],
        });
        if (!match) {
            throw new Error('Match not found');
        }
        const currentRound = await this.getCurrentRound(matchId);
        const gameState = await this.buildGameState(match, currentRound, userId);
        return gameState;
    }
    async processBet(userId, roundId) {
        const round = await this.roundRepository.findOne({
            where: { id: roundId },
            relations: ['match', 'match.seats'],
        });
        if (!round || round.state !== 'BETTING') {
            throw new Error('Invalid round state for betting');
        }
        if (!this.isUserTurn(userId, round)) {
            throw new Error('Not your turn');
        }
        const userChips = await this.chipsService.getBalance(userId);
        if (userChips < 1) {
            throw new Error('Insufficient chips');
        }
        await this.chipsService.debitChips(userId, 1);
        round.pot += 1;
        await this.logAction(roundId, userId, 'BET', 1);
        await this.roundLogicService.processBet(round, userId);
    }
    async processPass(userId, roundId) {
        const round = await this.roundRepository.findOne({
            where: { id: roundId },
            relations: ['match', 'match.seats'],
        });
        if (!round || round.state !== 'BETTING') {
            throw new Error('Invalid round state for passing');
        }
        if (!this.isUserTurn(userId, round)) {
            throw new Error('Not your turn');
        }
        await this.logAction(roundId, userId, 'PASS', 0);
        await this.roundLogicService.processPass(round, userId);
    }
    async processCall(userId, roundId) {
        const round = await this.roundRepository.findOne({
            where: { id: roundId },
            relations: ['match', 'match.seats'],
        });
        if (!round || round.state !== 'CALL_WINDOW') {
            throw new Error('Invalid round state for calling');
        }
        const userChips = await this.chipsService.getBalance(userId);
        if (userChips < 1) {
            throw new Error('Insufficient chips');
        }
        await this.chipsService.debitChips(userId, 1);
        round.pot += 1;
        await this.logAction(roundId, userId, 'CALL', 1);
        await this.roundLogicService.processCall(round, userId);
    }
    async processDeclare(userId, roundId, choice) {
        const round = await this.roundRepository.findOne({
            where: { id: roundId },
            relations: ['match', 'match.seats'],
        });
        if (!round || round.state !== 'SHOWDOWN') {
            throw new Error('Invalid round state for declaring');
        }
        const action = choice === 'SHING' ? 'DECLARE_SHING' : 'DECLARE_NOT_SHING';
        await this.logAction(roundId, userId, action, 0);
        await this.roundLogicService.processDeclare(round, userId, choice);
    }
    async handlePlayerDisconnect(userId) {
        this.logger.log(`Player ${userId} disconnected`);
    }
    async getCurrentRound(matchId) {
        return this.roundRepository.findOne({
            where: { matchId, endedAt: null },
            order: { roundNum: 'DESC' },
        });
    }
    async buildGameState(match, round, userId) {
        return {
            matchId: match.id,
            currentRound: round?.roundNum || 1,
            roundLimit: match.roundLimit,
            phase: round?.state || 'WAITING',
            pot: round?.pot || 0,
            seats: match.seats || [],
            dealerSeat: round?.dealerSeat || 0,
            myUserId: userId,
        };
    }
    isUserTurn(userId, round) {
        return true;
    }
    async logAction(roundId, userId, action, amount) {
        const actionLog = this.actionLogRepository.create({
            roundId,
            userId,
            action,
            amount,
        });
        await this.actionLogRepository.save(actionLog);
    }
};
exports.GameService = GameService;
exports.GameService = GameService = GameService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(match_entity_1.Match)),
    __param(1, (0, typeorm_1.InjectRepository)(round_entity_1.Round)),
    __param(2, (0, typeorm_1.InjectRepository)(action_log_entity_1.ActionLog)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        round_logic_service_1.RoundLogicService,
        chips_service_1.ChipsService])
], GameService);
//# sourceMappingURL=game.service.js.map