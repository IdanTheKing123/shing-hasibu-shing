class Seat {
  final String userId;
  final String handle;
  final int chips;
  final bool isActive;

  const Seat({
    required this.userId,
    required this.handle,
    required this.chips,
    this.isActive = true,
  });

  factory Seat.fromJson(Map<String, dynamic> json) {
    return Seat(
      userId: json['userId'] as String,
      handle: json['handle'] as String,
      chips: json['chips'] as int,
      isActive: json['isActive'] as bool? ?? true,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'userId': userId,
      'handle': handle,
      'chips': chips,
      'isActive': isActive,
    };
  }

  Seat copyWith({
    String? userId,
    String? handle,
    int? chips,
    bool? isActive,
  }) {
    return Seat(
      userId: userId ?? this.userId,
      handle: handle ?? this.handle,
      chips: chips ?? this.chips,
      isActive: isActive ?? this.isActive,
    );
  }
}