// What the film and the README banner share: the palette, the satellite, its ring, and letters that thin as the ring goes by.
const SIGNAL='#ff4b1f',INK='#14100e',PAPER='#f6f3ee';
const cl=x=>Math.max(0,Math.min(1,x)),u=(t,a,b)=>cl((t-a)/(b-a)),out=x=>1-(1-x)**4,io=x=>x<.5?8*x**4:1-(-2*x+2)**4/2,ease=x=>x*x*(3-2*x),mix=(a,b,k)=>a+(b-a)*k;
let RING=1500;                                                                // px per second
const ANTENNAS=new Path2D('M24.69 17.01L15.97 29.94M19.15 17.11L10.23 27.37M14.99 7.31L2.06 16.03M14.89 12.85L4.63 21.77');
let G,NAME;
function PIECES(ctx){G=ctx}
const paint=k=>{G.fillStyle=k;G.fillRect(0,0,G.canvas.width,G.canvas.height)};
const T=(s,x,y,size,w=800,ls=-.05)=>{G.font=`${Math.round(w)} ${size}px Geo`;G.letterSpacing=ls*size+'px';G.fillText(s,x,y);G.letterSpacing='0px'};
function sat(x,y,s,r,color){G.save();G.translate(x,y);G.rotate(r);G.scale(s,s);G.translate(-21.8,-10.2);G.fillStyle=G.strokeStyle=color;G.lineWidth=2.2;G.lineCap='round';G.stroke(ANTENNAS);G.beginPath();G.arc(21.8,10.2,8,0,7);G.fill();G.restore()}
// The ring leaves the surface of the sphere at second c and fades as it grows
function ring(t,c,o,color,w){const q=t-c;if(q<0||q>1.9)return;const r=8*o.s+RING*q;G.save();G.globalAlpha=(1-q/1.9)**1.3;G.strokeStyle=color;G.lineWidth=w*(1+q);G.beginPath();G.arc(o.x,o.y,r,0,7);G.stroke();G.restore()}
// Weight of a letter at (x,y) after those calls: full, thin while the ring passes, full again
function thin(t,calls,x,y,on=1){let d=0;for(const[c,o]of calls){const q=t-c-(Math.hypot(x-o.x,y-o.y)-8*o.s)/RING;if(q>-.05)d=Math.max(d,q<.06?u(q,-.05,.06):1-ease(u(q,.06,.5)))}return mix(900,160,d*on)}
// Each letter keeps the box it has at full weight, so the word never moves
const boxes={};
function box(s,size){const k=s+size;if(!boxes[k]){G.font=`900 ${size}px Geo`;G.letterSpacing='0px';let x=0;boxes[k]=[...s].map((ch,i)=>{const w=G.measureText(ch).width-size*.035,b=[ch,x,w];x+=w;return b});boxes[k].w=x}return boxes[k]}
function measure(){const W=G.canvas.width;NAME=NAME||{};box('Spotinik',100);NAME.size=100*(W*.935)/boxes.Spotinik100.w;NAME.x=W*.03;NAME.y=G.canvas.height*.902}
function letter(ch,x,w,y,size,weight){G.font=`${Math.round(weight)} ${size}px Geo`;G.textAlign='center';G.fillText(ch,x+w/2,y);G.textAlign='left'}
function word(s,at,t,{fall,rise,calls=[]}={}){G.fillStyle=INK;box(s,at.size).forEach(([ch,x,w],i)=>{let y=at.y,k=thin(t,calls,at.x+x+w/2,at.y-at.size*.35);
  if(fall!==undefined){const q=u(t,fall+i*.045,fall+.55+i*.045);if(q>=1)return;y+=at.size*1.35*q**2.4;k=mix(900,160,ease(q))}
  if(rise!==undefined){const q=out(u(t,rise+i*.06,rise+.75+i*.06));if(q<=0)return;y+=at.size*1.35*(1-q);k=Math.min(k,mix(160,900,q))}
  letter(ch,at.x+x,w,y,at.size,k)})}
// A word that comes up letter by letter and leaves the same way
function title(s,x,y,size,color,t,a,b,calls,weight,center){const B=box(s,size);if(center)x=(G.canvas.width-B.w)/2;G.save();G.beginPath();G.rect(0,y-size*1.02,G.canvas.width,size*1.34);if(!calls||t<a+.9)G.clip();G.fillStyle=color;B.forEach(([ch,dx,w],i)=>{const q=out(u(t,a+i*.045,a+.6+i*.045)),e=io(u(t,b-.35+i*.02,b+i*.02));if(q<=0||e>=1)return;letter(ch,x+dx,w,y+size*1.3*(1-q)-size*1.3*e,size,weight??(calls?thin(t,calls,x+dx+w/2,y-size*.35):mix(160,900,q)))});G.restore()}
