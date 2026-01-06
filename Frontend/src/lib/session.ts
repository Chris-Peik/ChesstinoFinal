import { Chess } from "chess.js";
import type {
    GameSessionHistory,
    GameSessionListeners,
    GameSessionStorage,
    GameSessionTimer,
    ShortMove,
} from "./types";

const initialTimer: GameSessionTimer = { white: 600, black: 600 };
const initialPosition = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";

class GameSession {
    chess: any; // Using any for chess instance compatibility
    listeners: GameSessionListeners;
    timer: GameSessionTimer;
    history: GameSessionHistory;
    timeout?: NodeJS.Timeout;
    currentIndex: number;
    isReset?: boolean;

    constructor(loadFromStorage?: boolean) {
        const storedSessionValue = localStorage.getItem("gameSession");
        const session: GameSessionStorage | undefined =
            storedSessionValue && loadFromStorage
                ? JSON.parse(storedSessionValue)
                : undefined;

        this.chess = new Chess();
        if (session) {
            this.chess.load(session.position);
        }

        this.timer = session ? session.timer : { ...initialTimer };

        this.history = session
            ? session.history
            : [
                {
                    timer: { ...initialTimer },
                    position: initialPosition,
                },
            ];

        this.currentIndex = session ? session.currentIndex : 0;

        this.listeners = { move: [], timer: [] };

        this.startTimer();
    }

    killTimer() {
        if (this.timeout) {
            clearInterval(this.timeout);
        }
    }

    startTimer() {
        this.timeout = setInterval(() => {
            if (this.isReset) {
                this.isReset = false;
                return;
            }

            if (!this.isGameOver() && !this.isFirstMove()) {
                this.setTimer({
                    ...this.timer,
                    [this.getOrientation()]: this.timer[this.getOrientation()] - 1,
                });
                this.save();
            }
        }, 1000);
    }

    getOrientation(): "white" | "black" {
        return this.chess.turn() === "w" ? "white" : "black";
    }

    move(move: string | ShortMove) {
        try {
            const moved = this.chess.move(move);

            if (!moved) {
                return null;
            }

            // Check if the board is not in the latest state of the history
            if (this.history.length !== this.currentIndex + 1) {
                const regression = this.history.length - (this.currentIndex + 1);
                this.history.splice(-regression);
            }

            this.history = [
                ...this.history,
                {
                    timer: this.timer,
                    position: this.getPosition(),
                },
            ];
            this.currentIndex++;

            this.trigger("move", this.getPosition());
            this.save();

            return moved;
        } catch (e) {
            return null;
        }
    }

    reset() {
        this.killTimer();
        this.isReset = true;
        this.chess.reset();
        this.history = [
            {
                timer: { ...initialTimer },
                position: initialPosition,
            },
        ];
        this.trigger("move", initialPosition);
        this.setTimer(initialTimer);
        this.currentIndex = 0;
        this.save();
        this.startTimer();
    }

    undo() {
        const previousPosition = this.history[this.currentIndex - 1];
        const currentPosition = this.history[this.currentIndex];

        if (!previousPosition) {
            return;
        }

        this.chess.load(previousPosition.position);
        this.timer = currentPosition.timer;
        this.currentIndex--;
        this.trigger("move", previousPosition.position);
        this.save();
    }

    redo() {
        const nextPosition = this.history[this.currentIndex + 1];
        const currentPosition = this.history[this.currentIndex];

        if (!nextPosition) {
            return;
        }

        this.chess.load(nextPosition.position);
        this.timer = currentPosition.timer;
        this.currentIndex++;
        this.trigger("move", nextPosition.position);
        this.save();
    }

    setTimer(value: GameSessionTimer) {
        this.timer = { ...value };
        this.trigger("timer", { ...this.timer });
    }

    getPosition() {
        return this.chess.fen();
    }

    save() {
        const game: GameSessionStorage = {
            history: this.history,
            position: this.history[this.currentIndex].position,
            timer: this.timer,
            currentIndex: this.currentIndex,
        };

        localStorage.setItem("gameSession", JSON.stringify(game));
    }

    isGameOver() {
        return !this.timer.white || !this.timer.black || this.chess.isGameOver();
    }

    isFirstMove() {
        return this.history.length === 1;
    }

    getLoser() {
        return this.chess.isCheckmate() ||
            this.timer.black === 0 ||
            this.timer.white === 0
            ? this.chess.turn() !== "w"
                ? "white"
                : "black"
            : "draw";
    }

    // Event handlers
    onBoardChange(handler: (position: string) => void) {
        this.listeners.move.push(handler);
        // Trigger immediately with current position
        handler(this.getPosition());
    }

    onTimerChange(handler: (timer: GameSessionTimer) => void) {
        this.listeners.timer.push(handler);
    }

    trigger<Events extends keyof GameSessionListeners>(
        event: Events,
        data: any
    ) {
        this.listeners[event].forEach((listener) => listener(data));
    }
}

export default GameSession;
