import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/game_state.dart';
import '../models/seat.dart';
import '../services/ws_client.dart';

final gameStateProvider = StateNotifierProvider<GameStateNotifier, GameState>((ref) {
  return GameStateNotifier(ref.read(wsClientProvider));
});

class GameStateNotifier extends StateNotifier<GameState> {
  final WSClient _wsClient;

  GameStateNotifier(this._wsClient) : super(GameState.initial()) {
    _wsClient.onGameStateUpdate = (newState) {
      state = newState;
    };
  }

  void updateState(GameState newState) {
    state = newState;
  }

  void updatePot(int newPot) {
    state = state.copyWith(pot: newPot);
  }

  void updatePhase(String newPhase) {
    state = state.copyWith(phase: newPhase);
  }

  void updateTimer(int timeRemaining) {
    state = state.copyWith(timeRemaining: timeRemaining);
  }

  void updateSeats(List<Map<String, dynamic>> seatsData) {
    final seats = seatsData.map((seatData) => 
      Seat.fromJson(seatData)).toList();
    state = state.copyWith(seats: seats);
  }

  void rotateDealer(int newDealerSeat) {
    state = state.copyWith(dealerSeat: newDealerSeat);
  }

  void setCommitHash(String hash) {
    state = state.copyWith(commitHash: hash);
  }

  void revealCard(String card, String nonce) {
    state = state.copyWith(revealCard: card);
  }
}