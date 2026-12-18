import { createHmac } from "node:crypto";
import { env } from "../config/env.js";

export function hashIp(ip:string,ipSalt:string=env.IP_SALT):string{
    const normalizedIp = normalizeIp(ip)
    return createHmac("sha256",ipSalt).update(normalizedIp).digest("hex")
}

export function normalizeIp(ip:string): string{ 
    let clean = ip.trim().toLowerCase()

    // 1.Strip ipv6 zone index(ends with something like "%eth0")
    const zoneIndex = clean.indexOf("%")
    if(zoneIndex !== -1){ 
        clean = clean.slice(0,zoneIndex)
    }

    // 2.Strip ipv4-mapped ipv6 prefix
    if(clean.startsWith("::ffff:")){
        clean = clean.slice(7)
    }

    // 3.Strip port if attached (eg. "203.0.113.10:54321" or "[2001:db8::1]:443")
    if(clean.startsWith("[")){
        const endBracket = clean.indexOf("]")
        if(endBracket !== -1) clean = clean.slice(1,endBracket)
    }
    else if(clean.includes('.')&&clean.includes(':')){
        clean = clean.split(":")[0] ?? clean
    }
    return clean
}