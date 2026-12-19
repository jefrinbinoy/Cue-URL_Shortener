import type { ErrorRequestHandler } from "express";

function isAppError(err: unknown): err is Error & { statusCode: number } {
    return typeof err === "object" &&
        err !== null &&
        "statusCode" in err &&
        typeof (err as { statusCode?: unknown }).statusCode === "number";
}

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
    const hasStatusCode = isAppError(err);
    const statusCode = hasStatusCode
        ? err.statusCode
        : err instanceof Error && err.message === "Invalid email or password"
            ? 401
            : 500;

    if (statusCode >= 400 && statusCode < 600 && statusCode !== 500) {
        if (hasStatusCode) {
            console.warn("Application error", {
                method: req.method,
                route: req.route?.path ?? req.path,
                statusCode: err.statusCode,
                message: err.message,
            });
        }
        return res.status(statusCode).json({
            message: err instanceof Error ? err.message : "Request failed"
        });
    }

    console.error("Unhandled error", {
        method: req.method,
        route: req.route?.path ?? req.path,
        errorObject: err,
        name: err instanceof Error ? err.name : typeof err,
        message: err instanceof Error ? err.message : "Unknown error",
        stack: err instanceof Error ? err.stack : undefined,
        ...(isAppError(err) ? { statusCode: err.statusCode } : {}),
    });
    return res.status(500).json({
        message: "Internal Server Error"
    });
};