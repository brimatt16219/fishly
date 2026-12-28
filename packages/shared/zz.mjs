import * as C from '@fishly/content';
import { WalkMap } from './src/walk.ts';
const m=C.SEA_MAP; const w=new WalkMap(m);
const [,, ...a] = process.argv; const cs=1;
for (let i=0;i<a.length;i+=3){ const [X,Z,R]=a.slice(i,i+3).map(Number);
const seen=[];
const near=(what,x,z,y)=>{ if(Math.abs(x-X)<R&&Math.abs(z-Z)<R) seen.push({what,x:x-X,z:z-Z,y});};
for (const p of C.TOWNSFOLK.people) near('*'+p.id,p.x,p.z,p.y);
for (const k of ['obstacles','walkways']) for (const o of m[k]) { const [model,x,y,z]=Array.isArray(o)?o:[o.model,o.x??o.at?.[0],o.y,o.z??o.at?.[2]]; near(model,x,z,y);}
const letters='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOQRSTUVWXYZ0123456789';
const rows=[]; for(let z=-R;z<=R;z+=cs){let r=''; for(let x=-R;x<=R;x+=cs/2){ const X1=X+x,Z1=Z+z; r+= w.waterAt(X1,Z1)&&!w.onLand(X1,Z1)&&!w.onWalkway(X1,Z1)?'~': w.fits(X1,Z1)?'.':'#';} rows.push(r.split(''));}
console.log('=== ',X,Z,R);
rows.forEach((r,i)=>console.log(String(-R+i*cs).padStart(4),r.join('')));
console.log(seen.map(s=>`${s.what} ${s.x.toFixed(1)},${s.z.toFixed(1)}${s.y!==undefined?' y'+s.y:''}`).join(' | '));
}
