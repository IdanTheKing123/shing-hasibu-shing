import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../l10n/app_localizations.dart';
import '../models/game_state.dart';
import '../state/game_actions_provider.dart';
import 'game_button.dart';

class ActionPanel extends ConsumerWidget {
  final GameState gameState;

  const ActionPanel({super.key, required this.gameState});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context)!;
    final gameActions = ref.read(gameActionsProvider.notifier);
    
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
          _buildActionButtons(context, l10n, gameActions),
        ],
      ),
    );
  }

  String _getStatusText(AppLocalizations l10n) {
    if (gameState.isMyTurn) {
      return l10n.tableYourTurn;
    }
    
    switch (gameState.phase) {
      case 'ANTE':
        return 'Ante phase';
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

  Widget _buildActionButtons(BuildContext context, AppLocalizations l10n, GameActionsNotifier gameActions) {
    if (!gameState.isMyTurn) {
      return const SizedBox.shrink();
    }

    switch (gameState.phase) {
      case 'BETTING':
        return Row(
          children: [
            Expanded(
              child: GameButton(
                text: l10n.tablePass,
                onPressed: () => gameActions.pass(gameState.currentRound),
                backgroundColor: Colors.grey,
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: GameButton(
                text: l10n.tableBet,
                onPressed: gameState.myChips >= 1
                    ? () => gameActions.bet(gameState.currentRound)
                    : () {},
                isEnabled: gameState.myChips >= 1,
                backgroundColor: Colors.red,
              ),
            ),
          ],
        );

      case 'CALL_WINDOW':
        return GameButton(
          text: l10n.tableCall,
          onPressed: gameState.myChips >= 1
              ? () => gameActions.call(gameState.currentRound)
              : () {},
          isEnabled: gameState.myChips >= 1,
          backgroundColor: Colors.orange,
        );

      case 'SHOWDOWN':
        return Row(
          children: [
            Expanded(
              child: GameButton(
                text: l10n.tableDeclareNotShing,
                onPressed: () => gameActions.declare(gameState.currentRound, 'NOT_SHING'),
                backgroundColor: Colors.blue,
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: GameButton(
                text: l10n.tableDeclareShing,
                onPressed: () => gameActions.declare(gameState.currentRound, 'SHING'),
                backgroundColor: Colors.green,
              ),
            ),
          ],
        );

      default:
        return const SizedBox.shrink();
    }
  }
}