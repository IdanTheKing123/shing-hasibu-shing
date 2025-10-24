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
exports.ChipWallet = void 0;
const typeorm_1 = require("typeorm");
const app_user_entity_1 = require("../../users/entities/app-user.entity");
let ChipWallet = class ChipWallet {
};
exports.ChipWallet = ChipWallet;
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid', { name: 'user_id' }),
    __metadata("design:type", String)
], ChipWallet.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 1000 }),
    __metadata("design:type", Number)
], ChipWallet.prototype, "balance", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], ChipWallet.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => app_user_entity_1.AppUser, user => user.chipWallet),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", app_user_entity_1.AppUser)
], ChipWallet.prototype, "user", void 0);
exports.ChipWallet = ChipWallet = __decorate([
    (0, typeorm_1.Entity)('chip_wallet')
], ChipWallet);
//# sourceMappingURL=chip-wallet.entity.js.map