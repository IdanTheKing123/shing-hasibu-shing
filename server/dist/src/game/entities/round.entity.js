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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Round = void 0;
const typeorm_1 = require("typeorm");
const match_entity_1 = require("./match.entity");
const action_log_entity_1 = require("./action-log.entity");
let Round = class Round {
};
exports.Round = Round;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Round.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)('uuid', { name: 'match_id' }),
    __metadata("design:type", String)
], Round.prototype, "matchId", void 0);
__decorate([
    (0, typeorm_1.Column)('smallint', { name: 'round_num' }),
    __metadata("design:type", Number)
], Round.prototype, "roundNum", void 0);
__decorate([
    (0, typeorm_1.Column)('smallint', { name: 'dealer_seat' }),
    __metadata("design:type", Number)
], Round.prototype, "dealerSeat", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'commit_hash' }),
    __metadata("design:type", String)
], Round.prototype, "commitHash", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'reveal_card' }),
    __metadata("design:type", String)
], Round.prototype, "revealCard", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'reveal_nonce' }),
    __metadata("design:type", String)
], Round.prototype, "revealNonce", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], Round.prototype, "pot", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Round.prototype, "state", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'started_at' }),
    __metadata("design:type", Date)
], Round.prototype, "startedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'ended_at' }),
    __metadata("design:type", Date)
], Round.prototype, "endedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => match_entity_1.Match, match => match.rounds),
    (0, typeorm_1.JoinColumn)({ name: 'match_id' }),
    __metadata("design:type", match_entity_1.Match)
], Round.prototype, "match", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => action_log_entity_1.ActionLog, actionLog => actionLog.round, { cascade: true }),
    __metadata("design:type", Array)
], Round.prototype, "actions", void 0);
exports.Round = Round = __decorate([
    (0, typeorm_1.Entity)('round')
], Round);
//# sourceMappingURL=round.entity.js.map