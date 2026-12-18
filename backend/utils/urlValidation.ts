export function isvalidURL(value:string):boolean{ 
    try{ 
        const url = new URL(value)
        if(url.protocol!=="http:" && url.protocol!="https:"){
            return false
        }
        return true
    }catch{ 
        return false
    }
}