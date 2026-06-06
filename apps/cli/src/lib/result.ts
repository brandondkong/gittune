export type Result<T> = {
    ok: true;
    data: T;
} | {
    ok: false;
    reason: string;
};

export function ok<T>(data: T): Result<T> {
    return {
        ok: true,
        data,
    };
}

export function err(reason: string): Result<never> {
    return {
        ok: false,
        reason,
    };
}

