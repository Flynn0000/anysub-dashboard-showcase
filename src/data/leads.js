/* extracted from the legacy lead generator */
export const intents=['High','Medium','Low']
const leadFixtures=[
  {id:'l1',project:'LEVEL8 Cases',kind:'Post',sub:'r/onebag',hours:1,title:'Looking for a carry-on that fits EU budget airline limits',body:'Flying a lot next spring and my current bag is too big. Considering the Air carry-on but want honest opinions on the wheels and handle after a few trips. Does it fit the stricter European airline limits?',intent:'High',signal:'Product interest',votes:24,comments:11,waiting:true,why:'The author is considering the Air carry-on for upcoming trips and is asking for practical feedback on its size and durability.',intentCopy:'Considering a specific product before buying.',signalCopy:'Names the Air carry-on and asks about its fit.',next:'Share the carry-on dimensions and specific wheel and handle experience.'},
  {id:'l2',project:'LEVEL8 Cases',kind:'Post',sub:'r/travel',hours:3,title:'Switching from Away, which hard-shell should I get next?',body:'My shell cracked after eight flights. Budget is around $250 and I want something that survives checked baggage.',intent:'High',signal:'Competitor mention',votes:18,comments:7,waiting:true,why:'The author mentions a competing suitcase, has a stated budget and is actively looking for a replacement.',intentCopy:'Ready to replace a failed suitcase.',signalCopy:'Names Away while asking for an alternative.',next:'Offer factual guidance on shell durability and checked baggage.'},
  {id:'l3',project:'LEVEL8 Cases',kind:'Comment',sub:'r/HerOneBag',hours:6,title:'Any lightweight case with a front laptop pocket?',body:'I work from airports and hate unpacking the whole bag at security. Has anyone found one that stays under 7 kg?',intent:'Medium',signal:'Recommendation request',votes:9,comments:4,waiting:true,why:'The author is comparing lightweight luggage options with a specific need for quick laptop access.',intentCopy:'Researching a purchase and comparing options.',signalCopy:'Asks for a specific feature and weight limit.',next:'Suggest relevant lightweight options and explain the laptop access.'},
  {id:'l4',project:'LEVEL8 Cases',kind:'Post',sub:'r/backpacks',hours:24,title:'Overwhelmed by suitcase options for a two week trip',body:'I have compared far too many and still cannot decide between a carry-on and a medium check-in.',intent:'Medium',signal:'Recommendation request',votes:12,comments:8,waiting:false},
  {id:'l5',project:'LEVEL8 Cases',kind:'Post',sub:'r/onebag',hours:30,title:'Buyer considering the Air carry-on',body:'I keep coming back to the Air carry-on. Before I order, can anyone who owns it tell me how the wheels and handle hold up after a few trips?',intent:'High',signal:'Product interest',votes:31,comments:14,waiting:true,why:'The author has narrowed the choice to one of your models and is asking for owner proof before ordering.',intentCopy:'Ready to order once one concern is answered.',signalCopy:'Names the Air carry-on.',next:'Answer the wheel and handle question with specific use over time.'},
  {id:'l6',project:'LEVEL8 Cases',kind:'Post',sub:'r/manybaggers',hours:47,title:'Traveller asks for a carry-on under 7 kg',body:'I have a strict 7 kg limit for a trip. Which carry-on would you recommend?',intent:'High',signal:'Recommendation request',votes:14,comments:8,waiting:true},
  {id:'l7',project:'LEVEL8 Cases',kind:'Comment',sub:'r/travel',hours:63,title:'What is worth checking before buying a new suitcase?',body:'I am researching suitcase sizes, wheels and materials before my next holiday.',intent:'Low',signal:'Product interest',votes:5,comments:2,waiting:false},
  {id:'l8',project:'LEVEL8 Cases',kind:'Post',sub:'r/backpacks',hours:110,title:'Carry-on suggestions for train and air travel',body:'I would like a case that fits overhead bins and is easy to move between train platforms.',intent:'Medium',signal:'Recommendation request',votes:11,comments:5,waiting:false},
  {id:'l9',project:'LEVEL8 Cases',kind:'Post',sub:'r/onebag',hours:190,title:'Choosing between a rolling case and a travel backpack',body:'Planning a trip later this year and hoping to understand what works for longer journeys.',intent:'Low',signal:'Product interest',votes:8,comments:3,waiting:false},
  {id:'l10',project:'LEVEL8 Cases',kind:'Comment',sub:'r/travel',hours:360,title:'Need a hard shell suitcase for frequent trips',body:'I travel frequently and would appreciate advice about cases that hold up over time.',intent:'High',signal:'Recommendation request',votes:6,comments:2,waiting:false},
  {id:'d1',project:'DDPAI',kind:'Post',sub:'r/dashcams',hours:2,title:'Dash cam recommendation with clear night footage?',body:'I drive home after dark and want a camera that captures readable details at night. Which models should I compare?',intent:'High',signal:'Recommendation request',votes:19,comments:9,waiting:true},
  {id:'d2',project:'DDPAI',kind:'Post',sub:'r/dashcams',hours:8,title:'DDPAI or VIOFO for front and rear coverage?',body:'I am comparing DDPAI and VIOFO two-camera kits before ordering. Parking mode and easy installation matter most.',intent:'High',signal:'Competitor mention',votes:15,comments:8,waiting:true},
  {id:'d3',project:'DDPAI',kind:'Comment',sub:'r/Dashcam',hours:36,title:'Can I export footage directly to my phone?',body:'Looking for a simple way to download recordings after a drive. What works well?',intent:'Medium',signal:'Product interest',votes:10,comments:3,waiting:false},
  {id:'d4',project:'DDPAI',kind:'Post',sub:'r/cars',hours:72,title:'Front camera for a road trip',body:'I need a camera before my next road trip and would appreciate suggestions for a reliable setup.',intent:'Low',signal:'Recommendation request',votes:7,comments:4,waiting:false},
  {id:'f1',project:'Firmoo',kind:'Post',sub:'r/glasses',hours:6,title:'Buyers ask about online ordering and lens clarity',body:'Has anyone ordered prescription glasses online? How is lens clarity, and are the prescriptions checked before shipping?',intent:'High',signal:'Recommendation request',votes:22,comments:19,waiting:true},
  {id:'f2',project:'Firmoo',kind:'Post',sub:'r/glasses',hours:24,title:'Student wants blue light glasses advice',body:'I study on a laptop most of the day and my eyes feel tired. Are blue light glasses worth it on a student budget, and which frames last?',intent:'Medium',signal:'Recommendation request',votes:9,comments:17,waiting:true},
  {id:'f3',project:'Firmoo',kind:'Comment',sub:'r/optometry',hours:65,title:'Choosing glasses for everyday work',body:'I am comparing frames and basic lenses for a new prescription.',intent:'Low',signal:'Product interest',votes:4,comments:3,waiting:false},
  {id:'i1',project:'INIU shop',kind:'Post',sub:'r/powerbanks',hours:5,title:'Looking for a compact power bank for travel',body:'I have a trip coming up and want a compact charger with enough capacity for my phone. Any suggestions?',intent:'High',signal:'Recommendation request',votes:14,comments:8,waiting:true},
  {id:'i2',project:'INIU shop',kind:'Comment',sub:'r/UsbCHardware',hours:20,title:'Which fast charging power bank works well?',body:'I want to compare portable chargers that support USB-C fast charging without getting too warm.',intent:'Medium',signal:'Product interest',votes:11,comments:6,waiting:true},
  {id:'i3',project:'INIU shop',kind:'Post',sub:'r/powerbanks',hours:34,title:'Looking for a power bank that will not die in a year',body:'Trying to find a reliable power bank for regular travel and daily use.',intent:'High',signal:'Recommendation request',votes:15,comments:7,waiting:false},
  {id:'i4',project:'INIU shop',kind:'Post',sub:'r/travel',hours:70,title:'Lightweight charging options for a weekend trip',body:'I am comparing charger sizes and capacities to pack less.',intent:'Low',signal:'Product interest',votes:8,comments:4,waiting:false}
];
const catalog={
 'LEVEL8 Cases':['onebag|manybaggers|travel|backpacks','a hard-shell carry-on|a cabin bag with quiet wheels|a lightweight suitcase|a front-opening carry-on|a compact roller|a 20-inch spinner|a clamshell suitcase|a smaller cabin bag','short business trips|train travel in Europe|a two-week trip|rough pavements|frequent flying|packing a laptop|long layovers|family holidays'],
 'DDPAI':['Dashcam|DashcamVideos|CarAV','a dual dash cam|a 4K dash cam|a front and rear camera|a compact dash cam|a parking mode camera|a GPS dash cam|a capacitor dash cam|a low profile camera','night driving|a parked car|a small windshield|extreme heat|long road trips|a hybrid car|rental cars|a new driver'],
 'INIU shop':['UsbCHardware|onebag|travel','a 65W power bank|a slim power bank|a portable charger|a fast USB-C charger|a laptop battery pack|a travel adapter|a compact battery|a dual-port charger','a weekend trip|two phones|overnight flights|long commutes|a work laptop|a camera kit|bike touring|a camping trip'],
 Firmoo:['glasses|optometry','a pair of light frames|a pair of prescription sunglasses|a pair of progressives','working at a screen|driving at night|reading outdoors'],
 Daybreak:['pourover|Coffee','a medium roast|a decaf blend|a light roast','pour-over|cold brew|espresso'],
 Trailbound:['hiking|backpacks','a waterproof pack|a light daypack|a 30L backpack','overnight hikes|a mountain trek|winter walks']
};
export function makeExamples(PROJECTS,previousTotals){
 const out=[];
 PROJECTS.forEach((p,index)=>{
 const [subs,things,uses]=(catalog[p.n]||['AskReddit','a new option','daily use']).map(x=>x.split('|'));
 let n=0;
 const total=p.l,hi=({'LEVEL8 Cases':43,Firmoo:2,DDPAI:28,'INIU shop':14,Daybreak:9,Trailbound:5})[p.n]??Math.round(total*.5);
 const prior=previousTotals[p.n]?.[0]??total;
 const pool=leadFixtures.filter(x=>x.project===p.n);
 for(let week=0;week<9;week++){
 const count=week===0?total:week===1?prior:Math.round(total*(.75+((week*3+index)%7)*.06));
 const high=week===0?hi:week===1?({'LEVEL8 Cases':26,Firmoo:3,DDPAI:28,'INIU shop':9,Daybreak:7,Trailbound:5})[p.n]??0:Math.round(count*.435),med=week===0&&p.n==='LEVEL8 Cases'?23:Math.round((count-high)*.7);
 [high,med,count-high-med].forEach((num,i)=>{
 const intent=intents[i],weights=week===0&&p.n==='LEVEL8 Cases'?[[5,8,6,7,4,8,5],[2,4,3,5,2,4,3],[1,1,1,2,0,1,0]][i]:[8,11,9,14,6,12,8].map((_,k)=>[8,11,9,14,6,12,8][(k+index+i+week)%7]);
 let days=[];
 for(let d=0;d<7;d++){
 const limit=Math.round(num*weights.slice(0,d+1).reduce((a,b)=>a+b)/weights.reduce((a,b)=>a+b));
 while(days.length<limit)days.push(d)
 }
 const samples=pool.filter(x=>x.intent===intent&&Math.floor(x.hours/168)===week);
 for(const f of samples){
 if(!days.length)break;
 const k=days.indexOf(Math.floor(f.hours/24)%7);
 days.splice(Math.max(0,k),1);out.push({...f});
 }
 days.forEach((day,j)=>{
 const t=n++,a=things[t%things.length],u=uses[Math.floor(t/things.length)%uses.length];
 const hours=168*week+day*24+9+((t*7+i+index)%15);
 const q=[`Which ${a.slice(a.indexOf(' ')+1)} would you buy for ${u}?`,`Is ${a} worth it for ${u}?`,`Thoughts on ${a} for ${u}?`];
 const supplemental=[`Who has tried ${a} for ${u}?`,`Looking for ${a} for ${u}`,`Would you recommend ${a} for ${u}?`];
 const topic=[`I need ${a} for ${u} and I'm deciding this week. What would you choose, and why?`,`I'm comparing a few options for ${u}. Anyone tried ${a} recently? Curious what actually makes a difference.`,`I've been reading about ${a}. Would love to hear how it holds up for ${u}.`];
 out.push({id:'p'+index+'-'+t,project:p.n,kind:t%4===1?'Comment':'Post',sub:'r/'+subs[(t+day)%subs.length],hours,intent,signal:t%3?'Recommendation request':'Product interest',title:(Math.floor(t/(things.length*uses.length))%2?supplemental:q)[i],body:topic[i],votes:3+(t*13+index)%73,comments:2+(t*3+index)%29,waiting:i!==2&&t%4===0,
 why:[`The buyer has set a deadline and is asking for a specific recommendation for ${u}.`,`The author is comparing options for ${u} and needs first-hand experience.`,`There is interest in ${a}, but the author has not indicated a buying timeline.`][i],
 next:`Ask which features matter most for ${u}. Share one relevant specification and a limitation, and disclose your affiliation.`});
 });
 });
 }
 });
 out.sort((a,b)=>a.hours-b.hours);
 for(const p of PROJECTS)out.filter(x=>x.project===p.n).slice(0,p.tracked||0).forEach(x=>x.tracked=true);
 return out;
}
