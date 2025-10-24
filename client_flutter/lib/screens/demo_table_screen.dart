import 'dart:math';
import 'package:flutter/material.dart';
import '../l10n/app_localizations.dart';
import '../widgets/game_button.dart';
import '../widgets/seat_widget.dart';
import '../models/game_state.dart';
import '../services/demo_service.dart';

class DemoTableScreen extends StatefulWidget {
  final DemoService demoService;

  const DemoTableScreen({super.key, required this.demoService});

  @override
  State<DemoTableScreen> createState() => _DemoTableScreenState();
}

class _DemoTableScreenState extends State<DemoTableScreen> {
  late GameState gameState;

  @override
  void initState() {
    super.initState();
    gameState = widget.demoService.createDemoGameState();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Shing Hasibu Shing - Demo'),
        backgroundColor: Colors.green.shade700,
      ),
      body: Column(
        children: [
          // Demo Status Banner
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(16),
            color: Colors.blue.shade100,
            child: Row(
              children: [
                Icon(Icons.smart_toy, color: Colors.blue.shade700),
                const SizedBox(width: 8),
                Text(
                  '🤖 Playing with AI Opponents - Single Player Mode',
                  style: TextStyle(
                    color: Colors.blue.shade700,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
          ),
          
          // Game Info
          Container(
            padding: const EdgeInsets.all(16),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceAround,
              children: [
                _buildInfoCard('Pot', '${gameState.pot}'),
                _buildInfoCard('Round', '${gameState.currentRound}/10'),
                _buildInfoCard('Phase', gameState.phase),
              ],
            ),
          ),
          
          // Game Table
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
                        const SizedBox(height: 8),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                          decoration: BoxDecoration(
                            color: Colors.blue,
                            borderRadius: BorderRadius.circular(15),
                          ),
                          child: Text(
                            'AI DEMO',
                            style: TextStyle(
                              color: Colors.white,
                              fontSize: 12,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                ..._buildSeats(),
              ],
            ),
          ),
          
          // Action Panel
          _buildActionPanel(l10n),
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

  List<Widget> _buildSeats() {
    final seats = <Widget>[];
    
    for (int i = 0; i < gameState.seats.length; i++) {
      final seat = gameState.seats[i];
      seats.add(
        Positioned(
          left: _getSeatX(i, gameState.seats.length),
          top: _getSeatY(i, gameState.seats.length),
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
    final angle = (2 * pi * seatIndex) / totalSeats - pi / 2;
    return 150 + 120 * (1 + 0.8 * cos(angle));
  }

  double _getSeatY(int seatIndex, int totalSeats) {
    final angle = (2 * pi * seatIndex) / totalSeats - pi / 2;
    return 150 + 120 * (1 + 0.8 * sin(angle));
  }

  Widget _buildActionPanel(AppLocalizations l10n) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Theme.of(context).cardColor,
        borderRadius: const BorderRadius.only(
          topLeft: Radius.circular(20),
          topRight: Radius.circular(20),
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.1),
            blurRadius: 10,
            offset: const Offset(0, -5),
          ),
        ],
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (gameState.timeRemaining > 0)
            LinearProgressIndicator(
              value: gameState.timeRemaining / 20000,
              backgroundColor: Colors.grey.shade300,
              valueColor: AlwaysStoppedAnimation<Color>(
                gameState.timeRemaining < 5000 ? Colors.red : Colors.blue,
              ),
            ),
          const SizedBox(height: 16),
          Text(
            _getStatusText(l10n),
            style: Theme.of(context).textTheme.titleMedium,
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 16),
          _buildActionButtons(l10n),
        ],
      ),
    );
  }

  String _getStatusText(AppLocalizations l10n) {
    if (gameState.isMyTurn) {
      return l10n.tableYourTurn;
    }
    
    switch (gameState.phase) {
      case 'BETTING':
        return '${gameState.currentPlayerHandle}\'s turn to bet';
      case 'CALL_WINDOW':
        return 'Call window open';
      case 'SHOWDOWN':
        return 'Declaring cards...';
      default:
        return l10n.tableWaiting;
    }
  }

  Widget _buildActionButtons(AppLocalizations l10n) {
    if (!gameState.isMyTurn) {
      return Container(
        padding: const EdgeInsets.all(16),
        child: Text(
          'Waiting for other players...',
          style: TextStyle(
            color: Colors.grey.shade600,
            fontSize: 16,
          ),
        ),
      );
    }

    switch (gameState.phase) {
      case 'BETTING':
        return Row(
          children: [
            Expanded(
              child: GameButton(
                text: l10n.tablePass,
                onPressed: () => _handleAction('PASS'),
                backgroundColor: Colors.grey,
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: GameButton(
                text: l10n.tableBet,
                onPressed: gameState.myChips >= 1 ? () => _handleAction('BET') : () {},
                isEnabled: gameState.myChips >= 1,
                backgroundColor: Colors.red,
              ),
            ),
          ],
        );

      case 'CALL_WINDOW':
        return GameButton(
          text: l10n.tableCall,
          onPressed: gameState.myChips >= 1 ? () => _handleAction('CALL') : () {},
          isEnabled: gameState.myChips >= 1,
          backgroundColor: Colors.orange,
        );

      case 'SHOWDOWN':
        return Row(
          children: [
            Expanded(
              child: GameButton(
                text: l10n.tableDeclareNotShing,
                onPressed: () => _handleAction('DECLARE_NOT_SHING'),
                backgroundColor: Colors.blue,
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: GameButton(
                text: l10n.tableDeclareShing,
                onPressed: () => _handleAction('DECLARE_SHING'),
                backgroundColor: Colors.green,
              ),
            ),
          ],
        );

      default:
        return const SizedBox.shrink();
    }
  }

  void _handleAction(String action) {
    setState(() {
      gameState = widget.demoService.updateDemoGameForAction(gameState, action);
    });

    // Simulate opponent actions
    widget.demoService.simulateOpponentActions(gameState, (newState) {
      if (mounted) {
        setState(() {
          gameState = newState;
        });
      }
    });

    // Show action feedback
    String message = '';
    switch (action) {
      case 'BET':
        message = '🎲 You bet 1 chip! Declaring "I\'m Shing"';
        break;
      case 'PASS':
        message = '👋 You passed this round';
        break;
      case 'CALL':
        message = '📢 You called the bet!';
        break;
      case 'DECLARE_SHING':
        message = '✨ You declared SHING!';
        break;
      case 'DECLARE_NOT_SHING':
        message = '🚫 You declared NOT SHING!';
        break;
    }

    if (message.isNotEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(message),
          duration: const Duration(seconds: 2),
        ),
      );
    }
  }
}