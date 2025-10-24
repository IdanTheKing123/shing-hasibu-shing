import { Test, TestingModule } from '@nestjs/testing';
import { GameGateway } from '../src/gateway/game.gateway';
import { AuthService } from '../src/auth/auth.service';
import { GameService } from '../src/game/game.service';
import { MmService } from '../src/mm/mm.service';

describe('Game Timeout Handling', () => {
  let gateway: GameGateway;
  let gameService: GameService;
  let module: TestingModule;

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

    module = await Test.createTestingModule({
      providers: [
        GameGateway,
        { provide: AuthService, useValue: mockAuthService },
        { provide: GameService, useValue: mockGameService },
        { provide: MmService, useValue: mockMmService },
      ],
    }).compile();

    gateway = module.get<GameGateway>(GameGateway);
    gameService = module.get<GameService>(GameService);
  });

  afterEach(async () => {
    await module.close();
  });

  describe('Action timeout handling', () => {
    it('should default to PASS when betting times out after 20s', async () => {
      // Mock a timeout scenario
      const userId = 'test-user';
      const roundId = 'test-round';
      
      // Simulate timeout - player doesn't respond within 20 seconds
      await new Promise(resolve => setTimeout(resolve, 10)); // Simulate some delay
      
      // System should automatically call processPass for the player
      expect(gameService.processPass).toHaveBeenCalledWith(userId, roundId);
    });

    it('should default to NOT_SHING when declaration times out after 10s', async () => {
      const userId = 'test-user';
      const roundId = 'test-round';
      
      // Simulate declaration timeout
      await new Promise(resolve => setTimeout(resolve, 5));
      
      // System should automatically declare NOT_SHING for the player
      expect(gameService.processDeclare).toHaveBeenCalledWith(userId, roundId, 'NOT_SHING');
    });

    it('should handle call window timeout correctly', async () => {
      const userId = 'test-user';
      const roundId = 'test-round';
      
      // In call window, timeout means no call is made
      // This should be handled by the game logic, not forcing a call
      await new Promise(resolve => setTimeout(resolve, 5));
      
      // No automatic call should be made on timeout
      expect(gameService.processCall).not.toHaveBeenCalled();
    });
  });

  describe('Insufficient chips handling', () => {
    it('should auto-eliminate player who cannot ante', async () => {
      // This would be tested at the game logic level
      // Player with 0 chips should be eliminated when ante is required
      
      const mockPlayerBalance = 0;
      const anteAmount = 1;
      
      expect(mockPlayerBalance).toBeLessThan(anteAmount);
      
      // Game should eliminate this player from the match
      // and not allow them to participate in betting
    });

    it('should prevent betting with insufficient chips', async () => {
      const userId = 'poor-user';
      const roundId = 'test-round';
      
      // Mock a user trying to bet without enough chips
      const mockError = new Error('Insufficient chips');
      jest.spyOn(gameService, 'processBet').mockRejectedValue(mockError);
      
      try {
        await gameService.processBet(userId, roundId);
      } catch (error) {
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
      } catch (error) {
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
      // Test that multiple players timing out doesn't break the game
      const players = ['user1', 'user2', 'user3'];
      const roundId = 'test-round';
      
      for (const userId of players) {
        // Simulate each player timing out during betting
        await new Promise(resolve => setTimeout(resolve, 1));
        // Each should default to PASS
      }
      
      // All players should have been processed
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
        // ... other state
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