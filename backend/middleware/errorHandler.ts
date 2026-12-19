import type { ErrorRequestHandler } from "express";

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
    const hasStatusCode =
        typeof err === "object" &&
        err !== null &&
        "statusCode" in err &&
        typeof err.statusCode === "number";
    const statusCode = hasStatusCode
        ? err.statusCode
        : err instanceof Error && err.message === "Invalid email or password"
            ? 401
            : 500;

    if (statusCode >= 400 && statusCode < 600 && statusCode !== 500) {
        return res.status(statusCode).json({
            message: err instanceof Error ? err.message : "Request failed"
        });
    }

    if (process.env.NODE_ENV !== "production") {
        console.error("Unexpected error:", err);
    } else {
        console.error("Unexpected error");
    }
    return res.status(500).json({
        message: "Internal Server Error"
    });
};