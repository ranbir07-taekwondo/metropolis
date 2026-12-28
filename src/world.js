import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { CONFIG } from './config.js';

const rand=(a,b)=>a+Math.random()*(b-a);
export class World {
  constructor(scene){
    this.scene=scene; this.objects=[]; this.roadTiles=new Set(); this.buildings=[];
    this.makeGround(); this.makeRoadGrid(); this.makeTrees(115);
  }
  makeGround(){
    const g=new THREE.PlaneGeometry(CONFIG.mapSize,CONFIG.mapSize,1,1);
    const m=new THREE.MeshStandardMaterial({color:CONFIG.colors.grass,roughness:1});
    const ground=new THREE.Mesh(g,m); ground.rotation.x=-Math.PI/2; ground.position.y=-.08; ground.receiveShadow=true; this.scene.add(ground);
    const grid=new THREE.GridHelper(CONFIG.mapSize,CONFIG.mapSize/4,0x647d6d,0x91a38d); grid.position.y=-.055; grid.material.opacity=.14; grid.material.transparent=true; this.scene.add(grid);
    // Water feature on the edge adds a strong environmental landmark.
    const water=new THREE.Mesh(new THREE.PlaneGeometry(17,CONFIG.mapSize),new THREE.MeshStandardMaterial({color:0x4c8f9c,roughness:.28,metalness:.08}));
    water.rotation.x=-Math.PI/2; water.position.set(-44,-.02,0); this.scene.add(water);
    const bank=new THREE.Mesh(new THREE.BoxGeometry(1,.22,CONFIG.mapSize),new THREE.MeshStandardMaterial({color:0xb5b19a}));bank.position.set(-35.2,.02,0);this.scene.add(bank);
  }
  makeRoadGrid(){
    // Initial access road and a cross street; player expands from here.
    for(let x=-24;x<=24;x+=4)this.addRoad(x,0,false);
    for(let z=-20;z<=20;z+=4)this.addRoad(0,z,false);
  }
  key(x,z){return `${Math.round(x/4)},${Math.round(z/4)}`}
  addRoad(x,z,charge=true){
    const k=this.key(x,z); if(this.roadTiles.has(k)) return false;
    this.roadTiles.add(k);
    const slab=new THREE.Mesh(new THREE.BoxGeometry(3.9,.16,3.9),new THREE.MeshStandardMaterial({color:0x3b454a,roughness:.94}));
    slab.position.set(x,0,z);slab.receiveShadow=true;this.scene.add(slab);
    const line=new THREE.Mesh(new THREE.BoxGeometry(.07,.012,3.2),new THREE.MeshBasicMaterial({color:0xd6d0a8}));
    line.position.set(x,.09,z);this.scene.add(line);
    // Sidewalks and kerbs, small details make the road read as a real street.
    for(const side of [-1,1]){
      const walk=new THREE.Mesh(new THREE.BoxGeometry(.34,.11,3.9),new THREE.MeshStandardMaterial({color:0xb9b9aa}));
      walk.position.set(x+side*2.12,.02,z);this.scene.add(walk);
    }
    return true;
  }
  addBuilding(x,z,type){
    const group=new THREE.Group(); group.position.set(x,0,z);
    const palette={residential:[0xd5c6ad,0xb7c6c7,0xd9d9cf,0xb9aa9c],commercial:[0x7897a2,0x8babb1,0x657b87],industrial:[0x9a9a87,0x8d9a91],park:[0x668f63]};
    const colors=palette[type]||palette.residential;
    if(type==='park'){
      const base=new THREE.Mesh(new THREE.BoxGeometry(3.65,.12,3.65),new THREE.MeshStandardMaterial({color:0x54804f}));base.position.y=.08;group.add(base);
      for(let i=0;i<7;i++)this.addTreeTo(group,rand(-1.45,1.45),rand(-1.45,1.45),rand(.65,1.05));
      const path=new THREE.Mesh(new THREE.BoxGeometry(.65,.025,3.2),new THREE.MeshStandardMaterial({color:0xd0c6a8}));path.position.y=.16;group.add(path);
    }else{
      const floors=type==='industrial'?1+Math.floor(rand(0,2)):type==='commercial'?3+Math.floor(rand(0,7)):2+Math.floor(rand(0,6));
      const w=rand(2.25,3.1),d=rand(2.25,3.1),h=floors*(type==='industrial'?1.15:0.72);
      const mat=new THREE.MeshStandardMaterial({color:colors[Math.floor(Math.random()*colors.length)],roughness:.72,metalness:type==='commercial'?.12:0});
      const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);body.position.y=h/2+.15;body.castShadow=true;body.receiveShadow=true;group.add(body);
      const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.08,.12,d+.08),new THREE.MeshStandardMaterial({color:0x505b5d}));roof.position.y=h+.21;group.add(roof);
      // Window bands and balcony-like ledges give each procedural building a distinct silhouette.
      const winMat=new THREE.MeshStandardMaterial({color:0x344e59,metalness:.35,roughness:.22});
      for(let f=0;f<floors;f++){
        const yy=.38+f*.72;
        for(let col=-1;col<=1;col++){
          const win=new THREE.Mesh(new THREE.BoxGeometry(.36,.31,.035),winMat);win.position.set(col*.68,yy,d/2+.02);group.add(win);
          if(Math.random()>.45){const win2=win.clone();win2.position.z=-d/2-.02;group.add(win2);}
        }
        const balcony=new THREE.Mesh(new THREE.BoxGeometry(w+.08,.055,.25),new THREE.MeshStandardMaterial({color:0xe4dfd1}));balcony.position.set(0,yy-.12,d/2+.13);group.add(balcony);
      }
      // Small planted forecourt.
      const garden=new THREE.Mesh(new THREE.BoxGeometry(3.55,.1,.5),new THREE.MeshStandardMaterial({color:0x587d51}));garden.position.set(0,.06,1.7);group.add(garden);
      if(type==='industrial'){
        const stack=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,1.3,8),new THREE.MeshStandardMaterial({color:0x6d7774}));stack.position.set(.8,h+.8,-.5);group.add(stack);
      }
    }
    this.scene.add(group);this.buildings.push({group,type,x,z});return group;
  }
  addTreeTo(parent,x,z,s=1){
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.08*s,.12*s,.8*s,6),new THREE.MeshStandardMaterial({color:0x65513c}));trunk.position.set(x,.4*s,z);parent.add(trunk);
    const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(.48*s,1),new THREE.MeshStandardMaterial({color:[0x477b50,0x56875a,0x668d5d][Math.floor(Math.random()*3)],roughness:1}));crown.position.set(x,.95*s,z);crown.scale.y=1.15;parent.add(crown);
  }
  makeTrees(n){
    for(let i=0;i<n;i++){const x=rand(-33,33),z=rand(-33,33);if(Math.abs(x)<5||Math.abs(z)<5)continue;const g=new THREE.Group();this.addTreeTo(g,0,0,rand(.75,1.25));g.position.set(x,0,z);this.scene.add(g);}
  }
  snap(v){return Math.round(v/4)*4}
  place(x,z,type){
    x=this.snap(x);z=this.snap(z);
    if(this.roadTiles.has(this.key(x,z)))return {ok:false,reason:'Road occupies this tile.'};
    if(this.buildings.some(b=>Math.abs(b.x-x)<3.5&&Math.abs(b.z-z)<3.5))return {ok:false,reason:'This plot is already occupied.'};
    this.addBuilding(x,z,type);return {ok:true,x,z};
  }
}
