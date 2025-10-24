import { Profile } from './profile.entity';
import { ChipWallet } from '../../chips/entities/chip-wallet.entity';
export declare class AppUser {
    id: string;
    handle: string;
    countryCode: string;
    createdAt: Date;
    profile?: Profile;
    chipWallet?: ChipWallet;
}
