"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const game_service_1 = require("./game.service");
const round_logic_service_1 = require("./round-logic.service");
const commit_reveal_service_1 = require("./commit-reveal.service");
const match_entity_1 = require("./entities/match.entity");
const seat_entity_1 = require("./entities/seat.entity");
const round_entity_1 = require("./entities/round.entity");
const action_log_entity_1 = require("./entities/action-log.entity");
const chips_module_1 = require("../chips/chips.module");
let GameModule = class GameModule {
};
exports.GameModule = GameModule;
exports.GameModule = GameModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([match_entity_1.Match, seat_entity_1.Seat, round_entity_1.Round, action_log_entity_1.ActionLog]),
            chips_module_1.ChipsModule,
        ],
        providers: [game_service_1.GameService, round_logic_service_1.RoundLogicService, commit_reveal_service_1.CommitRevealService],
        exports: [game_service_1.GameService],
    })
], GameModule);
//# sourceMappingURL=game.module.js.map