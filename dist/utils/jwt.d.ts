export interface AuthTokenPayload {
    userId: string;
    role: string;
}
export declare const signToken: (payload: AuthTokenPayload) => string;
export declare const verifyToken: (token: string) => AuthTokenPayload;
//# sourceMappingURL=jwt.d.ts.map