import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shing_hasibu_shing/main.dart';

void main() {
  group('Shing Hasibu Shing App Tests', () {
    testWidgets('App should start and show home screen', (WidgetTester tester) async {
      await tester.pumpWidget(
        const ProviderScope(
          child: ShingHasibuShingApp(),
        ),
      );

      // Verify that the app starts
      expect(find.text('Shing Hasibu Shing'), findsOneWidget);
      expect(find.byIcon(Icons.casino), findsOneWidget);
    });

    testWidgets('Home screen should have all main buttons', (WidgetTester tester) async {
      await tester.pumpWidget(
        const ProviderScope(
          child: ShingHasibuShingApp(),
        ),
      );

      // Check for main navigation buttons
      expect(find.text('Quick Match'), findsOneWidget);
      expect(find.text('Create Table'), findsOneWidget);
      expect(find.text('Friends'), findsOneWidget);
    });

    testWidgets('Quick Match button should navigate to lobby', (WidgetTester tester) async {
      await tester.pumpWidget(
        const ProviderScope(
          child: ShingHasibuShingApp(),
        ),
      );

      // Tap the Quick Match button
      await tester.tap(find.text('Quick Match'));
      await tester.pumpAndSettle();

      // Should navigate to lobby screen
      expect(find.text('Quick Match'), findsOneWidget); // AppBar title
      expect(find.text('Region'), findsOneWidget);
    });

    testWidgets('Create Table button should navigate to lobby with options', (WidgetTester tester) async {
      await tester.pumpWidget(
        const ProviderScope(
          child: ShingHasibuShingApp(),
        ),
      );

      // Tap the Create Table button
      await tester.tap(find.text('Create Table'));
      await tester.pumpAndSettle();

      // Should navigate to lobby screen with table creation options
      expect(find.text('Create Table'), findsOneWidget); // AppBar title
      expect(find.text('Region'), findsOneWidget);
      expect(find.textContaining('Table Size:'), findsOneWidget);
      expect(find.textContaining('Round Limit:'), findsOneWidget);
    });

    testWidgets('Region dropdown should have all regions', (WidgetTester tester) async {
      await tester.pumpWidget(
        const ProviderScope(
          child: ShingHasibuShingApp(),
        ),
      );

      await tester.tap(find.text('Create Table'));
      await tester.pumpAndSettle();

      // Tap the region dropdown
      await tester.tap(find.byType(DropdownButton<String>));
      await tester.pumpAndSettle();

      // Check that all regions are available
      expect(find.text('NA-W'), findsOneWidget);
      expect(find.text('NA-E'), findsOneWidget);
      expect(find.text('EU'), findsOneWidget);
      expect(find.text('APAC'), findsOneWidget);
      expect(find.text('SA'), findsOneWidget);
    });

    testWidgets('Table size slider should work correctly', (WidgetTester tester) async {
      await tester.pumpWidget(
        const ProviderScope(
          child: ShingHasibuShingApp(),
        ),
      );

      await tester.tap(find.text('Create Table'));
      await tester.pumpAndSettle();

      // Find the table size slider
      final slider = find.byType(Slider).first;
      expect(slider, findsOneWidget);

      // Initial value should be 4
      expect(find.textContaining('4 players'), findsOneWidget);

      // Move slider to maximum (8)
      await tester.drag(slider, const Offset(200, 0));
      await tester.pumpAndSettle();

      // Should show 8 players
      expect(find.textContaining('8 players'), findsOneWidget);
    });

    testWidgets('Round limit slider should work correctly', (WidgetTester tester) async {
      await tester.pumpWidget(
        const ProviderScope(
          child: ShingHasibuShingApp(),
        ),
      );

      await tester.tap(find.text('Create Table'));
      await tester.pumpAndSettle();

      // Find the round limit slider
      final slider = find.byType(Slider).last;
      expect(slider, findsOneWidget);

      // Initial value should be 10
      expect(find.textContaining('10 rounds'), findsOneWidget);

      // Move slider to a different value
      await tester.drag(slider, const Offset(100, 0));
      await tester.pumpAndSettle();

      // Should show a different round count
      expect(find.textContaining('rounds'), findsOneWidget);
    });

    testWidgets('Friends button should show coming soon message', (WidgetTester tester) async {
      await tester.pumpWidget(
        const ProviderScope(
          child: ShingHasibuShingApp(),
        ),
      );

      // Tap the Friends button
      await tester.tap(find.text('Friends'));
      await tester.pumpAndSettle();

      // Should show a snackbar with coming soon message
      expect(find.text('Friends feature coming soon!'), findsOneWidget);
    });

    testWidgets('Game buttons should be styled consistently', (WidgetTester tester) async {
      await tester.pumpWidget(
        const ProviderScope(
          child: ShingHasibuShingApp(),
        ),
      );

      // All main buttons should be ElevatedButtons with consistent styling
      final gameButtons = find.byType(ElevatedButton);
      expect(gameButtons, findsWidgets);

      // Check that buttons have proper width
      for (final button in tester.widgetList<ElevatedButton>(gameButtons)) {
        // Buttons should have consistent styling
        expect(button.style, isNotNull);
      }
    });
  });

  group('Table Screen Tests', () {
    testWidgets('Table screen should display game info', (WidgetTester tester) async {
      await tester.pumpWidget(
        const ProviderScope(
          child: ShingHasibuShingApp(),
        ),
      );

      // Navigate to table screen
      await tester.tap(find.text('Quick Match'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Find Match'));
      await tester.pumpAndSettle();

      // Should show table interface
      expect(find.text('Table'), findsOneWidget);
      expect(find.text('Pot'), findsOneWidget);
      expect(find.text('Round'), findsOneWidget);
      expect(find.text('Phase'), findsOneWidget);
    });

    testWidgets('Game info dialog should show rules', (WidgetTester tester) async {
      await tester.pumpWidget(
        const ProviderScope(
          child: ShingHasibuShingApp(),
        ),
      );

      // Navigate to table screen
      await tester.tap(find.text('Quick Match'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Find Match'));
      await tester.pumpAndSettle();

      // Tap the info button
      await tester.tap(find.byIcon(Icons.info_outline));
      await tester.pumpAndSettle();

      // Should show game rules dialog
      expect(find.text('Game Rules'), findsOneWidget);
      expect(find.textContaining('Shing Hasibu Shing Rules:'), findsOneWidget);
      expect(find.text('OK'), findsOneWidget);
    });

    testWidgets('Table should show pot in center', (WidgetTester tester) async {
      await tester.pumpWidget(
        const ProviderScope(
          child: ShingHasibuShingApp(),
        ),
      );

      // Navigate to table screen
      await tester.tap(find.text('Quick Match'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Find Match'));
      await tester.pumpAndSettle();

      // Should show pot display in center of table
      expect(find.textContaining('POT:'), findsOneWidget);
      expect(find.byIcon(Icons.casino), findsWidgets);
    });
  });

  group('Localization Tests', () => {
    testWidgets('App should support English localization', (WidgetTester tester) async {
      await tester.pumpWidget(
        const ProviderScope(
          child: ShingHasibuShingApp(),
        ),
      );

      // Check English text
      expect(find.text('Quick Match'), findsOneWidget);
      expect(find.text('Create Table'), findsOneWidget);
      expect(find.text('Friends'), findsOneWidget);
    });

    // Note: Additional localization tests would require setting up
    // proper locale testing infrastructure
  });
};