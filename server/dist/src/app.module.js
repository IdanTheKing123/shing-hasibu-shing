"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const auth_module_1 = require("./auth/auth.module");
const gateway_module_1 = require("./gateway/gateway.module");
const game_module_1 = require("./game/game.module");
const users_module_1 = require("./users/users.module");
const chips_module_1 = require("./chips/chips.module");
const mm_module_1 = require("./mm/mm.module");
const telemetry_module_1 = require("./telemetry/telemetry.module");
const database_config_1 = require("./config/database.config");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
            }),
            typeorm_1.TypeOrmModule.forRootAsync({
                useFactory: database_config_1.databaseConfig,
                inject: [],
            }),
            auth_module_1.AuthModule,
            gateway_module_1.GatewayModule,
            game_module_1.GameModule,
            users_module_1.UsersModule,
            chips_module_1.ChipsModule,
            mm_module_1.MmModule,
            telemetry_module_1.TelemetryModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map