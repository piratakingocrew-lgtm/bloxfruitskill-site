const cv=document.querySelector('canvas'),c=cv.getContext('2d')
function draw(){
let w=cv.width=Math.round(cv.clientWidth/cv.clientHeight*320),x=w*.766
c.translate(x,0)
function poly(color,...pts){c.fillStyle=color;c.beginPath();pts.forEach(p=>c.lineTo(...p));c.fill()}
c.fillStyle='#ff4850';c.shadowColor='#f20';c.shadowBlur=60;c.beginPath();c.arc(0,168,133,0,7);c.fill();c.shadowBlur=0
for(let j=0;j<160;j++){c.fillStyle='#550b1b40';c.fillRect(Math.random()*800-400,Math.random()*240,Math.random()*155,Math.random()*4)}
for(let k=0;k<3;k++){
let points=[]
for(let i=-950;i<600;i+=10)points.push([i,270+k*25-Math.min(170,Math.abs(i)*.42)*(1+.28*Math.sin(i*.032+k))-Math.random()*30])
poly(['#650e20','#380d1a','#160d18'][k],[-950,320],...points,[600,320])}
let ink='#110b15'
c.save();c.translate(0,255);c.rotate(-.12)
poly(ink,[-128,-38],[-56,-17],[65,-15],[119,-44],[83,4],[-90,4])
for(let [x,h,s] of [[-76,162,29],[69,171,30],[0,230,48]]){
 c.fillStyle=ink;c.fillRect(x-3,-h,6,h)
 poly(ink,[x,-h],[x+22,-h-3],[x+47,-h+6],[x+66,-h+3],[x+42,-h+15],[x+18,-h+10],[x,-h+16])
 for(let i=0;i<3;i++){
 let y=-h+24+i*(h-45)/3,a=s*(.74+i*.19)
 c.beginPath();c.moveTo(x-a,y);c.lineTo(x+a,y);c.quadraticCurveTo(x+a-10,y+22,x+a+6,y+(h-45)/3-4);c.quadraticCurveTo(x,y+(h-45)/3-13,x-a-7,y+(h-45)/3-4);c.quadraticCurveTo(x-a+8,y+16,x-a,y);c.fill()
 }}
c.strokeStyle=ink;c.lineWidth=2
for(let d of [-1,1])for(let j=0;j<4;j++){c.beginPath();c.moveTo(0,-210+j*23);c.lineTo(d*(121-j*6),-27);c.stroke()}
c.fillStyle='#ff5a43';for(let i=-8;i<9;i++)c.fillRect(i*10,-10,5,4)
if(skull.naturalWidth)c.drawImage(skull,-21,-143,42,42)
c.restore()
for(let i=0;i<11;i++){let a=Math.random()*500-250,b=Math.random()*99+36;if(Math.abs(a)>92)poly(ink,[a-12,b-4],[a,b],[a+10,b-6],[a,b+4])}
for(let i=0;i<300;i++){let a=Math.random()*1400-950,b=Math.random()*320;c.fillStyle='#ff563c99';c.fillRect(a,b,b>260?Math.random()*85:Math.random()*4,1.5)}
}
let skull=new Image();skull.onload=draw;skull.src='skull-crossed-bones.svg';window.addEventListener('resize',draw);draw()
