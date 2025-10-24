# Shing Hasibu Shing - Multiplayer Game

A real-time, cross-platform multiplayer game where players worldwide can connect and play Shing Hasibu Shing following a defined ruleset with authoritative backend architecture.

## Overview

Shing Hasibu Shing is a card game played with 8 cards (1 SHING, 7 BLANK) where players bet on whether the hidden card is SHING or BLANK. The game features:

- Real-time multiplayer gameplay for 4-8 players
- Cross-platform support (Web, iOS, Android)
- Authoritative server with anti-cheat measures
- Commit-reveal randomness system
- Global matchmaking with regional optimization

## Architecture

### Client (Flutter)
- **Framework**: Flutter 3.13+ with null safety
- **State Management**: Riverpod
- **WebSocket**: web_socket_channel
- **Platforms**: iOS, Android, Web

### Server (NestJS)
- **Framework**: NestJS with TypeScript
- **Database**: PostgreSQL 15
- **Cache/PubSub**: Redis
- **WebSocket**: Native ws library
- **Authentication**: JWT with OAuth2.1

### Infrastructure
- **Container**: Kubernetes (GKE/EKS)
- **Load Balancer**: NGINX Ingress
- **CDN**: CloudFront/Fastly
- **Monitoring**: OpenTelemetry + Prometheus + Grafana

## Game Rules

### Setup
- Table size: 4-8 players
- Each player starts with 5 chips (configurable)
- Server shuffles 8 cards (1 SHING, 7 BLANK) and selects 1 randomly into the "Bag"

### Round Flow
1. **ANTE**: All players ante 1 chip (auto-elimination if insufficient)
2. **BETTING**: Players take turns to BET ("I'm Shing") or PASS
3. **CALL WINDOW**: Non-bettors may CALL the most recent bet
4. **SHOWDOWN**: Players declare SHING or NOT_SHING if called
5. **REVEAL**: Server reveals card, matching declarations split pot
6. **ROTATE**: Dealer advances, start next round

### Timeouts
- Action timeout: 20s (defaults to PASS)
- Declaration timeout: 10s (defaults to NOT_SHING)

## Quick Start

### Prerequisites
- Node.js 18+
- Flutter 3.13+
- PostgreSQL 15
- Redis 7

### Server Setup
```bash
cd server
npm install
cp .env.example .env
# Edit .env with your database URLs
npm run start:dev
```

### Client Setup
```bash
cd client_flutter
flutter pub get
flutter run -d chrome
```

### 🎮 AI Demo Mode
Click **"🎮 Play with AI"** for instant offline gameplay:
- No server setup required
- 4 AI opponents with realistic behaviors  
- Full game simulation
- Perfect for testing and demonstrations

### Database Setup
```sql
-- Run the migration script
psql -d shing_db -f server/src/database/migrations/001-initial-schema.sql
```

## Development

### Running Tests
```bash
# Server tests
cd server
npm run test
npm run test:e2e
npm run test:cov

# Client tests
cd client_flutter
flutter test --coverage
```

### Linting & Type Checking
```bash
# Server
cd server
npm run lint
npm run typecheck

# Client
cd client_flutter
flutter analyze
```

## API Documentation

### WebSocket Protocol

All messages follow this envelope:
```json
{
  "t": 1730000000123,
  "op": "EVENT|REQ|ACK|ERR", 
  "type": "string",
  "rid": "optional-request-id",
  "data": {}
}
```

### Key Events
- `auth.login` - Authenticate with JWT
- `mm.join` - Join matchmaking queue
- `room.state` - Full game state snapshot
- `act.bet/pass/call/declare` - Game actions

### REST Endpoints
- `POST /v1/auth/refresh` - Refresh JWT tokens
- `GET /v1/profile/me` - Get user profile  
- `GET /v1/leaderboard/global` - Global rankings

## Security Features

### Anti-Cheat
- Commit-reveal randomness with SHA256 hashing
- Server-side validation of all actions
- Rate limiting (60 messages/10s per connection)
- Action sequence validation with monotonic counters

### Data Protection
- PII encrypted at rest (AES-256-GCM)
- TLS 1.3 for all connections
- JWT with short expiration (15m access, 7d refresh)
- No real-money gambling (virtual chips only)

## Monitoring

### Metrics Tracked
- RTT (p50/p95) by region
- Active tables and players
- Match duration
- Error rates by code
- Potential cheat attempts

### Health Endpoints
- `/health` - Basic health check
- `/metrics` - Prometheus metrics
- `/ready` - Readiness probe

## Deployment

### CI/CD Pipeline
GitHub Actions automatically:
1. Runs all tests (unit, integration, load)
2. Performs security scans
3. Builds client and server
4. Deploys to staging/production
5. Runs smoke tests

### Infrastructure Requirements
- Kubernetes cluster with HPA
- PostgreSQL (managed service recommended)
- Redis cluster
- CDN for client assets
- Load balancer with WebSocket support

## Performance Targets

- **Latency**: p95 < 200ms intra-region, < 450ms cross-region
- **Scale**: 25k concurrent tables, 150k concurrent players  
- **Uptime**: 99.9% monthly availability

## Contributing

1. Fork the repository
2. Create a feature branch
3. Run all tests and linting
4. Submit a pull request

### Development Standards
- Follow existing code style
- Add tests for new features
- Update documentation
- No breaking changes without version bump

## License

This project is for educational/demonstration purposes. See the game specification for detailed requirements and implementation guidelines.

## Support

For issues and feature requests, please use the GitHub issue tracker.