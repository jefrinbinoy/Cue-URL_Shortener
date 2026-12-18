export class AppError extends Error{
    public readonly statusCode: number
    constructor(message:string,statusCode:number){
        super(message)
        this.statusCode=statusCode
        // Fixes TypeScript bug where `err instanceof AppError` returns false when extending Error
        Object.setPrototypeOf(this,new.target.prototype)
    }
}