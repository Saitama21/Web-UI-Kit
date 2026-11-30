import * as g from './geometry.mjs';
function tests(g){
 const p=g.point;let count=0;function check(x,label){if(!x)throw Error(label);count++}function throws(f,label){let hit=false;try{f()}catch{hit=true}check(hit,label)}
 const step=[g.line(p(0,60),p(-20,60)),g.line(p(-20,60),p(-20,50)),g.line(p(-20,50),p(-50,50))];
 check(g.validate(step),"open profile");check(g.vertices(step)[3].x===50,"diameter");check(g.dxf(step).includes("20\n30\n"),"physical radius");check((g.dxf(step).match(/\nLINE\n/g)||[]).length===3,"line count");
 const a=g.arc(p(-45,50),p(-50,40),p(-45,40),false);
 check(g.validate([a]),"arc");check(g.sample([a]).length>10,"arc rendering");check(g.dxf([a]).includes("40\n5\n"),"arc R5");
 throws(()=>g.validate([g.line(p(0,60),p(0,60))]),"zero length");throws(()=>g.validate([step[0],step[2]]),"gap");throws(()=>p(0,-1),"negative diameter");throws(()=>g.validate([g.arc(p(0,10),p(10,10),p(0,0),true)]),"unequal radius");throws(()=>g.validate([g.arc(p(0,1),p(2,1),{z:1,r:.5},false)]),"axis crossing");return count;
}
console.log(tests(g)+' checks passed');


const assert=(ok,msg)=>{if(!ok)throw Error(msg);};
function groups(doc){const s=doc.trimEnd().split(/\r?\n/);assert(s.length%2===0,"tag pairs");return Array.from({length:s.length/2},(_,i)=>[Number(s[2*i]),s[2*i+1]]);}
function entities(t){const a=t.findIndex(x=>x[0]===2&&x[1]==="ENTITIES")+1,b=t.findIndex((x,i)=>i>=a&&x[0]===0&&x[1]==="ENDSEC");assert(a>0&&b>a,"ENTITIES");const e=[];for(const x of t.slice(a,b)){if(x[0]===0)e.push([]);e.at(-1).push(x);}return e;}
const p=g.point;
const demo=[g.line(p(0,60),p(-18,60)),g.line(p(-18,60),p(-20,56)),g.line(p(-20,56),p(-20,50)),g.line(p(-20,50),p(-45,50)),g.arc(p(-45,50),p(-50,40),p(-45,40),false),g.line(p(-50,40),p(-50,30))];
const doc=g.dxf(demo),t=groups(doc),es=entities(t);
const val=(e,c)=>e.find(x=>x[0]===c)?.[1];
for(const s of ["HEADER","TABLES","BLOCKS","ENTITIES","OBJECTS"])assert(t.some(x=>x[0]===2&&x[1]===s),s);
assert(t.some((x,i)=>x[0]===9&&x[1]==="$INSUNITS"&&t[i+1][1]==="4"),"mm");
assert(es.length===6&&es.filter(x=>val(x,0)==="LINE").length===5,"six entities");
assert(es.every(e=>val(e,330)==="17"),"modelspace owner");
assert(es.every(e=>e.some(x=>x[0]===100&&x[1]==="AcDbEntity")),"subclasses");
const arc=es[4];assert(val(arc,0)==="ARC"&&+val(arc,40)===5&&+val(arc,50)===90&&+val(arc,51)===180,"R5 CCW");
assert(+val(es[0],20)===30&&+val(es[0],11)===-18,"physical scale");
const cw=entities(groups(g.dxf([g.arc(p(-50,40),p(-45,50),p(-45,40),true)])))[0];
assert(+val(cw,50)===90&&+val(cw,51)===180,"R5 CW reversal");
const big=groups(g.dxf(Array.from({length:2000},(_,i)=>g.line(p(-i,60),p(-i-1,60)))));
const ids=big.filter((x,i)=>(x[0]===5||x[0]===105)&&big[i-1]?.[1]!=="$HANDSEED").map(x=>x[1]);
assert(ids.length===new Set(ids).size,"unique handles");
const seed=big.findIndex(x=>x[0]===9&&x[1]==="$HANDSEED");
assert(parseInt(big[seed+1][1],16)>Math.max(...ids.map(x=>parseInt(x,16))),"next handle");
assert(entities(big).length===2000,"large document");
assert(t.at(-1)[1]==="EOF","EOF");
console.log("R2000 regression passed: sections, units, 6 elements, radius/direction, scale, 2000 entities, unique handles and seed.");
