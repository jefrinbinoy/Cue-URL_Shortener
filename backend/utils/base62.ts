import { randomInt } from "node:crypto";
export function generateShortCode(length:number):string{
    const characters = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
    const charLength = characters.length
    let shortcode = ""
    for(let i=0;i<length;i++){ 
        shortcode = shortcode + characters[randomInt(0,charLength)]
    }
    return shortcode
}