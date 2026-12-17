const nav=document.querySelector('nav'),watch=document.querySelector('#watch'),again=document.querySelector('#again'),plot=document.querySelector('#plot'),story=document.querySelector('#story'),audio=document.querySelector('audio');
let playing=false;
function draw(sec){
 t=sec;
 c.setTransform(1.25,0,0,1.25,0,0);
 c.lineJoin=c.lineCap='round';c.imageSmoothingQuality='high';
 if(t<14.45)winter();
 else if(t<26.38)summer();
 else ocean();
 screenFinish()
}
function showPlot(yes){story.hidden=!yes;plot.setAttribute('aria-expanded',String(yes))}
function finish(){
 playing=false;draw(39.52);nav.hidden=false;watch.hidden=true;again.hidden=plot.hidden=false
}
function tick(){
 if(!playing)return;
 if(audio.ended||audio.currentTime>=39.6){finish();return}
 draw(audio.currentTime);requestAnimationFrame(tick)
}
function play(){
 if(playing)return;
 showPlot(false);playing=true;nav.hidden=true;audio.currentTime=0;
 audio.play().catch(()=>{playing=false;nav.hidden=false});
 tick()
}
watch.onclick=again.onclick=play;plot.onclick=()=>showPlot(story.hidden);
document.addEventListener('keydown',e=>{
 if(e.code==='Escape')showPlot(false);
 if(e.code==='Space'&&document.activeElement===document.body&&!playing&&!nav.hidden){e.preventDefault();play()}
});
Promise.all(Object.keys(assets).map(async name=>{let im=new Image();im.src=assets[name];await im.decode();art[name]=im})).then(()=>{
 grain=c.createPattern(art.grain,'repeat');
 vignette=rad(640,339,790,'#030f2b00',[.61,'#030f2b00'],'#030e3259');
 draw(-1);nav.hidden=false
})
