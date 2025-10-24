import 'dart:convert';
import 'dart:io';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:web_socket_channel/web_socket_channel.dart';
import 'package:logger/logger.dart';
import '../models/game_state.dart';

final wsClientProvider = Provider<WSClient>((ref) {
  return WSClient();
});

class WSClient {
  WebSocketChannel? _channel;
  final Logger _logger = Logger();
  String? _authToken;
  Function(GameState)? onGameStateUpdate;
  Function(String, Map<String, dynamic>)? onEvent;
  
  bool get isConnected => _channel != null;

  Future<void> connect(String url, String authToken) async {
    _authToken = authToken;
    
    try {
      _channel = WebSocketChannel.connect(Uri.parse(url));
      
      _channel!.stream.listen(
        _handleMessage,
        onError: (error) {
          _logger.e('WebSocket error: $error');
          _reconnect();
        },
        onDone: () {
          _logger.i('WebSocket connection closed');
          _reconnect();
        },
      );

      await _authenticate();
      _logger.i('WebSocket connected and authenticated');
    } catch (e) {
      _logger.e('Failed to connect: $e');
      throw Exception('Failed to connect to server');
    }
  }

  Future<void> _authenticate() async {
    await _sendMessage({
      't': DateTime.now().millisecondsSinceEpoch,
      'op': 'REQ',
      'type': 'auth.login',
      'rid': _generateRequestId(),
      'data': {'jwt': _authToken},
    });
  }

  void _handleMessage(dynamic data) {
    try {
      final message = jsonDecode(data as String) as Map<String, dynamic>;
      final op = message['op'] as String;
      final type = message['type'] as String;
      final messageData = message['data'] as Map<String, dynamic>? ?? {};

      _logger.d('Received: $type');

      switch (op) {
        case 'EVENT':
          _handleEvent(type, messageData);
          break;
        case 'ACK':
          _handleAck(type, messageData);
          break;
        case 'ERR':
          _handleError(type, messageData);
          break;
      }
    } catch (e) {
      _logger.e('Error parsing message: $e');
    }
  }

  void _handleEvent(String type, Map<String, dynamic> data) {
    switch (type) {
      case 'room.state':
        final gameState = GameState.fromJson(data);
        onGameStateUpdate?.call(gameState);
        break;
      case 'round.phase':
        onEvent?.call(type, data);
        break;
      case 'round.timer':
        onEvent?.call(type, data);
        break;
      case 'round.commit':
        onEvent?.call(type, data);
        break;
      case 'round.reveal':
        onEvent?.call(type, data);
        break;
      case 'pot.update':
        onEvent?.call(type, data);
        break;
      case 'chips.update':
        onEvent?.call(type, data);
        break;
      case 'seat.rotate':
        onEvent?.call(type, data);
        break;
      case 'room.end':
        onEvent?.call(type, data);
        break;
    }
  }

  void _handleAck(String type, Map<String, dynamic> data) {
    _logger.d('Acknowledged: $type');
  }

  void _handleError(String type, Map<String, dynamic> data) {
    _logger.e('Error received: $type - $data');
  }

  Future<void> sendAction(String actionType, Map<String, dynamic> data) async {
    await _sendMessage({
      't': DateTime.now().millisecondsSinceEpoch,
      'op': 'REQ',
      'type': actionType,
      'rid': _generateRequestId(),
      'data': data,
    });
  }

  Future<void> joinMatchmaking(String region, int tableSize) async {
    await sendAction('mm.join', {
      'region': region,
      'tableSize': tableSize,
    });
  }

  Future<void> resumeRoom(String matchId, String tableToken) async {
    await sendAction('room.resume', {
      'matchId': matchId,
      'tableToken': tableToken,
    });
  }

  Future<void> _sendMessage(Map<String, dynamic> message) async {
    if (_channel == null) {
      throw Exception('Not connected');
    }
    
    final jsonMessage = jsonEncode(message);
    _channel!.sink.add(jsonMessage);
    _logger.d('Sent: ${message['type']}');
  }

  String _generateRequestId() {
    return DateTime.now().millisecondsSinceEpoch.toString();
  }

  void _reconnect() {
    Future.delayed(const Duration(seconds: 5), () {
      if (_authToken != null) {
        connect('ws://localhost:3000', _authToken!);
      }
    });
  }

  void disconnect() {
    _channel?.sink.close();
    _channel = null;
  }
}