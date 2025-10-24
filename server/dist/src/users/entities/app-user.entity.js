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
exports.AppUser = void 0;
const typeorm_1 = require("typeorm");
const profile_entity_1 = require("./profile.entity");
const chip_wallet_entity_1 = require("../../chips/entities/chip-wallet.entity");
let AppUser = class AppUser {
};
exports.AppUser = AppUser;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], AppUser.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ unique: true, length: 16 }),
    __metadata("design:type", String)
], AppUser.prototype, "handle", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 2, name: 'country_code' }),
    __metadata("design:type", String)
], AppUser.prototype, "countryCode", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], AppUser.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => profile_entity_1.Profile, profile => profile.user, { cascade: true }),
    __metadata("design:type", profile_entity_1.Profile)
], AppUser.prototype, "profile", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => chip_wallet_entity_1.ChipWallet, wallet => wallet.user, { cascade: true }),
    __metadata("design:type", chip_wallet_entity_1.ChipWallet)
], AppUser.prototype, "chipWallet", void 0);
exports.AppUser = AppUser = __decorate([
    (0, typeorm_1.Entity)('app_user')
], AppUser);
//# sourceMappingURL=app-user.entity.js.map