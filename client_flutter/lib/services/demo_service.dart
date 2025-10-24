import 'dart:convert';
import 'dart:math';
import 'package:dio/dio.dart';
import '../models/game_state.dart';
import '../models/seat.dart';

class DemoService {
  final Dio _dio = Dio();
  final String baseUrl = 'http://localhost:3000';
  String? _authToken;
  String? _userId;

  Future<bool> register(String handle) async {
    // Skip server registration for offline demo
    _authToken = 'demo-token-123';
    _userId = 'demo-user-${DateTime.now().millisecondsSinceEpoch}';
    return true;
  }

  GameState createDemoGameState() {
    // Create a demo game state with multiple players
    final demoSeats = [
      Seat(userId: _userId ?? '1', handle: 'You', chips: 95),
      Seat(userId: '2', handle: 'Alice', chips: 120),
      Seat(userId: '3', handle: 'Bob', chips: 80),
      Seat(userId: '4', handle: 'Carol', chips: 110),
      Seat(userId: '5', handle: 'Dave', chips: 90),
    ];

    return GameState(
      matchId: 'demo-match-123',
      seats: demoSeats,
      pot: 25,
      currentRound: '3',
      roundLimit: 10,
      phase: 'BETTING',
      dealerSeat: 1,
      currentTurnSeat: 0, // Your turn
      currentPlayerHandle: 'You',
      timeRemaining: 15000,
      myUserId: _userId,
      isMyTurn: true,
      myChips: 95,
      commitHash: 'abc123...',
      revealCard: null,
    );
  }

  GameState updateDemoGameForAction(GameState currentState, String action) {
    final random = Random();
    
    switch (action) {
      case 'BET':
        return currentState.copyWith(
          pot: currentState.pot + 1,
          myChips: currentState.myChips - 1,
          phase: 'CALL_WINDOW',
          isMyTurn: false,
          currentTurnSeat: 1,
          currentPlayerHandle: 'Alice',
        );
        
      case 'PASS':
        return currentState.copyWith(
          isMyTurn: false,
          currentTurnSeat: 1,
          currentPlayerHandle: 'Alice',
        );
        
      case 'CALL':
        return currentState.copyWith(
          pot: currentState.pot + 1,
          myChips: currentState.myChips - 1,
          phase: 'SHOWDOWN',
          isMyTurn: true,
          timeRemaining: 10000,
        );
        
      default:
        return currentState;
    }
  }

  Future<void> simulateOpponentActions(GameState gameState, Function(GameState) onUpdate) async {
    await Future.delayed(const Duration(seconds: 2));
    
    if (!gameState.isMyTurn && gameState.phase == 'BETTING') {
      // Simulate Alice betting
      final newState = gameState.copyWith(
        pot: gameState.pot + 1,
        phase: 'CALL_WINDOW',
        currentPlayerHandle: 'Waiting for calls...',
      );
      onUpdate(newState);
      
      await Future.delayed(const Duration(seconds: 2));
      
      // Simulate Bob calling
      final finalState = newState.copyWith(
        pot: newState.pot + 1,
        phase: 'SHOWDOWN',
        isMyTurn: true,
        currentPlayerHandle: 'Your turn to declare',
        timeRemaining: 10000,
      );
      onUpdate(finalState);
    }
  }

  String? get authToken => _authToken;
  String? get userId => _userId;
}