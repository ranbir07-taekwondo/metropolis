import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {setupGraphics} from './graphics.js';import {World} from './world.js';import {Simulation} from './simulation.js';import {CameraControls} from './controls.js';import {SpatialAudio} from './audio.js';
const $=id=>document.getElementById(id),canvas=$('game');
const {renderer,scene,camera,sun,target}=setupGraphics(canvas);const world=new World(scene),sim=new Simulation(),audio=new SpatialAudio();
let tool='select',preview=null,clock=new THREE.Clock(),day=0;
const raycaster=new THREE.Raycaster(),mouse=new THREE.Vector2();
const groundPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3();
const controls=new CameraControls(canvas,camera,target,(x,y)=>tap(x,y));
const tools=[...document.querySelectorAll('.tool')];tools.forEach(b=>b.addEventListener('click',()=>{tool=b.dataset.tool;tools.forEach(x=>x.classList.toggle('active',x===b));$('build-info').textContent=tool==='select'?'Tap a building to inspect your city.':`${tool[0].toUpperCase()+tool.slice(1)} · Tap an available plot to place.`;audio.init();}));
document.querySelectorAll('[data-speed]').forEach(b=>b.addEventListener('click',()=>{sim.speed=Number(b.dataset.speed);document.querySelectorAll('[data-speed]').forEach(x=>x.classList.toggle('chosen',x===b));$('pause').textContent=sim.speed?'Ⅱ':'▶';}));
$('pause').addEventListener('click',()=>{sim.speed=sim.speed?0:1;document.querySelectorAll('[data-speed]').forEach(x=>x.classList.toggle('chosen',Number(x.dataset.speed)===sim.speed));$('pause').textContent=sim.speed?'Ⅱ':'▶';});
function worldPoint(x,y){mouse.set(x/innerWidth*2-1,-y/innerHeight*2+1);raycaster.setFromCamera(mouse,camera);return raycaster.ray.intersectPlane(groundPlane,hit)?hit.clone():null;}
function tap(x,y){audio.init();const p=worldPoint(x,y);if(!p)return;const gx=world.snap(p.x),gz=world.snap(p.z);
 if(tool==='select'){const b=world.buildings.find(v=>Math.abs(v.x-gx)<2&&Math.abs(v.z-gz)<2);$('build-info').textContent=b?`${b.type.toUpperCase()} · Plot ${gx}, ${gz}`:'Choose a construction tool to develop this plot.';return;}
 const cost=({road:80,residential:650,commercial:900,industrial:1100,park:450})[tool];
 if(sim.money<cost){toast('Insufficient City Credits.');return;}
 if(tool==='road'){const ok=world.addRoad(gx,gz);if(!ok){toast('Road already exists.');return;}sim.money-=cost;audio.play('road');}
 else{const result=world.place(gx,gz,tool);if(!result.ok){toast(result.reason);return;}sim.build(tool);audio.play('build',camera.position.distanceTo(new THREE.Vector3(gx,0,gz)));}
 toast(`${tool[0].toUpperCase()+tool.slice(1)} placed · −${cost} CC`);updateUI();
}
let toastTimer;function toast(t){const el=$('toast');el.textContent=t;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1800);}
function updateUI(){
 $('money').textContent=sim.money.toLocaleString('en-IN')+' CC';$('population').textContent=sim.population.toLocaleString('en-IN');$('happiness').textContent=sim.population?sim.happiness+'%':'—';$('employment').textContent=sim.employment+'%';$('power').textContent=sim.power+'%';$('water').textContent=sim.water+'%';$('traffic').textContent=sim.traffic+'%';
 $('mail-count').textContent=sim.mail.length;$('inbox').innerHTML=sim.mail.length?sim.mail.map(m=>`<div class="mail"><b>${m.title}</b><small>${m.from}</small></div>`).join(''):'<p class="empty">Your citizens will write when the city has something to say.</p>';
}
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);day+=dt*sim.speed*.012;
 const progressed=sim.tick(dt);if(progressed)updateUI();
 // Subtle sun movement establishes a changing day without heavy post-processing.
 sun.position.set(Math.cos(day)*45,62,Math.sin(day)*35);sun.intensity=1.75+Math.sin(day)*.35;
 renderer.render(scene,camera);
}
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));});
updateUI();animate();setTimeout(()=>$('loading').classList.add('hidden'),500);setTimeout(()=>$('loading').remove(),1000);
