// CNC Контур: физические мм; DXF X=Z, Y=radius. Не проверено на стойке.
function geometry(){
 const EPS=1e-7,TAU=2*Math.PI,finite=n=>typeof n==="number"&&Number.isFinite(n);
 const point=(z,x)=>{if(!finite(z)||!finite(x)||x<0)throw Error("Недопустимые координаты");return {z,r:x/2}};
 const dist=(a,b)=>Math.hypot(a.z-b.z,a.r-b.r),angle=(a,c)=>Math.atan2(a.r-c.r,a.z-c.z),norm=a=>((a%TAU)+TAU)%TAU;
 const sweep=s=>s.cw?-norm(angle(s.a,s.c)-angle(s.b,s.c)):norm(angle(s.b,s.c)-angle(s.a,s.c));
 function validPoint(p){if(!p||!finite(p.z)||!finite(p.r)||p.r<0)throw Error("Недопустимая точка");}
 function validate(seg){
  if(!Array.isArray(seg)||!seg.length)throw Error("Добавьте элементы");
  seg.forEach((s,i)=>{validPoint(s.a);validPoint(s.b);if(dist(s.a,s.b)<=EPS)throw Error("Нулевая длина: "+(i+1));if(i&&dist(seg[i-1].b,s.a)>EPS)throw Error("Разрыв: "+(i+1));
   if(s.kind==="arc"){if(!s.c||!finite(s.c.z)||!finite(s.c.r)||typeof s.cw!=="boolean")throw Error("Некорректный центр или направление");
    const r=dist(s.a,s.c);if(r<=EPS||Math.abs(r-dist(s.b,s.c))>EPS*Math.max(1,r))throw Error("Радиусы концов не равны");
    const start=angle(s.a,s.c),d=sweep(s),bottom=-Math.PI/2;if((s.cw?norm(start-bottom):norm(bottom-start))<=Math.abs(d)+EPS&&s.c.r-r < -EPS)throw Error("Дуга пересекает ось детали");
   }else if(s.kind!=="line")throw Error("Неизвестный элемент");
  });return true;
 }
 const line=(a,b)=>({kind:"line",a,b}),arc=(a,b,c,cw)=>({kind:"arc",a,b,c,cw});
 function vertices(seg){validate(seg);return [seg[0].a,...seg.map(s=>s.b)].map(p=>({z:p.z,x:2*p.r}));}
 function dxf(seg){validate(seg);const out=[],add=(...v)=>out.push(...v.map(String)),num=n=>Number(n.toFixed(10));
  add(0,"SECTION",2,"HEADER",9,"$ACADVER",1,"AC1015",9,"$INSUNITS",70,4,9,"$MEASUREMENT",70,1,0,"ENDSEC",0,"SECTION",2,"ENTITIES");
  for(const s of seg){if(s.kind==="line")add(0,"LINE",8,"PROFILE",10,num(s.a.z),20,num(s.a.r),30,0,11,num(s.b.z),21,num(s.b.r),31,0);
   else{const a=s.cw?s.b:s.a,b=s.cw?s.a:s.b;add(0,"ARC",8,"PROFILE",10,num(s.c.z),20,num(s.c.r),30,0,40,num(dist(a,s.c)),50,num(norm(angle(a,s.c))*180/Math.PI),51,num(norm(angle(b,s.c))*180/Math.PI));}}
  add(0,"ENDSEC",0,"EOF");return out.join("\n")+"\n";
 }
 function sample(seg){validate(seg);const p=[seg[0].a];for(const s of seg){if(s.kind==="line")p.push(s.b);else{const a=angle(s.a,s.c),d=sweep(s),r=dist(s.a,s.c),n=Math.max(8,Math.ceil(Math.abs(d)*32));for(let i=1;i<n;i++){const t=a+d*i/n;p.push({z:s.c.z+r*Math.cos(t),r:s.c.r+r*Math.sin(t)});}p.push(s.b);}}return p;}
 return {point,line,arc,validate,vertices,dxf,sample};
}
export const {point,line,arc,validate,vertices,dxf,sample}=geometry();
