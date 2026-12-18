import type { Request } from "express";
import { UAParser } from "ua-parser-js";
import geoip from "geoip-lite"
import { hashIp,normalizeIp } from "./hashIp.js";

export interface ClickMetaData{ 
    ipHash: string; 
    country: string | null;
    city: string | null; 
    browser: string | null; 
    os: string | null; 
    deviceType: string; 
    referrer: string | null; 
}

export function extractClickMetaData(req:Request):ClickMetaData{ 
    const forwardedFor = req.get("x-forwarded-for")
    const forwardedIp = forwardedFor?.split(",")[0]?.trim()
    const rawIp = forwardedIp || req.ip || req.socket.remoteAddress || "unknown"
    const cleanIp = rawIp !== "unknown" ? normalizeIp(rawIp) : rawIp
    const geo = cleanIp !== "unknown" ? geoip.lookup(cleanIp):null
    const ipHash = hashIp(cleanIp)
    const uaString = req.get("user-agent") ?? ""
    const ua = UAParser(uaString)
    const referrer = req.get("referer") ?? null
    return { 
        ipHash, country: geo?.country ?? null, city: geo?.city ?? null, browser: ua.browser.name ?? null, 
        os: ua.os.name ?? null, deviceType: ua.device.type ?? "desktop", referrer
    }
}