"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const typeorm_1 = require("@nestjs/typeorm");
const game_service_1 = require("../src/game/game.service");
const round_logic_service_1 = require("../src/game/round-logic.service");
const commit_reveal_service_1 = require("../src/game/commit-reveal.service");
const chips_service_1 = require("../src/chips/chips.service");
const match_entity_1 = require("../src/game/entities/match.entity");
const round_entity_1 = require("../src/game/entities/round.entity");
const action_log_entity_1 = require("../src/game/entities/action-log.entity");
const chip_wallet_entity_1 = require("../src/chips/entities/chip-wallet.entity");
const app_user_entity_1 = require("../src/users/entities/app-user.entity");
describe('Pot Splitting Logic', () => {
    let gameService;
    let roundLogicService;
    let chipsService;
    let module;
    beforeEach(async () => {
        module = await testing_1.Test.createTestingModule({
            imports: [
                typeorm_1.TypeOrmModule.forRoot({
                    type: 'sqlite',
                    database: ':memory:',
                    entities: [match_entity_1.Match, round_entity_1.Round, action_log_entity_1.ActionLog, chip_wallet_entity_1.ChipWallet, app_user_entity_1.AppUser],
                    synchronize: true,
                }),
                typeorm_1.TypeOrmModule.forFeature([match_entity_1.Match, round_entity_1.Round, action_log_entity_1.ActionLog, chip_wallet_entity_1.ChipWallet, app_user_entity_1.AppUser]),
            ],
            providers: [game_service_1.GameService, round_logic_service_1.RoundLogicService, commit_reveal_service_1.CommitRevealService, chips_service_1.ChipsService],
        }).compile();
        gameService = module.get(game_service_1.GameService);
        roundLogicService = module.get(round_logic_service_1.RoundLogicService);
        chipsService = module.get(chips_service_1.ChipsService);
    });
    afterEach(async () => {
        await module.close();
    });
    describe('Pot splitting with remainders', () => {
        it('should handle equal split scenarios', async () => {
            const pot = 10;
            const winners = ['user1', 'user2'];
            await chipsService.updateBalance('user1', 100);
            await chipsService.updateBalance('user2', 100);
            const splitAmount = Math.floor(pot / winners.length);
            expect(splitAmount).toBe(5);
            for (const winner of winners) {
                await chipsService.creditChips(winner, splitAmount);
            }
            expect(await chipsService.getBalance('user1')).toBe(105);
            expect(await chipsService.getBalance('user2')).toBe(105);
        });
        it('should handle remainders with round-robin seat order favoritism', async () => {
            const pot = 11;
            const winners = [
                { userId: 'user1', seatIndex: 2 },
                { userId: 'user2', seatIndex: 0 },
                { userId: 'user3', seatIndex: 1 },
            ];
            for (const winner of winners) {
                await chipsService.updateBalance(winner.userId, 100);
            }
            const baseAmount = Math.floor(pot / winners.length);
            const remainder = pot % winners.length;
            const sortedWinners = [...winners].sort((a, b) => a.seatIndex - b.seatIndex);
            for (let i = 0; i < winners.length; i++) {
                const winner = sortedWinners[i];
                const extraChip = i < remainder ? 1 : 0;
                const totalAmount = baseAmount + extraChip;
                await chipsService.creditChips(winner.userId, totalAmount);
            }
            expect(await chipsService.getBalance('user2')).toBe(104);
            expect(await chipsService.getBalance('user3')).toBe(104);
            expect(await chipsService.getBalance('user1')).toBe(103);
        });
        it('should handle single winner scenario', async () => {
            const pot = 15;
            const winner = 'user1';
            await chipsService.updateBalance(winner, 100);
            await chipsService.creditChips(winner, pot);
            expect(await chipsService.getBalance(winner)).toBe(115);
        });
        it('should handle large remainder scenarios', async () => {
            const pot = 100;
            const winners = [
                { userId: 'user1', seatIndex: 1 },
                { userId: 'user2', seatIndex: 3 },
                { userId: 'user3', seatIndex: 0 },
            ];
            for (const winner of winners) {
                await chipsService.updateBalance(winner.userId, 1000);
            }
            const baseAmount = Math.floor(pot / winners.length);
            const remainder = pot % winners.length;
            const sortedWinners = [...winners].sort((a, b) => a.seatIndex - b.seatIndex);
            for (let i = 0; i < winners.length; i++) {
                const winner = sortedWinners[i];
                const extraChip = i < remainder ? 1 : 0;
                const totalAmount = baseAmount + extraChip;
                await chipsService.creditChips(winner.userId, totalAmount);
            }
            expect(await chipsService.getBalance('user3')).toBe(1034);
            expect(await chipsService.getBalance('user1')).toBe(1033);
            expect(await chipsService.getBalance('user2')).toBe(1033);
        });
    });
    describe('Edge cases', () => {
        it('should handle pot smaller than number of winners', async () => {
            const pot = 2;
            const winners = [
                { userId: 'user1', seatIndex: 0 },
                { userId: 'user2', seatIndex: 1 },
                { userId: 'user3', seatIndex: 2 },
            ];
            for (const winner of winners) {
                await chipsService.updateBalance(winner.userId, 100);
            }
            const baseAmount = Math.floor(pot / winners.length);
            const remainder = pot % winners.length;
            const sortedWinners = [...winners].sort((a, b) => a.seatIndex - b.seatIndex);
            for (let i = 0; i < winners.length; i++) {
                const winner = sortedWinners[i];
                const extraChip = i < remainder ? 1 : 0;
                const totalAmount = baseAmount + extraChip;
                if (totalAmount > 0) {
                    await chipsService.creditChips(winner.userId, totalAmount);
                }
            }
            expect(await chipsService.getBalance('user1')).toBe(101);
            expect(await chipsService.getBalance('user2')).toBe(101);
            expect(await chipsService.getBalance('user3')).toBe(100);
        });
        it('should handle zero pot', async () => {
            const pot = 0;
            const winners = ['user1', 'user2'];
            for (const winner of winners) {
                await chipsService.updateBalance(winner, 100);
            }
            expect(await chipsService.getBalance('user1')).toBe(100);
            expect(await chipsService.getBalance('user2')).toBe(100);
        });
    });
});
//# sourceMappingURL=pot-splitting.spec.js.map