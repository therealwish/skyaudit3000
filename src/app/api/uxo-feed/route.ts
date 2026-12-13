import { NextResponse } from "next/server";
import { baselineEvents } from "@/lib/data/seed";
import { getTheater, THEATERS, type TheaterId } from "@/lib/data/theaters";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const {searchParams}=new URL(request.url); const live=searchParams.get("live")==="1";
  if(live){ const n=Date.now(),types=["DRONE_ANOMALY","UXO_DETECTED","SECTOR_CLEARED"] as const,requested=searchParams.get("theater"),id=(THEATERS.some(t=>t.id===requested)?requested:"xiangkhouang") as TheaterId,theater=getTheater(id),phase=n/9000,ev={id:`TEL-${n}`,type:types[Math.floor(n/15000)%types.length],longitude:theater.center[0]+Math.sin(phase)*.018,latitude:theater.center[1]+Math.cos(phase*.77)*.014,timestamp:new Date(n).toISOString(),note:"Incoming survey telemetry"};return NextResponse.json({events:[ev],source:"simulation"}); }
  try { const controller=new AbortController(); const timeout=setTimeout(()=>controller.abort(),3500); const response=await fetch("https://api.reliefweb.int/v1/reports?appname=skyaudit&query%5Bvalue%5D=Laos+UXO&limit=8&fields%5Binclude%5D%5B%5D=date.created&fields%5Binclude%5D%5B%5D=title&fields%5Binclude%5D%5B%5D=url",{signal:controller.signal,headers:{"Content-Type":"application/json"},cache:"no-store"}); clearTimeout(timeout); if(response.ok){const data=await response.json(); const reports=(data.data??[]).map((item:any)=>({id:item.id,title:item.fields?.title??"Untitled report",date:item.fields?.date?.created??null,url:item.fields?.url??null})); return NextResponse.json({events:baselineEvents,reports,source:reports.length?"reliefweb":"local-demo",verified:false});} } catch { /* Offline or rate limited: return deterministic local demo records. */ }
  return NextResponse.json({events:baselineEvents,reports:[],source:"local-demo",verified:false});
}
