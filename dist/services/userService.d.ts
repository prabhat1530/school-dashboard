export type UserRole = 'ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT' | 'ACCOUNTANT';
interface CreateUserInput {
    email: string;
    password: string;
    role: UserRole;
    firstName?: string;
    lastName?: string;
    phone?: string;
}
export declare const createUser: (input: CreateUserInput) => Promise<{
    id: `${string}-${string}-${string}-${string}-${string}`;
    email: string;
    role: UserRole;
    firstName: string | undefined;
    lastName: string | undefined;
    phone: string | undefined;
}>;
export declare const authenticateUser: (email: string, password: string) => Promise<{
    token: string;
    user: {
        id: string;
        email: string;
        role: UserRole;
        firstName: string | undefined;
        lastName: string | undefined;
    };
}>;
export declare const listUsers: () => unknown[];
export {};
//# sourceMappingURL=userService.d.ts.map