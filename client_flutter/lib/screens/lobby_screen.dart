import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../widgets/game_button.dart';
import 'table_screen.dart';

class LobbyScreen extends ConsumerStatefulWidget {
  final bool isQuickMatch;
  
  const LobbyScreen({super.key, required this.isQuickMatch});

  @override
  ConsumerState<LobbyScreen> createState() => _LobbyScreenState();
}

class _LobbyScreenState extends ConsumerState<LobbyScreen> {
  int selectedTableSize = 4;
  int selectedRoundLimit = 10;
  String selectedRegion = 'NA-W';
  
  final List<String> regions = ['NA-W', 'NA-E', 'EU', 'APAC', 'SA'];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.isQuickMatch ? 'Quick Match' : 'Create Table'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Region',
                      style: Theme.of(context).textTheme.titleMedium,
                    ),
                    const SizedBox(height: 8),
                    DropdownButton<String>(
                      value: selectedRegion,
                      isExpanded: true,
                      items: regions.map((region) {
                        return DropdownMenuItem(
                          value: region,
                          child: Text(region),
                        );
                      }).toList(),
                      onChanged: (value) {
                        setState(() {
                          selectedRegion = value!;
                        });
                      },
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
            if (!widget.isQuickMatch) ...[
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Table Size: $selectedTableSize players',
                        style: Theme.of(context).textTheme.titleMedium,
                      ),
                      Slider(
                        value: selectedTableSize.toDouble(),
                        min: 4,
                        max: 8,
                        divisions: 4,
                        label: selectedTableSize.toString(),
                        onChanged: (value) {
                          setState(() {
                            selectedTableSize = value.round();
                          });
                        },
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 16),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Round Limit: $selectedRoundLimit rounds',
                        style: Theme.of(context).textTheme.titleMedium,
                      ),
                      Slider(
                        value: selectedRoundLimit.toDouble(),
                        min: 5,
                        max: 20,
                        divisions: 15,
                        label: selectedRoundLimit.toString(),
                        onChanged: (value) {
                          setState(() {
                            selectedRoundLimit = value.round();
                          });
                        },
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 32),
            ],
            const Spacer(),
            GameButton(
              text: widget.isQuickMatch ? 'Find Match' : 'Create Table',
              onPressed: () {
                Navigator.push(
                  context,
                  MaterialPageRoute(
                    builder: (context) => TableScreen(
                      tableSize: selectedTableSize,
                      roundLimit: selectedRoundLimit,
                      region: selectedRegion,
                    ),
                  ),
                );
              },
            ),
          ],
        ),
      ),
    );
  }
}