// Builds vendor/ksa.json from Natural Earth (public domain): Saudi border, regions, neighbours and cities.
// Same code runs in the browser (check) and in Node (GitHub job).
function buildKSA(c,a1,pp){
 const NB=['SAU','KWT','IRQ','JOR','YEM','OMN','ARE','QAT','BHR','IRN','EGY','SDN','ERI','ISR','PSE','SYR','DJI','ETH','SOM'];
 const r3=v=>Math.round(v*1000)/1000;
 function dp(pts,tol){ // Douglas-Peucker
  if(pts.length<=4)return pts;
  const keep=new Uint8Array(pts.length);keep[0]=keep[pts.length-1]=1;const st=[[0,pts.length-1]];
  while(st.length){const [a,b]=st.pop();let md=0,mi=-1;const [x1,y1]=pts[a],[x2,y2]=pts[b],dx=x2-x1,dy=y2-y1,L=dx*dx+dy*dy;
   for(let i=a+1;i<b;i++){const [x,y]=pts[i];let d;if(L===0)d=(x-x1)**2+(y-y1)**2;else{let t=((x-x1)*dx+(y-y1)*dy)/L;t=Math.max(0,Math.min(1,t));d=(x-x1-t*dx)**2+(y-y1-t*dy)**2}if(d>md){md=d;mi=i}}
   if(md>tol*tol){keep[mi]=1;st.push([a,mi],[mi,b])}}
  return pts.filter((p,i)=>keep[i]);
 }
 const ring=(r,tol)=>{const s=dp(r,tol).map(p=>[r3(p[0]),r3(p[1])]);const o=[];for(const p of s){const q=o[o.length-1];if(!q||q[0]!==p[0]||q[1]!==p[1])o.push(p)}return o.length>=4?o:null};
 const geom=(g,tol)=>{const polys=g.type==='Polygon'?[g.coordinates]:g.coordinates;const out=[];
  for(const poly of polys){const rr=poly.map(r=>ring(r,tol)).filter(Boolean);if(rr.length)out.push(rr)}
  return {type:'MultiPolygon',coordinates:out}};
 const countries=c.features.filter(f=>NB.includes(f.properties.ADM0_A3)).sort((x,y)=>x.properties.ADM0_A3<y.properties.ADM0_A3?-1:1)
  .map(f=>({a:f.properties.ADM0_A3,n:f.properties.NAME_EN||f.properties.NAME,g:geom(f.geometry,f.properties.ADM0_A3==='SAU'?0.004:0.012)}));
 const regions=a1.features.filter(f=>f.properties.adm0_a3==='SAU').sort((x,y)=>x.properties.name<y.properties.name?-1:1)
  .map(f=>({n:f.properties.name,ar:f.properties.name_ar||'',east:f.properties.name==='Ash Sharqiyah',g:geom(f.geometry,0.004)}));
 const places=pp.features.filter(f=>f.properties.adm0_a3==='SAU').sort((x,y)=>(y.properties.pop_max-x.properties.pop_max)||(x.properties.name<y.properties.name?-1:1))
  .map(f=>({n:f.properties.name,lat:r3(f.properties.latitude),lng:r3(f.properties.longitude),pop:f.properties.pop_max}));
 return JSON.stringify({source:'Natural Earth (public domain) naturalearthdata.com · 10m admin 0, admin 1, populated places · simplified',countries,regions,places});
}
if(typeof module!=='undefined')module.exports=buildKSA;
