import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../l10n/app_localizations.dart';
import '../widgets/game_button.dart';
import '../services/demo_service.dart';
import 'lobby_screen.dart';
import 'table_screen.dart';
import 'demo_table_screen.dart';

class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context)!;
    
    return Scaffold(
      appBar: AppBar(
        title: const Text('Shing Hasibu Shing'),
        centerTitle: true,
      ),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(
                Icons.casino,
                size: 100,
                color: Colors.blue,
              ),
              const SizedBox(height: 48),
              GameButton(
                text: "🎮 Play with AI",
                onPressed: () {
                  final demoService = DemoService();
                  Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (context) => DemoTableScreen(demoService: demoService),
                    ),
                  );
                },
              ),
              const SizedBox(height: 16),
              GameButton(
                text: l10n.homeCreateTable,
                onPressed: () {
                  Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (context) => const LobbyScreen(isQuickMatch: false),
                    ),
                  );
                },
              ),
              const SizedBox(height: 16),
              GameButton(
                text: l10n.homeFriends,
                onPressed: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Friends feature coming soon!')),
                  );
                },
              ),
            ],
          ),
        ),
      ),
    );
  }
}