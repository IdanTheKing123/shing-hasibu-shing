import { AuthService } from './auth.service';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    refresh(body: {
        refreshToken: string;
    }): Promise<{
        accessJwt: string;
        refreshJwt: string;
        requestId: string;
        serverTime: string;
    }>;
    login(body: {
        handle: string;
        password: string;
    }): Promise<{
        user: {
            id: any;
            handle: any;
        };
        accessJwt: string;
        refreshJwt: string;
        requestId: string;
        serverTime: string;
    }>;
    register(body: {
        handle: string;
        password: string;
        countryCode: string;
    }): Promise<{
        user: {
            id: any;
            handle: any;
        };
        accessJwt: string;
        refreshJwt: string;
        requestId: string;
        serverTime: string;
    }>;
    getMe(req: any): Promise<{
        user: any;
        requestId: string;
        serverTime: string;
    }>;
}
