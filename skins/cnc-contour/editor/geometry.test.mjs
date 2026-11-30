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
