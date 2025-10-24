import 'package:flutter/material.dart';

class AppLocalizations {
  static const LocalizationsDelegate<AppLocalizations> delegate =
      _AppLocalizationsDelegate();

  static AppLocalizations? of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations);
  }

  const AppLocalizations(this.locale);
  final Locale locale;

  static const _localizedValues = <String, Map<String, String>>{
    'en': {
      'table.bet': 'Bet (I\'m Shing)',
      'table.pass': 'Pass',
      'table.call': 'Call',
      'table.declareShing': 'Declare: SHING',
      'table.declareNotShing': 'Declare: NOT SHING',
      'table.yourTurn': 'Your turn',
      'table.waiting': 'Waiting for other players…',
      'home.playQuick': 'Quick Match',
      'home.createTable': 'Create Table',
      'home.friends': 'Friends',
    },
    'es': {
      'table.bet': 'Apostar (Soy Shing)',
      'table.pass': 'Pasar',
      'table.call': 'Igualar',
      'table.declareShing': 'Declarar: SHING',
      'table.declareNotShing': 'Declarar: NO SHING',
      'table.yourTurn': 'Tu turno',
      'table.waiting': 'Esperando otros jugadores…',
      'home.playQuick': 'Partida Rápida',
      'home.createTable': 'Crear Mesa',
      'home.friends': 'Amigos',
    },
  };

  String get tableBet => _localizedValues[locale.languageCode]?['table.bet'] ?? 'Bet (I\'m Shing)';
  String get tablePass => _localizedValues[locale.languageCode]?['table.pass'] ?? 'Pass';
  String get tableCall => _localizedValues[locale.languageCode]?['table.call'] ?? 'Call';
  String get tableDeclareShing => _localizedValues[locale.languageCode]?['table.declareShing'] ?? 'Declare: SHING';
  String get tableDeclareNotShing => _localizedValues[locale.languageCode]?['table.declareNotShing'] ?? 'Declare: NOT SHING';
  String get tableYourTurn => _localizedValues[locale.languageCode]?['table.yourTurn'] ?? 'Your turn';
  String get tableWaiting => _localizedValues[locale.languageCode]?['table.waiting'] ?? 'Waiting for other players…';
  String get homePlayQuick => _localizedValues[locale.languageCode]?['home.playQuick'] ?? 'Quick Match';
  String get homeCreateTable => _localizedValues[locale.languageCode]?['home.createTable'] ?? 'Create Table';
  String get homeFriends => _localizedValues[locale.languageCode]?['home.friends'] ?? 'Friends';
}

class _AppLocalizationsDelegate extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  bool isSupported(Locale locale) => ['en', 'es', 'pt', 'hi', 'zh'].contains(locale.languageCode);

  @override
  Future<AppLocalizations> load(Locale locale) async {
    return AppLocalizations(locale);
  }

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}