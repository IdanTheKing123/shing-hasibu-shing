export interface WSMessage {
    t: number;
    op: 'EVENT' | 'REQ' | 'ACK' | 'ERR';
    type: string;
    rid?: string;
    data: any;
}
export interface WSResponse {
    t: number;
    op: 'EVENT' | 'REQ' | 'ACK' | 'ERR';
    type: string;
    rid?: string;
    data: any;
}
