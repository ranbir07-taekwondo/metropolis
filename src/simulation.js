import { CONFIG } from './config.js';
export class Simulation {
 constructor(){this.money=CONFIG.startingFunds;this.population=0;this.happiness=50;this.employment=0;this.power=0;this.water=0;this.traffic=100;this.speed=1;this.elapsed=0;this.mail=[];this.lastMail=0;this.buildings={residential:0,commercial:0,industrial:0,park:0};}
 build(type){const cost=CONFIG.costs[type];if(this.money<cost)return {ok:false,reason:'Not enough City Credits.'};this.money-=cost;this.buildings[type]++;return {ok:true};}
 tick(dt){
   if(!this.speed)return;this.elapsed+=dt*this.speed;
   if(this.elapsed<CONFIG.tickSeconds)return false;this.elapsed=0;
   const homes=this.buildings.residential, jobs=this.buildings.commercial*5+this.buildings.industrial*7;
   const capacity=homes*8;this.population=Math.min(capacity,Math.max(0,this.population+(homes?Math.max(1,Math.floor(homes*.5)):0)));
   this.employment=this.population?Math.min(100,Math.round(jobs/this.population*100)):0;
   this.power=this.population?Math.min(100,Math.round((this.buildings.industrial*18+this.buildings.commercial*8+homes*5)/this.population*100)):0;
   this.water=this.population?Math.min(100,Math.round((homes*8+this.buildings.commercial*3)/this.population*100)):0;
   const roadCount=1;this.traffic=Math.max(28,100-Math.max(0,this.population-30)*.55);
   this.happiness=Math.max(5,Math.min(100,Math.round(48+(this.buildings.park*7)+(this.employment-50)*.12-(this.traffic<65?12:0)-(this.power<50?12:0))));
   const tax=Math.floor(this.population*.8);const upkeep=Object.values(this.buildings).reduce((a,b)=>a+b,0)*2;
   this.money+=tax-upkeep;
   if(this.population&&this.population%8===0&&this.population!==this.lastMail){this.lastMail=this.population;this.addMail(this.power<50?'Power supply is unreliable':'A new resident has settled in','Household update');}
   if(this.population>=8&&this.buildings.park===0&&this.mail.length<2)this.addMail('We would love to see a public green space in our neighbourhood.','Resident feedback');
   return true;
 }
 addMail(title,from){this.mail.unshift({title,from,time:Math.floor(this.elapsed)});this.mail=this.mail.slice(0,4);}
}
