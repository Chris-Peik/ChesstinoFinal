export type ShortMove = {
    from: string;
    to: string;
    promotion?: string;
};

export type GameSessionTimer = {
    white: number;
    black: number;
};

export type GameSessionHistory = {
    timer: GameSessionTimer;
    position: string;
}[];

export type GameSessionListeners = {
    move: ((position: string) => void)[];
    timer: ((timer: GameSessionTimer) => void)[];
};

export type GameSessionStorage = {
    history: GameSessionHistory;
    position: string;
    timer: GameSessionTimer;
    currentIndex: number;
};
