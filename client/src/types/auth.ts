export interface User {
    _id: string;
    name: string;
    email: string;
    role: 'user' | 'admin';
}

export interface RegisterForm {
    name: string;
    email: string;
    password: string;
}

export interface LoginForm {
    email: string;
    password: string;
}