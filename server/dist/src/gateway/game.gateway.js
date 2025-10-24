"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var GameGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const ws_1 = require("ws");
const common_1 = require("@nestjs/common");
const auth_service_1 = require("../auth/auth.service");
const game_service_1 = require("../game/game.service");
const mm_service_1 = require("../mm/mm.service");
let GameGateway = GameGateway_1 = class GameGateway {
    constructor(authService, gameService, mmService) {
        this.authService = authService;
        this.gameService = gameService;
        this.mmService = mmService;
        this.logger = new common_1.Logger(GameGateway_1.name);
        this.connectedClients = new Map();
        this.userConnections = new Map();
    }
    async handleConnection(client) {
        const clientId = this.generateClientId();
        this.connectedClients.set(clientId, client);
        client.clientId = clientId;
        this.logger.log(`Client connected: ${clientId}`);
        client.on('message', (data) => {
            this.handleMessage(client, data);
        });
    }
    async handleDisconnect(client) {
        const clientId = client.clientId;
        this.connectedClients.delete(clientId);
        const userId = this.getUserIdByClientId(clientId);
        if (userId) {
            this.userConnections.delete(userId);
            await this.gameService.handlePlayerDisconnect(userId);
        }
        this.logger.log(`Client disconnected: ${clientId}`);
    }
    async handleMessage(client, data) {
        try {
            const message = JSON.parse(data);
            const response = await this.processMessage(client, message);
            if (response) {
                this.sendToClient(client, response);
            }
        }
        catch (error) {
            this.logger.error('Error processing message:', error);
            this.sendError(client, 'server_error', 'Internal server error');
        }
    }
    async processMessage(client, message) {
        const { op, type, data, rid } = message;
        switch (op) {
            case 'REQ':
                return await this.handleRequest(client, type, data, rid);
            default:
                return this.createErrorResponse('invalid_operation', 'Unknown operation', rid);
        }
    }
    async handleRequest(client, type, data, rid) {
        try {
            switch (type) {
                case 'auth.login':
                    return await this.handleAuthLogin(client, data, rid);
                case 'mm.join':
                    return await this.handleMatchmakingJoin(client, data, rid);
                case 'room.resume':
                    return await this.handleRoomResume(client, data, rid);
                case 'act.bet':
                    return await this.handleActionBet(client, data, rid);
                case 'act.pass':
                    return await this.handleActionPass(client, data, rid);
                case 'act.call':
                    return await this.handleActionCall(client, data, rid);
                case 'act.declare':
                    return await this.handleActionDeclare(client, data, rid);
                default:
                    return this.createErrorResponse('unknown_request', 'Unknown request type', rid);
            }
        }
        catch (error) {
            this.logger.error(`Error handling ${type}:`, error);
            return this.createErrorResponse('server_error', error.message, rid);
        }
    }
    async handleAuthLogin(client, data, rid) {
        const { jwt } = data;
        try {
            const user = await this.authService.validateJWT(jwt);
            const userId = user.sub;
            this.userConnections.set(userId, client.clientId);
            client.userId = userId;
            return this.createAckResponse('auth.login', {
                userId,
                region: this.getClientRegion(client),
                presenceToken: this.generatePresenceToken(),
            }, rid);
        }
        catch (error) {
            return this.createErrorResponse('auth_required', 'Invalid JWT', rid);
        }
    }
    async handleMatchmakingJoin(client, data, rid) {
        if (!client.userId) {
            return this.createErrorResponse('auth_required', 'Authentication required', rid);
        }
        const { region, tableSize } = data;
        const queueId = await this.mmService.joinQueue(client.userId, region, tableSize);
        return this.createAckResponse('mm.join', { queueId }, rid);
    }
    async handleRoomResume(client, data, rid) {
        const { matchId, tableToken } = data;
        const gameState = await this.gameService.resumeGame(client.userId, matchId, tableToken);
        this.sendEvent(client, 'room.state', gameState);
        return this.createAckResponse('room.resume', {}, rid);
    }
    async handleActionBet(client, data, rid) {
        const { roundId } = data;
        await this.gameService.processBet(client.userId, roundId);
        return this.createAckResponse('act.bet', {}, rid);
    }
    async handleActionPass(client, data, rid) {
        const { roundId } = data;
        await this.gameService.processPass(client.userId, roundId);
        return this.createAckResponse('act.pass', {}, rid);
    }
    async handleActionCall(client, data, rid) {
        const { roundId } = data;
        await this.gameService.processCall(client.userId, roundId);
        return this.createAckResponse('act.call', {}, rid);
    }
    async handleActionDeclare(client, data, rid) {
        const { roundId, choice } = data;
        await this.gameService.processDeclare(client.userId, roundId, choice);
        return this.createAckResponse('act.declare', {}, rid);
    }
    sendToUser(userId, message) {
        const clientId = this.userConnections.get(userId);
        if (clientId) {
            const client = this.connectedClients.get(clientId);
            if (client) {
                this.sendToClient(client, message);
            }
        }
    }
    sendToMatch(matchId, message, excludeUserId) {
    }
    sendToClient(client, message) {
        client.send(JSON.stringify(message));
    }
    sendEvent(client, type, data) {
        this.sendToClient(client, this.createEventResponse(type, data));
    }
    sendError(client, code, message, rid) {
        this.sendToClient(client, this.createErrorResponse(code, message, rid));
    }
    createEventResponse(type, data) {
        return {
            t: Date.now(),
            op: 'EVENT',
            type,
            data,
        };
    }
    createAckResponse(type, data, rid) {
        return {
            t: Date.now(),
            op: 'ACK',
            type,
            data,
            rid,
        };
    }
    createErrorResponse(code, message, rid) {
        return {
            t: Date.now(),
            op: 'ERR',
            type: code,
            data: { message },
            rid,
        };
    }
    generateClientId() {
        return `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    generatePresenceToken() {
        return `presence_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    getClientRegion(client) {
        return 'NA-W';
    }
    getUserIdByClientId(clientId) {
        for (const [userId, cId] of this.userConnections.entries()) {
            if (cId === clientId) {
                return userId;
            }
        }
        return undefined;
    }
};
exports.GameGateway = GameGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", ws_1.Server)
], GameGateway.prototype, "server", void 0);
exports.GameGateway = GameGateway = GameGateway_1 = __decorate([
    (0, common_1.Injectable)(),
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: "*",
        },
    }),
    __metadata("design:paramtypes", [auth_service_1.AuthService,
        game_service_1.GameService,
        mm_service_1.MmService])
], GameGateway);
//# sourceMappingURL=game.gateway.js.map