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
exports.Match = void 0;
const typeorm_1 = require("typeorm");
const seat_entity_1 = require("./seat.entity");
const round_entity_1 = require("./round.entity");
let Match = class Match {
};
exports.Match = Match;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Match.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Match.prototype, "region", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'ruleset_version', default: '1.0' }),
    __metadata("design:type", String)
], Match.prototype, "rulesetVersion", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'smallint', name: 'max_players' }),
    __metadata("design:type", Number)
], Match.prototype, "maxPlayers", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'smallint', name: 'round_limit', default: 10 }),
    __metadata("design:type", Number)
], Match.prototype, "roundLimit", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Match.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, name: 'ended_at' }),
    __metadata("design:type", Date)
], Match.prototype, "endedAt", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => seat_entity_1.Seat, seat => seat.match, { cascade: true }),
    __metadata("design:type", Array)
], Match.prototype, "seats", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => round_entity_1.Round, round => round.match, { cascade: true }),
    __metadata("design:type", Array)
], Match.prototype, "rounds", void 0);
exports.Match = Match = __decorate([
    (0, typeorm_1.Entity)('match')
], Match);
//# sourceMappingURL=match.entity.js.map