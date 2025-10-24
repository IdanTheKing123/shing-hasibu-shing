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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChipsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const chip_wallet_entity_1 = require("./entities/chip-wallet.entity");
let ChipsService = class ChipsService {
    constructor(walletRepository) {
        this.walletRepository = walletRepository;
    }
    async getBalance(userId) {
        const wallet = await this.walletRepository.findOne({
            where: { userId },
        });
        return wallet?.balance || 0;
    }
    async updateBalance(userId, amount) {
        let wallet = await this.walletRepository.findOne({
            where: { userId },
        });
        if (!wallet) {
            wallet = this.walletRepository.create({
                userId,
                balance: amount,
            });
        }
        else {
            wallet.balance += amount;
            if (wallet.balance < 0) {
                throw new Error('Insufficient chips');
            }
        }
        return this.walletRepository.save(wallet);
    }
    async debitChips(userId, amount) {
        await this.updateBalance(userId, -amount);
    }
    async creditChips(userId, amount) {
        await this.updateBalance(userId, amount);
    }
};
exports.ChipsService = ChipsService;
exports.ChipsService = ChipsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(chip_wallet_entity_1.ChipWallet)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], ChipsService);
//# sourceMappingURL=chips.service.js.map