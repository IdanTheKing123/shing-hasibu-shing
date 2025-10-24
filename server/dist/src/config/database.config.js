"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.databaseConfig = void 0;
const databaseConfig = () => {
    const url = process.env.POSTGRES_URL || 'sqlite://./dev.db';
    if (url.startsWith('sqlite://')) {
        return {
            type: 'sqlite',
            database: url.replace('sqlite://', ''),
            entities: [__dirname + '/../**/*.entity{.ts,.js}'],
            synchronize: process.env.NODE_ENV !== 'production',
            logging: process.env.NODE_ENV === 'development',
        };
    }
    return {
        type: 'postgres',
        url,
        entities: [__dirname + '/../**/*.entity{.ts,.js}'],
        synchronize: process.env.NODE_ENV !== 'production',
        logging: process.env.NODE_ENV === 'development',
        ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    };
};
exports.databaseConfig = databaseConfig;
//# sourceMappingURL=database.config.js.map