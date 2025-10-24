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
exports.Seat = void 0;
const typeorm_1 = require("typeorm");
const match_entity_1 = require("./match.entity");
const app_user_entity_1 = require("../../users/entities/app-user.entity");
let Seat = class Seat {
};
exports.Seat = Seat;
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid', { name: 'match_id' }),
    __metadata("design:type", String)
], Seat.prototype, "matchId", void 0);
__decorate([
    (0, typeorm_1.PrimaryColumn)('smallint', { name: 'seat_index' }),
    __metadata("design:type", Number)
], Seat.prototype, "seatIndex", void 0);
__decorate([
    (0, typeorm_1.Column)('uuid', { nullable: true, name: 'user_id' }),
    __metadata("design:type", String)
], Seat.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => match_entity_1.Match, match => match.seats),
    (0, typeorm_1.JoinColumn)({ name: 'match_id' }),
    __metadata("design:type", match_entity_1.Match)
], Seat.prototype, "match", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => app_user_entity_1.AppUser),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", app_user_entity_1.AppUser)
], Seat.prototype, "user", void 0);
exports.Seat = Seat = __decorate([
    (0, typeorm_1.Entity)('seat')
], Seat);
//# sourceMappingURL=seat.entity.js.map