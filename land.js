function landscape(){
 const el=document.querySelector('canvas'),c=el.getContext('2d'),w=el.clientWidth,h=el.clientHeight
 if(!w||!h)return
 el.width=w*2;el.height=h*2;c.scale(2,2)
 let seed=381,rand=()=> (seed=seed*16807%2147483647)/2147483647
 function shape(color,points){c.fillStyle=color;c.beginPath();for(let [x,y] of points)c.lineTo(x,y);c.closePath();c.fill()}
 c.fillStyle='#ffedb6';c.beginPath();c.arc(.79*w,.36*h,Math.min(w,h)*.081,0,7);c.fill()
 for(let i=0;i<8;i++){
 let x=w*.79+rand()*120-60,y=h*.23+rand()*55
 c.strokeStyle='#41645e';c.beginPath();c.moveTo(x-7,y-3);c.quadraticCurveTo(x-2,y-3,x,y);c.quadraticCurveTo(x+2,y-4,x+7,y-5);c.stroke()}
 function pine(x,y,s,color){
 shape(color,[[x-1,y],[x,y-s],[x+1,y]])
 for(let j=1;j<=6;j++){let a=y-s+s*.11*j,b=s*(.035+j*.023);shape(color,[[x,a-s*.18],[x-b,a+s*.18],[x,a+s*.13],[x+b,a+s*.18]])}}
 const ridge=(u,i)=>h*([.45,.54,.64,.73][i]+.105*Math.sin(Math.PI*u)+.048*Math.sin(10*u+2*i)+.029*Math.sin(23*u+i)+.005*Math.sin(u*91))
 ;['#c2d5cb','#93b9b1','#64928e','#376f6d'].forEach((color,i)=>{
 let points=[[0,h]]
 for(let x=0;x<w+3;x+=2){
 let y=ridge(x/w,i)+rand()*3
 points.push([x,y]);if(i>1)pine(x,y+3,rand()*(i==2?10:21),color)}
 shape(color,[...points,[w,h]])})
 let lake=c.createLinearGradient(0,.82*h,0,h);lake.addColorStop(0,'#abcac0');lake.addColorStop(1,'#558b88');c.fillStyle=lake;c.fillRect(0,h*.82,w,h*.18)
 for(let i=0;i<540;i++){c.fillStyle=i%2?'#fdf5db66':'#30655f30';c.fillRect(rand()*w,h*(.82+rand()*.18),rand()*48,rand()*1.7)}
 for(let i=0;i<32;i++){
 let x=rand()*w*.36,y=.82*h-2-rand()*12
 c.fillStyle='#f0ddb3';c.fillRect(x,y-6,10,7);shape('#965f45',[[x-2,y-6],[x+5,y-11],[x+12,y-6]])}
 for(let i=0;i<2;i++){
 let color=['#215952','#123f3d'][i],pts=[[0,h]]
 for(let x=0;x<=w+3;x+=3){let u=x/w,y=h*(.8+.32*Math.sin(Math.PI*u)+.07*i)
 pts.push([x,y]);pine(x,y+5,(.025+rand()*.12)*h,color)}
 shape(color,[...pts,[w,h]])}
}
landscape();window.addEventListener('resize',landscape)
