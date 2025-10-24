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
exports.ActionLog = void 0;
const typeorm_1 = require("typeorm");
const round_entity_1 = require("./round.entity");
const app_user_entity_1 = require("../../users/entities/app-user.entity");
let ActionLog = class ActionLog {
};
exports.ActionLog = ActionLog;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], ActionLog.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)('uuid', { name: 'round_id' }),
    __metadata("design:type", String)
], ActionLog.prototype, "roundId", void 0);
__decorate([
    (0, typeorm_1.Column)('uuid', { nullable: true, name: 'user_id' }),
    __metadata("design:type", String)
], ActionLog.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], ActionLog.prototype, "action", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], ActionLog.prototype, "amount", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'occurred_at' }),
    __metadata("design:type", Date)
], ActionLog.prototype, "occurredAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => round_entity_1.Round, round => round.actions),
    (0, typeorm_1.JoinColumn)({ name: 'round_id' }),
    __metadata("design:type", round_entity_1.Round)
], ActionLog.prototype, "round", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => app_user_entity_1.AppUser),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", app_user_entity_1.AppUser)
], ActionLog.prototype, "user", void 0);
exports.ActionLog = ActionLog = __decorate([
    (0, typeorm_1.Entity)('action_log')
], ActionLog);
//# sourceMappingURL=action-log.entity.js.map