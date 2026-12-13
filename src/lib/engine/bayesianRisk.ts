import { sorties, villages, type FieldEvent, type Sortie } from "@/lib/data/seed";
export type Cell = { id:string; row:number; col:number; longitude:number; latitude:number; prior:number; posterior:number; risk:number; yield:number; villageDistance:number; priorityDistance:number; munition:string };
export type RiskParams = { dudRate:number; driftRadius:number; civilianWeight:number; legacy?:boolean; center?:[number,number]; records?:Sortie[]; villages?:{name:string;longitude:number;latitude:number;population:number}[]; farmlandSites?:[number,number][] };
export const CELL_SIZE_M=250, DEG_LAT_M=111_320, GRID_BUFFER_M=3_000;
export function distanceMeters(a:[number,number],b:[number,number]){const lat=(a[1]+b[1])/2*Math.PI/180;return Math.hypot((a[0]-b[0])*DEG_LAT_M*Math.cos(lat),(a[1]-b[1])*DEG_LAT_M);}
const gauss=(d:number,s:number)=>Math.exp(-(d*d)/(2*s*s));
export function buildRiskGrid(events:FieldEvent[],params:RiskParams):Cell[]{
 const records=params.records??sorties,places=params.villages??villages,center=params.center??[103.15,19.45] as [number,number];
 const lonScale=DEG_LAT_M*Math.cos(center[1]*Math.PI/180),project=(p:[number,number])=>[(p[0]-center[0])*lonScale,(p[1]-center[1])*DEG_LAT_M] as [number,number],recordXY=records.map(r=>({...r,xy:project([r.longitude,r.latitude])})),placeXY=places.map(v=>({v,xy:project([v.longitude,v.latitude])})),farmXY=(params.farmlandSites??[]).map(project),eventXY=events.map(e=>({e,xy:project([e.longitude,e.latitude])})),xs=recordXY.map(r=>r.xy[0]),ys=recordXY.map(r=>r.xy[1]);
 const minX=Math.min(0,...xs)-GRID_BUFFER_M,maxX=Math.max(0,...xs)+GRID_BUFFER_M,minY=Math.min(0,...ys)-GRID_BUFFER_M,maxY=Math.max(0,...ys)+GRID_BUFFER_M;
 const cols=Math.ceil((maxX-minX)/CELL_SIZE_M)+1,rows=Math.ceil((maxY-minY)/CELL_SIZE_M)+1;
 const loads=new Float64Array(rows*cols),dominantIndexes=new Uint16Array(rows*cols),dominantScores=new Float32Array(rows*cols);dominantScores.fill(-1);
 for(let rIndex=0;rIndex<recordXY.length;rIndex++){const r=recordXY[rIndex],sigma=params.driftRadius+180,reach=Math.ceil(5*sigma/CELL_SIZE_M),baseCol=Math.round((r.xy[0]-minX)/CELL_SIZE_M),baseRow=Math.round((r.xy[1]-minY)/CELL_SIZE_M);for(let dr=-reach;dr<=reach;dr++){const row=baseRow+dr;if(row<0||row>=rows)continue;for(let dc=-reach;dc<=reach;dc++){const col=baseCol+dc;if(col<0||col>=cols)continue;const index=row*cols+col,x=minX+col*CELL_SIZE_M,y=minY+row*CELL_SIZE_M,intensity=(r.payloadKg/1000)*gauss(Math.hypot(x-r.xy[0],y-r.xy[1]),sigma);loads[index]+=intensity;if(intensity>dominantScores[index]){dominantScores[index]=intensity;dominantIndexes[index]=rIndex;}}}}
 return Array.from({length:rows*cols},(_,i)=>{
  const row=Math.floor(i/cols),col=i%cols,x=minX+col*CELL_SIZE_M,y=minY+row*CELL_SIZE_M,longitude=center[0]+x/lonScale,latitude=center[1]+y/DEG_LAT_M;
  let prior=.025,load=loads[i],dominant=records[dominantIndexes[i]]??records[0];
  const slope=.82+.18*(.5+.5*Math.sin((row*7+col*3)*.31)),nearest=placeXY.length?Math.min(...placeXY.map(v=>Math.hypot(x-v.xy[0],y-v.xy[1]))):Infinity,priorityDistance=Math.min(nearest,...farmXY.map(site=>Math.hypot(x-site[0],y-site[1]))),popFactor=1+params.civilianWeight*.55*Math.exp(-priorityDistance/1800);
  prior=Math.min(.88,prior+(1-Math.exp(-load*.75*params.dudRate/.3))*slope*popFactor);
  let posterior=prior;
  if(!params.legacy)for(const {e,xy:event} of eventXY){const d=Math.hypot(x-event[0],y-event[1]),radius=e.type==="SECTOR_CLEARED"?220:params.driftRadius+120,k=gauss(d,radius),lr=e.type==="UXO_DETECTED"?18:e.type==="DRONE_ANOMALY"?4.5:e.type==="CIVILIAN_INCIDENT"?12:e.type==="SECTOR_CLEARED"?.08:2,odds=posterior/(1-posterior),updated=odds*(1+(lr-1)*k);posterior=updated/(1+updated);}
  return{id:`${row}-${col}`,row,col,longitude,latitude,prior,posterior,risk:posterior*popFactor,yield:posterior*params.dudRate*1000,villageDistance:nearest,priorityDistance,munition:dominant.munition};
 });
}
