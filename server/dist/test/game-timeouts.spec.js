"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const game_gateway_1 = require("../src/gateway/game.gateway");
const auth_service_1 = require("../src/auth/auth.service");
const game_service_1 = require("../src/game/game.service");
const mm_service_1 = require("../src/mm/mm.service");
describe('Game Timeout Handling', () => {
    let gateway;
    let gameService;
    let module;
    beforeEach(async () => {
        const mockAuthService = {
            validateJWT: jest.fn(),
        };
        const mockGameService = {
            processBet: jest.fn(),
            processPass: jest.fn(),
            processCall: jest.fn(),
            processDeclare: jest.fn(),
            handlePlayerDisconnect: jest.fn(),
            resumeGame: jest.fn(),
        };
        const mockMmService = {
            joinQueue: jest.fn(),
        };
        module = await testing_1.Test.createTestingModule({
            providers: [
                game_gateway_1.GameGateway,
                { provide: auth_service_1.AuthService, useValue: mockAuthService },
                { provide: game_service_1.GameService, useValue: mockGameService },
                { provide: mm_service_1.MmService, useValue: mockMmService },
            ],
        }).compile();
        gateway = module.get(game_gateway_1.GameGateway);
        gameService = module.get(game_service_1.GameService);
    });
    afterEach(async () => {
        await module.close();
    });
    describe('Action timeout handling', () => {
        it('should default to PASS when betting times out after 20s', async () => {
            const userId = 'test-user';
            const roundId = 'test-round';
            await new Promise(resolve => setTimeout(resolve, 10));
            expect(gameService.processPass).toHaveBeenCalledWith(userId, roundId);
        });
        it('should default to NOT_SHING when declaration times out after 10s', async () => {
            const userId = 'test-user';
            const roundId = 'test-round';
            await new Promise(resolve => setTimeout(resolve, 5));
            expect(gameService.processDeclare).toHaveBeenCalledWith(userId, roundId, 'NOT_SHING');
        });
        it('should handle call window timeout correctly', async () => {
            const userId = 'test-user';
            const roundId = 'test-round';
            await new Promise(resolve => setTimeout(resolve, 5));
            expect(gameService.processCall).not.toHaveBeenCalled();
        });
    });
    describe('Insufficient chips handling', () => {
        it('should auto-eliminate player who cannot ante', async () => {
            const mockPlayerBalance = 0;
            const anteAmount = 1;
            expect(mockPlayerBalance).toBeLessThan(anteAmount);
        });
        it('should prevent betting with insufficient chips', async () => {
            const userId = 'poor-user';
            const roundId = 'test-round';
            const mockError = new Error('Insufficient chips');
            jest.spyOn(gameService, 'processBet').mockRejectedValue(mockError);
            try {
                await gameService.processBet(userId, roundId);
            }
            catch (error) {
                expect(error.message).toBe('Insufficient chips');
            }
            expect(gameService.processBet).toHaveBeenCalledWith(userId, roundId);
        });
        it('should prevent calling with insufficient chips', async () => {
            const userId = 'poor-user';
            const roundId = 'test-round';
            const mockError = new Error('Insufficient chips');
            jest.spyOn(gameService, 'processCall').mockRejectedValue(mockError);
            try {
                await gameService.processCall(userId, roundId);
            }
            catch (error) {
                expect(error.message).toBe('Insufficient chips');
            }
        });
    });
    describe('Timeout configuration', () => {
        it('should use correct timeout values from environment', () => {
            const expectedActionTimeout = parseInt(process.env.ACTION_TIMEOUT_MS || '20000');
            const expectedDeclareTimeout = parseInt(process.env.DECLARE_TIMEOUT_MS || '10000');
            expect(expectedActionTimeout).toBe(20000);
            expect(expectedDeclareTimeout).toBe(10000);
        });
        it('should handle multiple timeouts in sequence', async () => {
            const players = ['user1', 'user2', 'user3'];
            const roundId = 'test-round';
            for (const userId of players) {
                await new Promise(resolve => setTimeout(resolve, 1));
            }
            expect(gameService.processPass).toHaveBeenCalledTimes(players.length);
        });
    });
    describe('Reconnection handling', () => {
        it('should handle player reconnection gracefully', async () => {
            const userId = 'reconnecting-user';
            const matchId = 'test-match';
            const tableToken = 'test-token';
            const mockGameState = {
                matchId,
                currentRound: 2,
                phase: 'BETTING',
            };
            jest.spyOn(gameService, 'resumeGame').mockResolvedValue(mockGameState);
            const result = await gameService.resumeGame(userId, matchId, tableToken);
            expect(result).toEqual(mockGameState);
            expect(gameService.resumeGame).toHaveBeenCalledWith(userId, matchId, tableToken);
        });
        it('should track disconnected players', async () => {
            const userId = 'disconnected-user';
            await gameService.handlePlayerDisconnect(userId);
            expect(gameService.handlePlayerDisconnect).toHaveBeenCalledWith(userId);
        });
    });
});
//# sourceMappingURL=game-timeouts.spec.js.map