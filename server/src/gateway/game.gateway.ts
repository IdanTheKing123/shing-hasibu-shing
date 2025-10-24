import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server } from 'ws';
import { Injectable, Logger } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { GameService } from '../game/game.service';
import { MmService } from '../mm/mm.service';
import { WSMessage, WSResponse } from './interfaces/ws-message.interface';

@Injectable()
@WebSocketGateway({ 
  cors: {
    origin: "*",
  },
})
export class GameGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(GameGateway.name);
  private connectedClients = new Map<string, any>();
  private userConnections = new Map<string, string>();

  constructor(
    private readonly authService: AuthService,
    private readonly gameService: GameService,
    private readonly mmService: MmService,
  ) {}

  async handleConnection(client: any) {
    const clientId = this.generateClientId();
    this.connectedClients.set(clientId, client);
    
    client.clientId = clientId;
    this.logger.log(`Client connected: ${clientId}`);

    client.on('message', (data: string) => {
      this.handleMessage(client, data);
    });
  }

  async handleDisconnect(client: any) {
    const clientId = client.clientId;
    this.connectedClients.delete(clientId);
    
    const userId = this.getUserIdByClientId(clientId);
    if (userId) {
      this.userConnections.delete(userId);
      await this.gameService.handlePlayerDisconnect(userId);
    }

    this.logger.log(`Client disconnected: ${clientId}`);
  }

  private async handleMessage(client: any, data: string) {
    try {
      const message: WSMessage = JSON.parse(data);
      const response = await this.processMessage(client, message);
      
      if (response) {
        this.sendToClient(client, response);
      }
    } catch (error) {
      this.logger.error('Error processing message:', error);
      this.sendError(client, 'server_error', 'Internal server error');
    }
  }

  private async processMessage(client: any, message: WSMessage): Promise<WSResponse | null> {
    const { op, type, data, rid } = message;

    switch (op) {
      case 'REQ':
        return await this.handleRequest(client, type, data, rid);
      default:
        return this.createErrorResponse('invalid_operation', 'Unknown operation', rid);
    }
  }

  private async handleRequest(client: any, type: string, data: any, rid?: string): Promise<WSResponse> {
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
    } catch (error) {
      this.logger.error(`Error handling ${type}:`, error);
      return this.createErrorResponse('server_error', error.message, rid);
    }
  }

  private async handleAuthLogin(client: any, data: any, rid?: string): Promise<WSResponse> {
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
    } catch (error) {
      return this.createErrorResponse('auth_required', 'Invalid JWT', rid);
    }
  }

  private async handleMatchmakingJoin(client: any, data: any, rid?: string): Promise<WSResponse> {
    if (!client.userId) {
      return this.createErrorResponse('auth_required', 'Authentication required', rid);
    }

    const { region, tableSize } = data;
    const queueId = await this.mmService.joinQueue(client.userId, region, tableSize);

    return this.createAckResponse('mm.join', { queueId }, rid);
  }

  private async handleRoomResume(client: any, data: any, rid?: string): Promise<WSResponse> {
    const { matchId, tableToken } = data;
    
    const gameState = await this.gameService.resumeGame(client.userId, matchId, tableToken);
    this.sendEvent(client, 'room.state', gameState);

    return this.createAckResponse('room.resume', {}, rid);
  }

  private async handleActionBet(client: any, data: any, rid?: string): Promise<WSResponse> {
    const { roundId } = data;
    await this.gameService.processBet(client.userId, roundId);
    return this.createAckResponse('act.bet', {}, rid);
  }

  private async handleActionPass(client: any, data: any, rid?: string): Promise<WSResponse> {
    const { roundId } = data;
    await this.gameService.processPass(client.userId, roundId);
    return this.createAckResponse('act.pass', {}, rid);
  }

  private async handleActionCall(client: any, data: any, rid?: string): Promise<WSResponse> {
    const { roundId } = data;
    await this.gameService.processCall(client.userId, roundId);
    return this.createAckResponse('act.call', {}, rid);
  }

  private async handleActionDeclare(client: any, data: any, rid?: string): Promise<WSResponse> {
    const { roundId, choice } = data;
    await this.gameService.processDeclare(client.userId, roundId, choice);
    return this.createAckResponse('act.declare', {}, rid);
  }

  public sendToUser(userId: string, message: WSResponse) {
    const clientId = this.userConnections.get(userId);
    if (clientId) {
      const client = this.connectedClients.get(clientId);
      if (client) {
        this.sendToClient(client, message);
      }
    }
  }

  public sendToMatch(matchId: string, message: WSResponse, excludeUserId?: string) {
    // Implementation would iterate through all players in the match
    // and send the message to each connected client
  }

  private sendToClient(client: any, message: WSResponse) {
    client.send(JSON.stringify(message));
  }

  private sendEvent(client: any, type: string, data: any) {
    this.sendToClient(client, this.createEventResponse(type, data));
  }

  private sendError(client: any, code: string, message: string, rid?: string) {
    this.sendToClient(client, this.createErrorResponse(code, message, rid));
  }

  private createEventResponse(type: string, data: any): WSResponse {
    return {
      t: Date.now(),
      op: 'EVENT',
      type,
      data,
    };
  }

  private createAckResponse(type: string, data: any, rid?: string): WSResponse {
    return {
      t: Date.now(),
      op: 'ACK',
      type,
      data,
      rid,
    };
  }

  private createErrorResponse(code: string, message: string, rid?: string): WSResponse {
    return {
      t: Date.now(),
      op: 'ERR',
      type: code,
      data: { message },
      rid,
    };
  }

  private generateClientId(): string {
    return `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generatePresenceToken(): string {
    return `presence_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private getClientRegion(client: any): string {
    // In a real implementation, this would determine region by IP geolocation
    return 'NA-W';
  }

  private getUserIdByClientId(clientId: string): string | undefined {
    for (const [userId, cId] of this.userConnections.entries()) {
      if (cId === clientId) {
        return userId;
      }
    }
    return undefined;
  }
}