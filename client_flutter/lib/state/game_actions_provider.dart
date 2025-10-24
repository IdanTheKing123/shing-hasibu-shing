import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../services/ws_client.dart';

final gameActionsProvider = StateNotifierProvider<GameActionsNotifier, void>((ref) {
  return GameActionsNotifier(ref.read(wsClientProvider));
});

class GameActionsNotifier extends StateNotifier<void> {
  final WSClient _wsClient;

  GameActionsNotifier(this._wsClient) : super(null);

  Future<void> bet(String roundId) async {
    await _wsClient.sendAction('act.bet', {'roundId': roundId});
  }

  Future<void> pass(String roundId) async {
    await _wsClient.sendAction('act.pass', {'roundId': roundId});
  }

  Future<void> call(String roundId) async {
    await _wsClient.sendAction('act.call', {'roundId': roundId});
  }

  Future<void> declare(String roundId, String choice) async {
    await _wsClient.sendAction('act.declare', {
      'roundId': roundId,
      'choice': choice,
    });
  }
}