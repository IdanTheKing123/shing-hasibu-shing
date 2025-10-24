import 'dart:math';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../l10n/app_localizations.dart';
import '../widgets/game_button.dart';
import '../widgets/seat_widget.dart';
import '../widgets/action_panel.dart';
import '../models/game_state.dart';
import '../state/game_state_provider.dart';

class TableScreen extends ConsumerWidget {
  final int tableSize;
  final int roundLimit;
  final String region;

  const TableScreen({
    super.key,
    required this.tableSize,
    required this.roundLimit,
    required this.region,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final gameState = ref.watch(gameStateProvider);
    final l10n = AppLocalizations.of(context)!;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Table'),
        actions: [
          IconButton(
            icon: const Icon(Icons.info_outline),
            onPressed: () => _showGameInfo(context),
          ),
        ],
      ),
      body: Column(
        children: [
          Container(
            padding: const EdgeInsets.all(16),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceAround,
              children: [
                _buildInfoCard('Pot', '${gameState.pot}'),
                _buildInfoCard('Round', '${gameState.currentRound}/$roundLimit'),
                _buildInfoCard('Phase', gameState.phase),
              ],
            ),
          ),
          Expanded(
            child: Stack(
              children: [
                Container(
                  margin: const EdgeInsets.all(32),
                  decoration: BoxDecoration(
                    color: Colors.green.shade800,
                    borderRadius: BorderRadius.circular(100),
                    border: Border.all(color: Colors.brown, width: 8),
                  ),
                  child: Center(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(
                          Icons.casino,
                          size: 48,
                          color: Colors.green.shade100,
                        ),
                        const SizedBox(height: 8),
                        Text(
                          'POT: ${gameState.pot}',
                          style: TextStyle(
                            color: Colors.green.shade100,
                            fontSize: 24,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                ..._buildSeats(gameState),
              ],
            ),
          ),
          ActionPanel(gameState: gameState),
        ],
      ),
    );
  }

  Widget _buildInfoCard(String label, String value) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        child: Column(
          children: [
            Text(
              label,
              style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w500),
            ),
            Text(
              value,
              style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
          ],
        ),
      ),
    );
  }

  List<Widget> _buildSeats(GameState gameState) {
    final seats = <Widget>[];
    
    for (int i = 0; i < tableSize; i++) {
      final seat = gameState.seats.length > i ? gameState.seats[i] : null;
      seats.add(
        Positioned(
          left: _getSeatX(i, tableSize),
          top: _getSeatY(i, tableSize),
          child: SeatWidget(
            seatIndex: i,
            seat: seat,
            isDealer: gameState.dealerSeat == i,
            isCurrentTurn: gameState.currentTurnSeat == i,
          ),
        ),
      );
    }
    
    return seats;
  }

  double _getSeatX(int seatIndex, int totalSeats) {
    final angle = (2 * 3.14159 * seatIndex) / totalSeats - 3.14159 / 2;
    return 150 + 120 * (1 + 0.8 * cos(angle));
  }

  double _getSeatY(int seatIndex, int totalSeats) {
    final angle = (2 * 3.14159 * seatIndex) / totalSeats - 3.14159 / 2;
    return 150 + 120 * (1 + 0.8 * sin(angle));
  }

  void _showGameInfo(BuildContext context) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Game Rules'),
        content: const SingleChildScrollView(
          child: Text(
            'Shing Hasibu Shing Rules:\n\n'
            '• Each round starts with all players anteing 1 chip\n'
            '• Players can BET (declaring "I\'m Shing") or PASS\n'
            '• If someone bets and no one calls, bettor wins immediately\n'
            '• If called, players declare SHING or NOT_SHING\n'
            '• Card is revealed and matching declarations split the pot\n'
            '• Game ends when one player has all chips or round limit reached',
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('OK'),
          ),
        ],
      ),
    );
  }
}