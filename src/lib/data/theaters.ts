import { baselineEvents, sorties, villages, type FieldEvent, type Sortie } from "./seed";
export type TheaterId="xiangkhouang"|"burma-valley"|"cuito-cuanavale"|"posavina"|"meta";
export type Theater={id:TheaterId;name:string;shortName:string;country:string;region:string;center:[number,number];context:string;sourceLabel:string;sourceUrl:string;records:Sortie[];villages:{name:string;longitude:number;latitude:number;population:number}[];farmlandSites:[number,number][];events:FieldEvent[]};
const presets=[
 {id:"xiangkhouang",name:"Xiangkhouang",shortName:"XIANGKHOUANG",country:"LAOS",region:"SE ASIA",center:[103.15,19.45] as [number,number],context:"Historical cluster-munition contamination; CBU-24/BLU-26 context.",sourceLabel:"Cluster Munition Coalition · guide",sourceUrl:"https://www.clusterconvention.org/wp-content/uploads/2016/04/A-Guide-to-Cluster-Munitions.pdf"},
 {id:"burma-valley",name:"Burma Valley / Manicaland",shortName:"BURMA VALLEY",country:"ZIMBABWE · MOZAMBIQUE BORDER",region:"SUB-SAHARAN AFRICA",center:[32.72,-20.02] as [number,number],context:"Border minefield belts; Zimbabwe strategy describes buried AP mines and Ploughshare minefields.",sourceLabel:"Zimbabwe National Mine Action Strategy",sourceUrl:"https://www.apminebanconvention.org/fileadmin/_APMBC-DOCUMENTS/StatePlans-policies/Zimbabwe_National_Mine_Action_Strategy_2018-2025.pdf"},
 {id:"cuito-cuanavale",name:"Cuito Cuanavale",shortName:"CUITO CUANAVALE",country:"ANGOLA",region:"SUB-SAHARAN AFRICA",center:[19.17,-15.17] as [number,number],context:"Civil-war mine contamination around settlements and river-crossing corridors.",sourceLabel:"HALO Trust · Cuito Cuanavale operations",sourceUrl:"https://storymaps.arcgis.com/stories/f09377329909468780a9f8596612a594"},
 {id:"posavina",name:"Posavina Corridor",shortName:"POSAVINA CORRIDOR",country:"BOSNIA & HERZEGOVINA",region:"EUROPE",center:[18.81,44.87] as [number,number],context:"1992–1995 conflict contamination affecting rural and agricultural communities.",sourceLabel:"Landmine Monitor · Bosnia & Herzegovina",sourceUrl:"https://the-monitor.org/country-profile/bosnia-and-herzegovina/contamination-land-release-risk-education"},
 {id:"meta",name:"Meta Department",shortName:"META DEPARTMENT",country:"COLOMBIA",region:"AMERICAS",center:[-73.75,3.12] as [number,number],context:"Antipersonnel mine and IED contamination reported in rural municipalities, including Vistahermosa.",sourceLabel:"Colombia AICMA · assigned clearance areas",sourceUrl:"https://www.accioncontraminas.gov.co/AICMA/desminado/zonas-asignadas-para-desminado-humanitario"},
] as const;
function syntheticRecords(id:TheaterId,center:[number,number]):Sortie[]{
 if(id==="xiangkhouang")return sorties;
 const [lon,lat]=center; const zimbabwe=id==="burma-valley",angola=id==="cuito-cuanavale",bosnia=id==="posavina",colombia=id==="meta";
 return Array.from({length:72},(_,i)=>{
  const t=(i/71-.5), wave=Math.sin(i*2.399)*.014, spread=Math.cos(i*1.71)*.009;
  let x=lon+wave,y=lat+spread;
  if(zimbabwe){x=lon+Math.sin(i*1.9)*.009;y=lat+t*.105+Math.sin(i*.6)*.003;}
  if(angola){x=lon+t*.095+Math.sin(i*2.4)*.004;y=lat+Math.sin(i*.8)*.018;}
  if(bosnia){x=lon+t*.12+Math.sin(i*.77)*.007;y=lat+Math.sin(i*.61)*.014;}
  if(colombia){x=lon+Math.sin(i*.85)*.035;y=lat+t*.075+Math.sin(i*1.4)*.008;}
  const munition=zimbabwe?["Ploughshare AP mine","R2M2 Anti-Personnel Mine","TRAP Anti-Personnel Mine","Legacy Anti-Tank Mine"][i%4]:angola?["Mixed AP/AT minefield","River crossing belt"][i%2]:bosnia?["AP/AT minefield","Front-line hazard area"][i%2]:["AP mine / IED scenario","Rural trail hazard"][i%2];
  return{id:`${id.toUpperCase()}-SIM-${String(i+1).padStart(3,"0")}`,longitude:x,latitude:y,aircraft:"Scenario record",munition,payloadKg:400+((i*53)%600),date:`${1990+(i%30)}-${String(1+i%12).padStart(2,"0")}-01`};
 });
}
function localVillages(id:TheaterId,center:[number,number]){
 if(id==="xiangkhouang")return villages;
 const labels:Record<TheaterId,string[]>={"xiangkhouang":[],"burma-valley":["Chikukwa","Burma Valley","Chisumbanje"],"cuito-cuanavale":["Cuito Cuanavale","Tumpo","Cuanavale"],"posavina":["Brčko","Orašje","Šamac"],"meta":["Vistahermosa","Mesetas","La Macarena"]};
 return labels[id].map((name,i)=>({name,longitude:center[0]+(i-1)*.026,latitude:center[1]+(i%2?1:-1)*.019,population:800+i*420}));
}
function localEvents(id:TheaterId,center:[number,number]):FieldEvent[]{if(id==="xiangkhouang")return baselineEvents;return [0,1,2].map(i=>({id:`${id}-DEMO-${i+1}`,type:(i===0?"UXO_DETECTED":i===1?"DRONE_ANOMALY":"SECTOR_CLEARED") as FieldEvent["type"],longitude:center[0]+(i-1)*.012,latitude:center[1]+(i%2?1:-1)*.009,timestamp:`2026-06-${String(10+i).padStart(2,"0")}T09:00:00Z`,note:i===0?"UXO report received":i===1?"Aerial survey anomaly":"Sector sweep completed"}));}
export const THEATERS: Theater[]=presets.map(p=>{const id=p.id as TheaterId,farmlandSites:[number,number][]=[[-.014,-.008],[.012,-.006],[-.006,.013],[.017,.009]].map(([dx,dy])=>[p.center[0]+dx,p.center[1]+dy]);return{...p,records:syntheticRecords(id,p.center),villages:localVillages(id,p.center),farmlandSites,events:localEvents(id,p.center)};});
export function getTheater(id:TheaterId){return THEATERS.find(t=>t.id===id)!;}
