import 'package:flutter/material.dart';
import '../models/seat.dart';

class SeatWidget extends StatelessWidget {
  final int seatIndex;
  final Seat? seat;
  final bool isDealer;
  final bool isCurrentTurn;

  const SeatWidget({
    super.key,
    required this.seatIndex,
    this.seat,
    this.isDealer = false,
    this.isCurrentTurn = false,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 80,
      height: 100,
      decoration: BoxDecoration(
        color: _getBackgroundColor(),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: _getBorderColor(),
          width: isCurrentTurn ? 3 : 1,
        ),
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          if (seat != null) ...[
            CircleAvatar(
              radius: 20,
              backgroundColor: Colors.blue.shade300,
              child: Text(
                seat!.handle.substring(0, 1).toUpperCase(),
                style: const TextStyle(
                  color: Colors.white,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
            const SizedBox(height: 4),
            Text(
              seat!.handle,
              style: const TextStyle(
                fontSize: 10,
                fontWeight: FontWeight.w500,
              ),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
            ),
            Text(
              '${seat!.chips}',
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.bold,
                color: Colors.green.shade700,
              ),
            ),
            if (isDealer)
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 1),
                decoration: BoxDecoration(
                  color: Colors.orange,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: const Text(
                  'D',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 8,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
          ] else ...[
            Icon(
              Icons.person_add_outlined,
              size: 32,
              color: Colors.grey.shade400,
            ),
            const SizedBox(height: 4),
            Text(
              'Empty',
              style: TextStyle(
                fontSize: 10,
                color: Colors.grey.shade600,
              ),
            ),
          ],
        ],
      ),
    );
  }

  Color _getBackgroundColor() {
    if (seat == null) return Colors.grey.shade100;
    if (isCurrentTurn) return Colors.blue.shade50;
    return Colors.white;
  }

  Color _getBorderColor() {
    if (isCurrentTurn) return Colors.blue;
    if (seat != null) return Colors.grey.shade300;
    return Colors.grey.shade200;
  }
}