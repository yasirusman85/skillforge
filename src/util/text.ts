export function normalize(v:string){ return v.replace(/\s+/g," ").trim(); }
export function truncate(v:string,max=160){ const n=normalize(v); return n.length<=max?n:`${n.slice(0,max-1)}…`; }
export function redact(v:string){ return v.replace(/(api[_-]?key|token|secret|password|authorization)(["']?\s*[:=]\s*["']?)([^"',\s}]+)/gi,"$1$2[redacted]"); }
