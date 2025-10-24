import 'seat.dart';

class GameState {
  final String matchId;
  final List<Seat> seats;
  final int pot;
  final String currentRound;
  final int roundLimit;
  final String phase;
  final int dealerSeat;
  final int currentTurnSeat;
  final String? currentPlayerHandle;
  final int timeRemaining;
  final String? myUserId;
  final bool isMyTurn;
  final int myChips;
  final String? commitHash;
  final String? revealCard;

  const GameState({
    required this.matchId,
    required this.seats,
    required this.pot,
    required this.currentRound,
    required this.roundLimit,
    required this.phase,
    required this.dealerSeat,
    required this.currentTurnSeat,
    this.currentPlayerHandle,
    required this.timeRemaining,
    this.myUserId,
    required this.isMyTurn,
    required this.myChips,
    this.commitHash,
    this.revealCard,
  });

  factory GameState.initial() {
    return const GameState(
      matchId: '',
      seats: [],
      pot: 0,
      currentRound: '1',
      roundLimit: 10,
      phase: 'WAITING',
      dealerSeat: 0,
      currentTurnSeat: 0,
      timeRemaining: 0,
      isMyTurn: false,
      myChips: 5,
    );
  }

  factory GameState.fromJson(Map<String, dynamic> json) {
    return GameState(
      matchId: json['matchId'] as String,
      seats: (json['seats'] as List<dynamic>)
          .map((seat) => Seat.fromJson(seat as Map<String, dynamic>))
          .toList(),
      pot: json['pot'] as int,
      currentRound: json['currentRound'].toString(),
      roundLimit: json['roundLimit'] as int,
      phase: json['phase'] as String,
      dealerSeat: json['dealerSeat'] as int,
      currentTurnSeat: json['currentTurnSeat'] as int,
      currentPlayerHandle: json['currentPlayerHandle'] as String?,
      timeRemaining: json['timeRemaining'] as int,
      myUserId: json['myUserId'] as String?,
      isMyTurn: json['isMyTurn'] as bool,
      myChips: json['myChips'] as int,
      commitHash: json['commitHash'] as String?,
      revealCard: json['revealCard'] as String?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'matchId': matchId,
      'seats': seats.map((seat) => seat.toJson()).toList(),
      'pot': pot,
      'currentRound': currentRound,
      'roundLimit': roundLimit,
      'phase': phase,
      'dealerSeat': dealerSeat,
      'currentTurnSeat': currentTurnSeat,
      'currentPlayerHandle': currentPlayerHandle,
      'timeRemaining': timeRemaining,
      'myUserId': myUserId,
      'isMyTurn': isMyTurn,
      'myChips': myChips,
      'commitHash': commitHash,
      'revealCard': revealCard,
    };
  }

  GameState copyWith({
    String? matchId,
    List<Seat>? seats,
    int? pot,
    String? currentRound,
    int? roundLimit,
    String? phase,
    int? dealerSeat,
    int? currentTurnSeat,
    String? currentPlayerHandle,
    int? timeRemaining,
    String? myUserId,
    bool? isMyTurn,
    int? myChips,
    String? commitHash,
    String? revealCard,
  }) {
    return GameState(
      matchId: matchId ?? this.matchId,
      seats: seats ?? this.seats,
      pot: pot ?? this.pot,
      currentRound: currentRound ?? this.currentRound,
      roundLimit: roundLimit ?? this.roundLimit,
      phase: phase ?? this.phase,
      dealerSeat: dealerSeat ?? this.dealerSeat,
      currentTurnSeat: currentTurnSeat ?? this.currentTurnSeat,
      currentPlayerHandle: currentPlayerHandle ?? this.currentPlayerHandle,
      timeRemaining: timeRemaining ?? this.timeRemaining,
      myUserId: myUserId ?? this.myUserId,
      isMyTurn: isMyTurn ?? this.isMyTurn,
      myChips: myChips ?? this.myChips,
      commitHash: commitHash ?? this.commitHash,
      revealCard: revealCard ?? this.revealCard,
    );
  }
}