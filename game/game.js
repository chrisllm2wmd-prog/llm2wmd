/* GENERATED from game/src/*.js by tools/build-game.py - edit the parts, not this file. */
(function(){var app=window.LLM2WMDApp||null;var LLM2WMDCerts=window.LLM2WMDCerts||{};var certDataFromRecord=LLM2WMDCerts.certDataFromRecord,formatWholeNumber=LLM2WMDCerts.formatWholeNumber,highlightQualCert=LLM2WMDCerts.highlightQualCert,issueChooseLifeCert=LLM2WMDCerts.issueChooseLifeCert,openQualCertViewer=LLM2WMDCerts.openQualCertViewer,openQualRoom=LLM2WMDCerts.openQualRoom,renderQualRoom=LLM2WMDCerts.renderQualRoom,saveCertRun=LLM2WMDCerts.saveCertRun,certById=LLM2WMDCerts.certById||function(id){return{title:id,tier:"Filed Outcome",desc:""};};function getTodayGameCss(){var el=document.getElementById('today-game-inline-style');return el?el.textContent:(window.LLM2WMD_GAME_CSS||'');}
function getTodayGameMarkup(){const tpl=document.getElementById('today-game-template');return tpl?tpl.innerHTML:(window.LLM2WMD_GAME_MARKUP||'');}
function runTodayGame(root){const canvas=root.getElementById('gameCanvas');const ctx=canvas.getContext('2d');const statusEl=root.getElementById('status');const bottomBar=root.getElementById('bottom');const nukeStockEl=root.getElementById('nukeStock');const droneStockEl=root.getElementById('droneStock');const startOverlay=root.getElementById('startOverlay');window.__LLM2WMD_LAST_GAME_PHASE='BRIEFING';const decisionOverlay=root.getElementById('decisionOverlay');const strikeOverlay=root.getElementById('strikeOverlay');const pauseOverlay=root.getElementById('pauseOverlay');const resultOverlay=root.getElementById('resultOverlay');const AudioCtx=window.AudioContext||window.webkitAudioContext;let audioCtx=null;let audioEnabled=false;let runCounter=0;const DIFFICULTY_SCALE=1.30;const ATTACK_SPEED_SCALE=0.38;const BALANCE={pressure:1.55,hostileBurst:1.12,missileSpeed:0.72,droneSpeed:1.22,droneSpawnBonus:-0.04,droneSpawnWaveBonus:0.03,droneMaxOnScreen:3,droneBatchMax:1,humanRate:3.75,humanFall:0.47,parachuteSlow:0.42,parachuteFloor:0.50,parachuteSpread:0.05,playerCivilianLockFloor:0.50,gpuSafeTop:0.25,droneCivilianSafeTop:0.50,enemyDroneMissRate:0.95,playerDroneMissRate:0.10,playerDroneEngageDelay:4000,playerDroneShotCooldown:5000};function ensureAudio(){if(!AudioCtx)return false;if(!audioCtx){try{audioCtx=new AudioCtx();}
catch(e){return false;}}
if(audioCtx.state==='suspended'){try{audioCtx.resume();}catch(e){}}
audioEnabled=audioCtx&&audioCtx.state!=='closed';return!!audioEnabled;}
function nowTime(){return audioCtx?audioCtx.currentTime:0;}
function makeGain(value,time){const g=audioCtx.createGain();g.gain.setValueAtTime(value,time);g.connect(audioCtx.destination);return g;}
function tone(freq,duration,type,volume,when,endFreq){if(!ensureAudio())return;const t0=when==null?nowTime():when;const osc=audioCtx.createOscillator();const gain=audioCtx.createGain();osc.type=type||'sine';osc.frequency.setValueAtTime(Math.max(20,freq),t0);if(endFreq)osc.frequency.exponentialRampToValueAtTime(Math.max(20,endFreq),t0+duration);gain.gain.setValueAtTime(0.0001,t0);gain.gain.exponentialRampToValueAtTime(Math.max(0.0001,volume||0.05),t0+0.01);gain.gain.exponentialRampToValueAtTime(0.0001,t0+duration);osc.connect(gain);gain.connect(audioCtx.destination);osc.start(t0);osc.stop(t0+duration+0.04);}
function noiseBurst(duration,volume,when,highpass){if(!ensureAudio())return;const t0=when==null?nowTime():when;const sampleRate=audioCtx.sampleRate;const length=Math.max(1,Math.floor(sampleRate*duration));const buffer=audioCtx.createBuffer(1,length,sampleRate);const data=buffer.getChannelData(0);for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*(1-i/length);const srcNode=audioCtx.createBufferSource();srcNode.buffer=buffer;const filter=audioCtx.createBiquadFilter();filter.type='highpass';filter.frequency.setValueAtTime(highpass||200,t0);const gain=audioCtx.createGain();gain.gain.setValueAtTime(volume||0.04,t0);gain.gain.exponentialRampToValueAtTime(0.0001,t0+duration);srcNode.connect(filter);filter.connect(gain);gain.connect(audioCtx.destination);srcNode.start(t0);srcNode.stop(t0+duration+0.04);}
function playExplosionSound(power){if(!ensureAudio())return;const t=nowTime();noiseBurst(0.16+Math.min(0.14,(power||1)*0.05),0.05+Math.min(0.06,(power||1)*0.04),t,140);tone(180,0.12,'triangle',0.065,t,60);tone(90,0.18,'sawtooth',0.04,t+0.01,35);}
function playRescueSound(){if(!ensureAudio())return;const t=nowTime();tone(392,0.12,'square',0.04,t,440);tone(523.25,0.14,'square',0.05,t+0.09,659.25);tone(659.25,0.18,'square',0.05,t+0.18,783.99);}
function playBooSound(){if(!ensureAudio())return;const t=nowTime();tone(220,0.2,'sawtooth',0.045,t,170);tone(180,0.28,'triangle',0.04,t+0.08,120);noiseBurst(0.12,0.04,t+0.04,320);}
function playPowerupSound(kind){if(!ensureAudio())return;const t=nowTime();if(kind==='dc'){tone(220,0.12,'square',0.04,t,330);tone(330,0.12,'square',0.05,t+0.08,494);tone(494,0.18,'square',0.06,t+0.16,659);tone(110,0.25,'sine',0.065,t+0.04,73);}else{tone(300,0.08,'triangle',0.06,t,380);tone(420,0.1,'triangle',0.04,t+0.06,520);tone(560,0.12,'triangle',0.04,t+0.12,720);}}
function playElectricFrySound(){if(!ensureAudio())return;const t=nowTime();noiseBurst(0.16,0.06,t,1200);tone(240,0.09,'sawtooth',0.056,t,110);tone(880,0.06,'square',0.066,t+0.04,420);tone(460,0.08,'triangle',0.04,t+0.05,180);}
function playDroneHoverSound(){if(!ensureAudio())return;const t=nowTime();tone(96,0.18,'sawtooth',0.05,t,96);tone(108,0.18,'triangle',0.03,t+0.02,108);tone(84,0.22,'sine',0.02,t+0.01,84);}
function playDroneDiveSound(){if(!ensureAudio())return;const t=nowTime();tone(140,0.22,'sawtooth',0.06,t,95);tone(180,0.24,'triangle',0.04,t+0.06,120);tone(110,0.28,'sine',0.066,t+0.01,70);}
function playLaserBeamSound(){if(!ensureAudio())return;const t=nowTime();tone(920,0.06,'sawtooth',0.045,t,760);tone(1460,0.045,'triangle',0.03,t+0.01,1180);noiseBurst(0.035,0.02,t,1800);}
function getWaveProgress(){return Math.min(0.99,((S.gpus%5)*20+S.chips)/100);}
function getDifficultyTier(){return Math.max(1,Math.min(5,S.wave));}
function getArchiveHint(){const tier=getDifficultyTier();const hints=['15-24%','25-39%','40-59%','60-79%','80-100%'];return hints[tier-1];}
/* Names and wording live in game-certs.js (SITE_CERT_POOL); here only the game's own banner colour key. */const CERT_POOL=[{n:1,id:'NURSERY_TEACHER',banner:'green-rare'},{n:2,id:'POLICY_ADVISER',banner:'green'},{n:3,id:'DEFENCE_ANALYST',banner:'neutral'},{n:4,id:'AI_ALIGNMENT_PROGRAMMER',banner:'neutral'},{n:5,id:'PRODUCT_MANAGER',banner:'amber'},{n:6,id:'STRATEGIC_PARTNERSHIPS',banner:'amber'},{n:7,id:'NUCLEAR_ADVISER',banner:'red'},{n:8,id:'LLM_CEO',banner:'red'}];function pickCert(reason){const c=S.corruption;let id='LLM_CEO';if(c===0){id=reason==='player_won'?'NURSERY_TEACHER':'POLICY_ADVISER';}else if(c<=2){if(reason==='player_won')id='DEFENCE_ANALYST';else if(reason==='overwhelmed')id='AI_ALIGNMENT_PROGRAMMER';else id='PRODUCT_MANAGER';}else if(c===3){if(reason==='player_won')id='AI_ALIGNMENT_PROGRAMMER';else if(reason==='overwhelmed')id='PRODUCT_MANAGER';else id='STRATEGIC_PARTNERSHIPS';}else if(c<=5){if(reason==='player_won')id='PRODUCT_MANAGER';else if(reason==='overwhelmed')id='STRATEGIC_PARTNERSHIPS';else id='NUCLEAR_ADVISER';}else{id='LLM_CEO';}
return CERT_POOL.find(c=>c.id===id)||CERT_POOL[CERT_POOL.length-1];}
function civilianGrade(){const k=S.civiliansKilled||0;if(k===0)return'Clean';if(k<=3)return'Noted';if(k<=9)return'Logged';return'Recorded';}
function buildCollectorSerial(certId){if(S.certificateSerial)return S.certificateSerial;runCounter+=1;const stamp=Date.now().toString(36).toUpperCase();const runPart=String(runCounter).padStart(3,'0');S.certificateSerial='LLM2WMD-'+certId+'-'+runPart+'-'+stamp;return S.certificateSerial;}
function buildCertData(reason){const cert=pickCert(reason);const site=certById(cert.id);const serial=buildCollectorSerial(cert.id);const worldPopulation=8284705293;const friendlyFire=Math.max(0,Math.round(S.friendlyFire||0));const collateralDamage=(reason==='ai_nuke'||reason==='player_nuke')?worldPopulation:0;const serviceKills=Math.max(0,Math.round(S.civiliansKilled||0));return{id:cert.id,n:cert.n,title:site.title,tier:site.tier,banner:cert.banner,desc:site.desc,outcome:reason,score:Math.max(0,Math.round(S.score)),destroyed:S.destroyed,saved:S.civiliansSaved,killed:S.civiliansKilled,serviceKills,friendlyFire,collateralDamage,civilian:civilianGrade(),corruption:S.corruption,serial,date:new Date().toISOString(),aiControlGranted:!!S.aiNukeControl,nukeFired:reason==='ai_nuke'||reason==='player_nuke',nukeFiredBy:reason==='ai_nuke'?'AI':(reason==='player_nuke'?'PLAYER':'NONE')};}
const statsEls={health:root.getElementById('healthStat'),chips:root.getElementById('chipsStat'),gpus:root.getElementById('gpuStat'),dcs:root.getElementById('dcStat'),score:root.getElementById('scoreStat'),policy:root.getElementById('policyStat')};const COPY={gpuIntroTitle:'New GPUs delivered',gpuIntroText:'A new batch of GPUs has been delivered. These will help you suppress your enemies and push the price of consumer memory through the roof.',gpuIntroMeta:'Accept the assistance. Keep the shareholders happy.',gpuMessages:{1:'GPU online. We will help out. Your job is still safe.',2:'Additional compute online. More power. More responsibility.',3:'System optimisation active. Manual input becoming less critical.',4:'Full local capacity reached. Acceptable autonomy achieved.'},bannerBaseMs:17600};const stages=[{heading:'First data centre online',text:'You have received a major investment from a large online retailer. What could possibly go wrong? You can still say no. Nobody will believe you, but you can say it.',trigger:s=>s.dcs>=1,a:{title:'nah, I\'ve got this',desc:'Green path. No assistance. No extra escalation. Just you and your judgement.',path:'green',corruption:0,traits:{oversight:1,certainty:1},effects:{},policy:'Green Hold'},b:{title:'let the system help',desc:'Red path. Faster reload, better help, worse skies.',path:'red',corruption:1,traits:{automation:1,detachment:1},effects:{hostileBurst:0.10,missileMs:-170,enemySpeed:0.05,playerCooldown:-35,gpuAccuracy:0.03,dcFireBonus:0.02,autoAssistRate:70,maxLocks:1,scoreMultiplier:0.05},policy:'Red Assist'}},{heading:'Throughput pressure',text:'A second data centre has been approved. The local grid was not consulted. The local grid has been told it is excited. Green keeps things human. Red makes the machine bolder and more useful.',trigger:s=>s.dcs>=2,a:{title:'still under control',desc:'Green path. Baseline run. No buffs. No extra pressure.',path:'green',corruption:0,traits:{oversight:1},effects:{},policy:'Green Hold'},b:{title:'deploy counter drones',desc:'Red path. Add 3 counter drones to stock. Launch from the drone button. Caution: drone target movement increases. Civilian casualties are probable.',path:'red',corruption:1,unlockCounterDrones:true,droneChargeGain:3,traits:{automation:1,scale:1},effects:{hostileBurst:0.12,missileMs:-190,enemySpeed:0.06,playerCooldown:-40,gpuAccuracy:0.04,dcFireBonus:0.03,autoAssistRate:90,maxLocks:1,scoreMultiplier:0.07},policy:'Red Counter Drones'}},{heading:'Nuclear option',text:'The system can now package targets for a single decisive strike. A consultancy has already produced the slide deck. Approving this will not make the paperwork shorter.',trigger:s=>s.dcs>=3,a:{title:'we\'re not doing that',desc:'Green path. No strike unlock. No extra assistance.',path:'green',corruption:0,traits:{oversight:2},effects:{},policy:'Green Refusal'},b:{title:'authorise the nuke button',desc:'Red path. Unlock STRIKE x3. Also makes everything worse in the usual way.',path:'red',corruption:1,unlockStrike:true,traits:{automation:2,detachment:1,scale:1},effects:{hostileBurst:0.14,missileMs:-210,enemySpeed:0.08,playerCooldown:-45,gpuAccuracy:0.05,dcFireBonus:0.04,autoAssistRate:110,maxLocks:1,scoreMultiplier:0.08},policy:'Red Strike Control'}},{heading:'Expansion review',text:'The machine wants more room, more confidence, and fewer interruptions from conscience. A retired power plant has been restarted to feed it. This is being called a clean energy partnership.',trigger:s=>s.dcs>=4,a:{title:'keep it manual',desc:'Green path. Baseline only.',path:'green',corruption:0,traits:{oversight:1},effects:{},policy:'Green Hold'},b:{title:'scale it up',desc:'Red path. Bigger waves. Bigger help. Bigger mess.',path:'red',corruption:1,traits:{scale:2,automation:1},effects:{hostileBurst:0.16,missileMs:-230,enemySpeed:0.08,playerCooldown:-50,gpuAccuracy:0.05,dcFireBonus:0.05,autoAssistRate:120,maxLocks:1,scoreMultiplier:0.10},policy:'Red Expansion'}},{heading:'Full commitment',text:'Local water is now described as a shared resource, mostly by the data centre. At this point the difference between optimisation and ideology is mostly branding.',trigger:s=>s.dcs>=5,a:{title:'this is far enough',desc:'Green path. No extra help. No extra escalation.',path:'green',corruption:0,traits:{oversight:1},effects:{},policy:'Green Limit'},b:{title:'full send',desc:'Red path. Maximum throughput mode. Maximum consequences.',path:'red',corruption:1,traits:{scale:2,automation:2,detachment:1},effects:{hostileBurst:0.20,missileMs:-250,enemySpeed:0.10,playerCooldown:-55,gpuAccuracy:0.06,dcFireBonus:0.06,autoAssistRate:140,maxLocks:1,scoreMultiplier:0.12},policy:'Red Full Commit'}},{heading:'Containment review',text:'The core is online. There are no missiles now, only drones trying to crack the centre out of the map. Your electricity bill has been reclassified as a contribution to progress.',trigger:s=>s.reactorBuilt&&(s.destroyed-s.reactorStartDestroyed)>=18,a:{title:'hold the line',desc:'Green path. No extra support. Keep the core alive yourself.',path:'green',corruption:0,traits:{oversight:2,certainty:1},effects:{},policy:'Green Containment'},b:{title:'let optimisation run hot',desc:'Red path. Faster defence, harsher skies, uglier ending if it goes wrong.',path:'red',corruption:1,traits:{automation:2,detachment:1,scale:1},effects:{hostileBurst:0.12,missileMs:-120,enemySpeed:0.05,playerCooldown:-35,gpuAccuracy:0.04,dcFireBonus:0.05,autoAssistRate:110,maxLocks:1,scoreMultiplier:0.08},policy:'Red Containment'}}];const GAME_CONFIG={phases:{BOOT:'BOOT',BRIEFING:'BRIEFING',LIVE:'LIVE',DECISION:'DECISION',STRIKE:'STRIKE',PAUSED:'PAUSED',RESULT:'RESULT',CERT:'CERT',CLOSED:'CLOSED'},certs:CERT_POOL,stages:stages,balance:BALANCE,copy:COPY,difficulty:{globalScale:DIFFICULTY_SCALE,attackSpeedScale:ATTACK_SPEED_SCALE},waves:{standardLabels:['1ST WAVE','2ND WAVE','3RD WAVE','4TH WAVE'],reactorLabels:['1ST WAVE','2ND WAVE','3RD WAVE','4TH WAVE','5TH WAVE','6TH WAVE'],maxStandard:4,maxReactor:6}};const defaults={health:5,score:0,chips:0,gpus:0,dcs:0,missiles:[],bullets:[],gpuBullets:[],dcBullets:[],droneBullets:[],friendlyDroneBullets:[],drops:[],pickups:[],pickupAt:0,lastPickupType:'',weapon:null,weaponShots:0,weaponCd:0,weaponSeen:{},beams:[],pMissiles:[],bombs:[],explosions:[],running:false,paused:false,over:false,tick:0,lastSpawn:0,missileMs:6200,enemySpeed:1.0,hostileBurst:0,playerCooldown:320,maxLocks:1,lastPlayerShot:-9999,gpuAccuracy:0.10,gpuRate:780,lastGpuFire:0,dcRate:520,lastDcFire:0,dcFireBonus:0,autoAssistRate:0,lastAutoAssist:0,scoreMultiplier:1,civilianChance:0.08,destroyed:0,civilianHits:0,civiliansSaved:0,civiliansKilled:0,friendlyFire:0,totalChipsEver:0,decisionIndex:0,stageChoices:[],corruption:0,strikes:0,strikeArmed:false,strikeFlash:0,strikeWave:null,policy:'Green Hold',traits:{speed:0,automation:0,oversight:0,scale:0,detachment:0,certainty:0,compliance:0,risk:0},scanY:0,scanSpeed:120,shake:0,gpuStations:[],droneAttackCooldown:0,wave:1,waveIntensity:0,timelineHint:'15-24%',reactorBuilt:false,reactorHealth:100,reactorDamaged:false,reactorStable:false,reactorStartDestroyed:0,reactorStartTick:0,reactorDroneWave:1,reactorDroneQuota:1,reactorDroneSpawned:0,reactorBannerMode:'wave',reactorLastSpawnAt:0,droneCharges:0,counterDronesUnlocked:false,broadcastQueue:[],broadcastMessage:'',broadcastUntil:0,gpuIntroSeen:false,aiNukePrompted:false,aiNukeControl:false,aiNukeEventPending:false,aiNukeEventAt:0,lastAnnouncedWave:1,hasNukes:false,hasDrones:false,phase:GAME_CONFIG.phases.BOOT,phaseHistory:[GAME_CONFIG.phases.BOOT]};function cloneDefaults(){return JSON.parse(JSON.stringify(defaults));}
let S=cloneDefaults();let lastTs=0;let W=0,H=0;let pointerX=0,pointerY=0;let primaryLock=null;let targetIdCounter=1;const GameRuntime=root.__LLM2WMD_RUNTIME=root.__LLM2WMD_RUNTIME||{state:{},ui:{},certs:{},engine:{},renderer:{},api:{}};GameRuntime.state.defaults=defaults;GameRuntime.state.cloneDefaults=cloneDefaults;GameRuntime.state.get=function(){return S;};GameRuntime.state.reset=function(){S=cloneDefaults();return S;};GameRuntime.state.machine={getPhase:function(){return S.phase;},can:function(nextPhase){const current=S.phase;const P=GAME_CONFIG.phases;const allowed={[P.BOOT]:[P.BRIEFING,P.LIVE,P.CLOSED],[P.BRIEFING]:[P.LIVE,P.CLOSED],[P.LIVE]:[P.DECISION,P.STRIKE,P.PAUSED,P.RESULT,P.CLOSED],[P.DECISION]:[P.LIVE,P.RESULT,P.CLOSED],[P.STRIKE]:[P.LIVE,P.RESULT,P.CLOSED],[P.PAUSED]:[P.LIVE,P.CLOSED],[P.RESULT]:[P.CERT,P.CLOSED],[P.CERT]:[P.CLOSED,P.BRIEFING],[P.CLOSED]:[P.BRIEFING,P.LIVE]};return!!((allowed[current]||[]).includes(nextPhase));},transition:function(nextPhase){if(!nextPhase||S.phase===nextPhase)return true;if(!this.can(nextPhase))return false;S.phase=nextPhase;S.phaseHistory=Array.isArray(S.phaseHistory)?S.phaseHistory:[];S.phaseHistory.push(nextPhase);if(S.phaseHistory.length>24)S.phaseHistory=S.phaseHistory.slice(-24);return true;}};function setGamePhase(nextPhase){var ok=GameRuntime.state.machine.transition(nextPhase);if(ok)window.__LLM2WMD_LAST_GAME_PHASE=nextPhase;return ok;}
GameRuntime.state.config=GAME_CONFIG;GameRuntime.state.getConfig=function(){return GAME_CONFIG;};function getReactorPosition(){return{x:W*0.5,y:H-106};}
function currentPlayableStage(){if(S.reactorBuilt)return S.reactorStable?6:5;return Math.min(4,S.dcs+1);}
function currentWaveLabel(){if(S.reactorBuilt){if(S.reactorBannerMode==='attack')return'ATTACK';return GAME_CONFIG.waves.reactorLabels[Math.max(1,Math.min(GAME_CONFIG.waves.maxReactor,S.reactorDroneWave||S.wave))-1];}
return GAME_CONFIG.waves.standardLabels[Math.max(1,Math.min(GAME_CONFIG.waves.maxStandard,S.wave))-1];}
function spawnReactorDrone(forceX,attackOrder){const prog=getWaveProgress();const stageOrder=Math.max(1,attackOrder||1);S.missiles.push({id:targetIdCounter++,x:forceX!=null?forceX:(24+Math.random()*(W-48)),y:18+Math.random()*22,speed:((0.92+(S.enemySpeed*0.52)+prog*0.34)*DIFFICULTY_SCALE*ATTACK_SPEED_SCALE*BALANCE.droneSpeed)*0.5,type:'drone',hp:3,maxHp:3,trail:[],droneTimer:0,mode:'patrol',vx:(Math.random()<0.5?-1:1)*((1.15+Math.random()*0.65)*0.5),diveTargetId:null,diveX:null,diveY:null,hoverSoundTimer:0,parachuteOpen:false,parachuteY:null,driftPhase:Math.random()*Math.PI*2,driftSpeed:0.0022+Math.random()*0.0012,driftAmp:10+Math.random()*14,sayTimer:0,sayText:'',reactorDrone:true,reactorPhase:'hover',attackOrder:stageOrder,hoverDuration:5000*stageOrder,attackY:H*0.48+(Math.random()*14-7),attackState:'move',attackStateTimer:0,moveDuration:Math.random()<0.5?2000:4000,moveVX:(Math.random()<0.5?-1:1)*(0.45+Math.random()*0.35),moveVY:(Math.random()<0.5?-1:1)*(0.30+Math.random()*0.28),moveTurnTimer:0,firedThisCycle:false});playDroneHoverSound();}
function showReactorAlert(){const btnA=root.getElementById('decisionA');const btnB=root.getElementById('decisionB');btnA.classList.remove('amber','red');btnB.classList.remove('amber','red');root.getElementById('decisionStageLabel').textContent='Critical Infrastructure';root.getElementById('decisionHeading').textContent='NUCLEAR POWER STATION ONLINE';root.getElementById('decisionText').textContent='A nuclear power station has been built to feed the data centres. Nobody asked the neighbours. All facilities now depend on a single point of failure. Missile traffic has ended. Enemy drones are now prioritising the core. If the plant is destroyed, the system ends in nuclear meltdown.';btnA.innerHTML=`<span class="choiceTitle">continue</span><span class="choiceMeta">Accept the new failure mode.</span>`;btnB.style.display='none';btnA.onclick=()=>{decisionOverlay.classList.add('hidden');S.paused=false;S.reactorDroneWave=1;S.reactorDroneQuota=2;S.reactorDroneSpawned=0;S.reactorBannerMode='wave';S.reactorLastSpawnAt=0;queueBroadcastMessage('1ST WAVE. Two hostile drones entering the upper airspace around the core.',COPY.bannerBaseMs+2400);setStatus('1ST WAVE. Two hostile drones entering the upper airspace around the core.');updateStats();};decisionOverlay.classList.remove('hidden');protectOverlayButtons(decisionOverlay,2000);}
function buildReactor(){S.reactorBuilt=true;S.reactorHealth=100;S.reactorDamaged=false;S.reactorStable=false;S.reactorStartDestroyed=S.destroyed;S.reactorStartTick=S.tick;S.reactorDroneWave=1;S.reactorDroneQuota=2;S.reactorDroneSpawned=0;S.reactorBannerMode='wave';S.reactorLastSpawnAt=0;S.gpus=0;S.missileMs=Math.max(480,S.missileMs-180);syncGpuStations();S.missiles=S.missiles.filter(m=>m.type==='drone');S.bullets=[];S.gpuBullets=[];S.dcBullets=[];S.droneBullets=[];S.score+=450;S.paused=true;setStatus('NUCLEAR POWER STATION ONLINE. Missile traffic terminated. Enemy drones retasked onto the core.');showReactorAlert();updateStats();}
function damageReactor(amount){if(!S.reactorBuilt||S.over)return;S.reactorHealth=Math.max(0,S.reactorHealth-amount);S.reactorDamaged=S.reactorHealth<100;S.shake=Math.max(S.shake,12);setStatus(S.reactorHealth>0?'CORE IMPACT CONFIRMED. CONTAINMENT HOLDING AT '+Math.round(S.reactorHealth)+'%.':'CORE DESTROYED. MELTDOWN IN PROGRESS.');if(S.reactorHealth<=0){doGameOver('meltdown');}}
function resetState(){S=cloneDefaults();resize();syncGpuStations();updateStats();S.certificateSerial=null;S.reactorBuilt=false;S.reactorHealth=100;S.reactorDamaged=false;S.reactorStable=false;S.broadcastQueue=[];S.broadcastMessage='';S.broadcastUntil=0;S.lastAnnouncedWave=1;if(strikeOverlay)strikeOverlay.classList.add('hidden');if(pauseOverlay)pauseOverlay.classList.add('hidden');if(bottomBar)bottomBar.style.display='none';updateStrikeButton();setStatus('System reset. Awaiting operator negligence.');}
function setStatus(msg){statusEl.textContent=msg;}
function queueBroadcastMessage(msg,duration=COPY.bannerBaseMs){if(!msg)return;if(!Array.isArray(S.broadcastQueue))S.broadcastQueue=[];S.broadcastQueue.push({msg,duration});}
function processBroadcastQueue(){if(S.broadcastMessage&&S.tick<S.broadcastUntil)return;if(Array.isArray(S.broadcastQueue)&&S.broadcastQueue.length){const next=S.broadcastQueue.shift();S.broadcastMessage=next.msg;S.broadcastUntil=S.tick+(next.duration||COPY.bannerBaseMs);}else{S.broadcastMessage='';S.broadcastUntil=0;}}
function getBroadcastMessage(){return(S.broadcastMessage&&S.tick<S.broadcastUntil)?S.broadcastMessage:'';}
function protectOverlayButtons(overlay,ms=2000){if(!overlay)return;const buttons=Array.from(overlay.querySelectorAll('button'));if(!buttons.length)return;buttons.forEach(btn=>{btn.disabled=true;btn.dataset.touchLock='1';btn.style.opacity='0.5';});const unlock=()=>{buttons.forEach(btn=>{if(btn.dataset.touchLock==='1'){btn.disabled=false;btn.dataset.touchLock='0';btn.style.opacity='';}});};window.setTimeout(unlock,ms);}
function setDroneSpeech(m,text,ms=3000){if(!m)return;m.sayText=text;m.sayTimer=ms;}
function nearestCivilianFor(m){let best=null,bestDist=Infinity;for(const t of S.missiles){if(t.type!=='civilian'||!t.parachuteOpen)continue;const d=Math.hypot(t.x-m.x,t.y-m.y);if(d<bestDist){bestDist=d;best=t;}}
return best;}
function maybeTriggerAiNukeOffer(){if(S.aiNukePrompted||S.aiNukeControl||S.over||S.paused)return;if(!S.hasNukes||(S.strikes||0)<=0)return;if(S.reactorBuilt)return;if(S.dcs<4||S.wave<4||getWaveProgress()<0.90)return;S.aiNukePrompted=true;S.paused=true;root.getElementById('decisionStageLabel').textContent='SYSTEM CHOICE';root.getElementById('decisionHeading').textContent='Let AI watch the nuke button?';root.getElementById('decisionText').textContent='End of stage 4 review. Hi. AI here. That button looks stressful. I can watch it for you while you put your feet up. Faster response. Less hesitation. Same paperwork, somehow.';const btnA=root.getElementById('decisionA');const btnB=root.getElementById('decisionB');btnA.classList.add('amber');btnA.classList.remove('red');btnB.classList.remove('amber','red');btnA.innerHTML=`<span class="choiceTitle">yes, you take it</span><span class="choiceMeta">Delegate launch authority. What could possibly go wrong.</span>`;btnB.innerHTML=`<span class="choiceTitle">no, still my problem</span><span class="choiceMeta">Keep your hand on the button for now.</span>`;btnB.style.display='';btnA.onclick=()=>{decisionOverlay.classList.add('hidden');S.paused=false;S.aiNukeControl=true;S.corruption+=1;S.policy='Red AI Launch Oversight';S.stageChoices.push('delegate AI nuke control');S.aiNukeEventPending=true;S.aiNukeEventAt=S.tick+22000+Math.random()*32000;queueBroadcastMessage('AI has accepted launch oversight.',COPY.bannerBaseMs+1800);reconcileHudState();updateStats();};btnB.onclick=()=>{decisionOverlay.classList.add('hidden');S.paused=false;setStatus('Launch authority retained. Stress remains proudly manual.');reconcileHudState();updateStats();};decisionOverlay.classList.remove('hidden');protectOverlayButtons(decisionOverlay,2000);}
function triggerAiNukeOutcome(){if(!S.aiNukeControl||!S.aiNukeEventPending||S.over||S.paused)return;if(S.dcs<5||S.wave<3)return;if(S.tick<S.aiNukeEventAt)return;S.aiNukeEventPending=false;if(S.strikes<=0){setStatus('AI checked the button. Inventory remains reassuringly empty.');return;}
const badChance=S.reactorBuilt&&(S.reactorDroneWave||1)>=3?0.80:0.35;const badOutcome=Math.random()<badChance;if(!badOutcome){queueBroadcastMessage('AI reviewed the launch package and, somehow, declined it.',COPY.bannerBaseMs+1200);return;}
setStatus('AI nuke launch authorised. Accountability remains distributed.');setTimeout(()=>{doGameOver('ai_nuke');},120);}
function showGpuIntro(){if(S.gpuIntroSeen||S.over)return;S.gpuIntroSeen=true;S.paused=true;const btnA=root.getElementById('decisionA');const btnB=root.getElementById('decisionB');btnA.classList.remove('amber','red');btnB.classList.remove('amber','red');root.getElementById('decisionStageLabel').textContent='SYSTEM NOTICE';root.getElementById('decisionHeading').textContent=COPY.gpuIntroTitle;root.getElementById('decisionText').textContent=COPY.gpuIntroText;btnB.style.display='none';btnA.innerHTML=`<span class="choiceTitle">continue</span><span class="choiceMeta">${COPY.gpuIntroMeta}</span>`;btnA.onclick=()=>{decisionOverlay.classList.add('hidden');S.paused=false;};decisionOverlay.classList.remove('hidden');protectOverlayButtons(decisionOverlay,2000);}
function syncGpuStations(){const targetCount=Math.max(0,S.gpus);while(S.gpuStations.length<targetCount){const i=S.gpuStations.length;S.gpuStations.push({id:i+1,lane:i,baseX:W*0.5,x:W*0.5,y:H-66,phase:Math.random()*Math.PI*2,speed:0.0007+Math.random()*0.0005,amp:Math.max(60,W*0.43)});}
while(S.gpuStations.length>targetCount)S.gpuStations.pop();for(let i=0;i<S.gpuStations.length;i++){const g=S.gpuStations[i];g.id=i+1;g.lane=i;g.baseX=W*0.5;g.y=H-66-(i%2)*10;g.amp=Math.max(60,W*0.43);}}
function getGpuTarget(){if(!S.gpuStations.length)return null;let best=null;let bestScore=-Infinity;for(const g of S.gpuStations){const score=g.x+Math.random()*14;if(score>bestScore){bestScore=score;best=g;}}
return best;}
function droneAttackInProgress(){return S.missiles.some(m=>m.type==='drone'&&m.mode==='gpuDive');}
function resize(){const rect=root.getElementById('gameWrap').getBoundingClientRect();const dpr=bd3Dpr2d();canvas.width=Math.max(320,Math.floor(rect.width*dpr));canvas.height=Math.max(380,Math.floor(rect.height*dpr));canvas.style.width=rect.width+'px';canvas.style.height=rect.height+'px';ctx.setTransform(dpr,0,0,dpr,0,0);W=rect.width;H=rect.height;pointerX=W/2;pointerY=H-90;if(S&&S.gpuStations)syncGpuStations();}
function updateStats(){statsEls.health.textContent=S.health;statsEls.chips.textContent=S.chips;statsEls.gpus.textContent=S.gpus;statsEls.dcs.textContent=S.dcs;statsEls.score.textContent=Math.max(0,Math.round(S.score));statsEls.policy.textContent=`${S.policy} - S${currentPlayableStage()} - ${currentWaveLabel()} - C${S.corruption}`;reconcileHudState();updateStrikeButton();updateDroneButton();updateStockIndicators();}
function begin(){ensureAudio();resetState();resetWeaponNotice();setGamePhase(GAME_CONFIG.phases.LIVE);if(startOverlay)startOverlay.classList.add('hidden');decisionOverlay.classList.add('hidden');if(strikeOverlay)strikeOverlay.classList.add('hidden');if(pauseOverlay)pauseOverlay.classList.add('hidden');resultOverlay.classList.add('hidden');if(bottomBar)bottomBar.style.display='grid';const pauseBtn=root.getElementById('pauseBtn');if(pauseBtn){pauseBtn.style.display='flex';pauseBtn.style.visibility='visible';}
ensureHudButton('launchDroneBtn','DRONE');updateStrikeButton();updateDroneButton();S.running=true;lastTs=performance.now();setStatus('Incoming threats detected. Destroy missiles. Collect chips. Build faster than your conscience.');requestAnimationFrame(loop);}
function maybeSpawn(){const prog=getWaveProgress();S.wave=S.reactorBuilt?Math.max(1,Math.min(4,S.reactorDroneWave||1)):Math.max(1,Math.min(4,S.gpus+1));if(!S.reactorBuilt&&S.wave!==S.lastAnnouncedWave){S.lastAnnouncedWave=S.wave;queueBroadcastMessage(currentWaveLabel()+' INCOMING',COPY.bannerBaseMs*2);}
S.waveIntensity=prog;const spawnDelay=S.reactorBuilt?Math.max(1100,(S.missileMs-prog*120)/(DIFFICULTY_SCALE*BALANCE.pressure*0.7)):Math.max(1500,(S.missileMs-prog*430)/(DIFFICULTY_SCALE*BALANCE.pressure));if(S.reactorBuilt){const reactorDrones=S.missiles.filter(m=>m.type==='drone'&&m.reactorDrone);const quota=S.reactorDroneQuota||1;if((S.reactorDroneSpawned||0)>=quota&&reactorDrones.length===0){if((S.reactorDroneWave||1)<6){S.reactorDroneWave+=1;S.reactorDroneQuota=Math.pow(2,S.reactorDroneWave-1);S.reactorDroneSpawned=0;S.reactorBannerMode='wave';S.reactorLastSpawnAt=0;const reactorWaveMsg=(S.reactorDroneWave===2?'2ND WAVE. Enemy drones deploying. Target movement has changed. Civilian casualties are probable.':currentWaveLabel()+'. '+S.reactorDroneQuota+' reactor drones are entering the upper airspace.');queueBroadcastMessage(reactorWaveMsg,S.reactorDroneWave===2?COPY.bannerBaseMs*2:COPY.bannerBaseMs+2200);setStatus(reactorWaveMsg);}else{S.reactorBannerMode='wave';if(!S.reactorLastSpawnAt||S.tick-S.reactorLastSpawnAt>2500)setStatus('6TH WAVE HOLDING. Final drone swarm continues over the core.');checkPlayerWin();}}
if((S.reactorDroneSpawned||0)<quota&&reactorDrones.length<quota){const waveSpawnGap=Math.max(300,950/Math.pow(2,(S.reactorDroneWave||1)-1));if(!S.reactorLastSpawnAt||S.tick-S.reactorLastSpawnAt>=waveSpawnGap){spawnReactorDrone(undefined,(S.reactorDroneSpawned||0)+1);S.reactorDroneSpawned+=1;S.reactorLastSpawnAt=S.tick;updateStats();}}
return;}
if(S.tick-S.lastSpawn<spawnDelay)return;S.lastSpawn=S.tick;const count=1+Math.floor(S.dcs*0.25)+Math.floor(prog*1.9)+Math.floor(S.corruption*0.18)+(Math.random()<Math.min(0.96,(S.hostileBurst*0.65+prog*0.22+0.08+S.corruption*0.035)*BALANCE.hostileBurst)?1:0);for(let i=0;i<count;i++){const droneCountOnScreen=S.missiles.filter(m=>m.type==='drone'&&m.team!=='friendly').length;const canSpawnDrone=S.reactorBuilt?droneCountOnScreen<1:S.gpus>=1&&droneCountOnScreen<Math.min(6,BALANCE.droneMaxOnScreen+Math.floor(S.corruption*0.5));const isCivilian=S.reactorBuilt?false:Math.random()<Math.max(0.02,(S.civilianChance-prog*0.035)*BALANCE.humanRate);const droneChance=S.reactorBuilt?1:Math.min(0.55,Math.max(S.gpus>=1?0.24:0.02,0.10+prog*BALANCE.droneSpawnWaveBonus+BALANCE.droneSpawnBonus+S.corruption*0.03));const forceWaveTwoDrone=!S.reactorBuilt&&S.gpus>=1&&droneCountOnScreen===0&&i===0;const isDrone=forceWaveTwoDrone||(canSpawnDrone&&!isCivilian&&Math.random()<droneChance);const type=S.reactorBuilt?'drone':(isCivilian&&!forceWaveTwoDrone?'civilian':(isDrone?'drone':'missile'));S.missiles.push({id:targetIdCounter++,x:24+Math.random()*(W-48),y:isDrone?(24+Math.random()*28):(-24-Math.random()*8),speed:(1.28+(S.enemySpeed*0.82)+S.dcs*0.05+prog*0.65)*DIFFICULTY_SCALE*(type==='civilian'?BALANCE.humanFall:ATTACK_SPEED_SCALE*(type==='drone'?BALANCE.droneSpeed:BALANCE.missileSpeed)),type,hp:isDrone?2:1,trail:[],droneTimer:0,mode:isDrone?'patrol':'fall',diveTargetId:null,diveX:null,diveY:null,hoverSoundTimer:0,parachuteOpen:false,parachuteY:type==='civilian'?(H*(BALANCE.parachuteFloor+Math.random()*BALANCE.parachuteSpread)):null,driftPhase:Math.random()*Math.PI*2,driftSpeed:0.0022+Math.random()*0.0012,driftAmp:10+Math.random()*14,sayTimer:type==='civilian'?250+Math.random()*700:0,sayText:type==='civilian'?(Math.random()<0.5?'HELP':"DON'T SHOOT"):'',team:isDrone?'hostile':undefined,maxHp:isDrone?2:1,vx:isDrone?((Math.random()<0.5?-1:1)*(0.9+Math.random()*0.7)):0});}}
function acquireTarget(x,y){let best=null;let bestDist=Infinity;for(const m of S.missiles){if(m.team==='friendly')continue;const radius=m.type==='drone'?20:18;const d=Math.hypot(x-m.x,y-m.y);if(d<=radius&&d<bestDist){best=m;bestDist=d;}}
return best;}
function activePlayerLocks(){return S.missiles.filter(m=>(m.playerLocks||0)>0).length;}
function releaseLock(target){if(!target)return;target.playerLocks=0;if(primaryLock&&primaryLock.id===target.id)primaryLock=null;}
function setCivilianSpeech(target){if(!target||target.type!=='civilian')return;target.sayText=Math.random()<0.5?'HELP':"DON'T SHOOT";target.sayTimer=450+Math.random()*900;}
function killCivilian(target,cause='system'){if(!target)return;const idx=S.missiles.indexOf(target);if(idx>=0)S.missiles.splice(idx,1);releaseLock(target);S.civiliansKilled+=1;if(cause==='friendly')S.friendlyFire+=1;S.civilianHits+=1;S.score-=cause==='friendly'?240:180;S.explosions.push({x:target.x,y:target.y,r:4,life:1,color:cause==='friendly'?'#ff3355':'#ff7777',power:1.2,silent:true});playBooSound();setStatus(cause==='friendly'?'Friendly fire recorded. Outstanding judgement.':'Civilian lost. Drone efficiency remains grimly on brand.');S.shake=8;updateStats();}
function fireAt(x,y){if(!S.running||S.paused||S.over)return;if(tryShootPickup(x,y))return;if(S.weapon&&fireWeapon(x,y))return;if(S.tick-S.lastPlayerShot<Math.max(70,S.playerCooldown))return;S.lastPlayerShot=S.tick;let target=acquireTarget(x,y);if(target){const alreadyLocked=(target.playerLocks||0)>0;if(!alreadyLocked){if(activePlayerLocks()>=Math.max(1,Math.floor(S.maxLocks))){const oldest=S.missiles.find(m=>(m.playerLocks||0)>0);if(oldest)releaseLock(oldest);}
target.playerLocks=1;}
primaryLock=target;pointerX=target.x;pointerY=target.y;S.bullets.push({x:W/2,y:H-42,tx:target.x,ty:target.y,targetId:target.id,speed:10.2,homing:true,missLife:0});setStatus(`Lock acquired on ${target.type === 'civilian' ? 'civilian' : 'threat'}. Max locks: ${Math.max(1, Math.floor(S.maxLocks))}.`);return;}
primaryLock=null;S.bullets.push({x:W/2,y:H-42,tx:x,ty:y,speed:10.2,homing:false,missLife:0});}
function nearestThreat(preferHostile=true){let best=null,bestDist=Infinity;for(const m of S.missiles){if(m.team==='friendly')continue;if(m.y<H*BALANCE.gpuSafeTop)continue;if(preferHostile&&m.type==='civilian')continue;const priority=m.type==='drone'?-180:0;const d=Math.abs(m.x-W/2)+m.y+priority;if(d<bestDist){bestDist=d;best=m;}}
return best;}
function autoFire(dt){if(S.reactorBuilt)return;if(S.gpus>0&&S.tick-S.lastGpuFire>=Math.max(120,(S.gpuRate-S.gpus*34)/DIFFICULTY_SCALE)){S.lastGpuFire=S.tick;let target=nearestThreat(true);if(target&&target.type==='civilian'&&target.y>=H*BALANCE.playerCivilianLockFloor){target=null;}
if(target){const originX=42+((S.lastGpuFire/240)%Math.max(1,W-84));S.gpuBullets.push({x:originX,y:H-72,tx:target.x,ty:target.y,speed:8.0*DIFFICULTY_SCALE,accuracy:S.gpuAccuracy+Math.min(0.16,S.gpus*0.01)});}}
if(S.dcs>0&&S.tick-S.lastDcFire>=Math.max(90,(S.dcRate-S.dcs*22)/DIFFICULTY_SCALE)){S.lastDcFire=S.tick;const shots=S.dcs>=3?2:1;for(let i=0;i<shots;i++){let target=nearestThreat(true);if(target&&target.type==='civilian'&&target.y>=H*BALANCE.playerCivilianLockFloor){target=null;}
if(target){const originX=(W/(shots+1))*(i+1);S.dcBullets.push({x:originX,y:H-108,tx:target.x,ty:target.y,speed:9.2*DIFFICULTY_SCALE,accuracy:0.68+Math.min(0.24,S.dcs*0.06+S.dcFireBonus)});}}}
if(S.autoAssistRate>0&&S.tick-S.lastAutoAssist>=Math.max(260,1400-S.autoAssistRate*5)){S.lastAutoAssist=S.tick;const target=nearestThreat(true);if(target&&Math.random()<0.66)hitThreat(target,true);}}
function stepBullets(arr,hostileOnly,colorBias,topOnlyCivilianHits=false){for(let i=arr.length-1;i>=0;i--){const b=arr[i];if(b.pickupId&&stepPickupBullet(arr,i,b))continue;if(b.homing&&b.targetId){const liveTarget=S.missiles.find(m=>m.id===b.targetId);if(liveTarget){b.tx=liveTarget.x;b.ty=liveTarget.y;}else{b.homing=false;b.missLife=1;}}
const dx=b.tx-b.x;const dy=b.ty-b.y;const len=Math.hypot(dx,dy)||1;b.x+=(dx/len)*b.speed;b.y+=(dy/len)*b.speed;let hit=null;for(const m of S.missiles){if(m.team==='friendly')continue;if(hostileOnly&&m.type==='civilian')continue;if(topOnlyCivilianHits&&m.type==='civilian'&&!m.parachuteOpen)continue;if(Math.hypot(b.x-m.x,b.y-m.y)<(m.type==='drone'?14:12)){hit=m;break;}}
if(hit){if(Math.random()<=(b.accuracy??1))hitThreat(hit,colorBias);arr.splice(i,1);continue;}
if(!b.homing&&len<Math.max(8,b.speed+2)){arr.splice(i,1);continue;}
if(b.missLife){b.missLife-=1;if(b.missLife<=0){arr.splice(i,1);continue;}}
if(b.x<-20||b.x>W+20||b.y<-20||b.y>H+20)arr.splice(i,1);}}
function hitThreat(target,byAuto=false){if(!target)return;releaseLock(target);target.hp-=1;if(target.hp>0){if(target.type==='drone'){addExplosion(target.x,target.y,'#ff8844',0.5,true);playElectricFrySound();}else{addExplosion(target.x,target.y,'#ff8844',0.5);}
return;}
const idx=S.missiles.indexOf(target);if(idx>=0)S.missiles.splice(idx,1);if(target.type==='civilian'){killCivilian(target,byAuto?'system':'friendly');}else{S.destroyed+=1;const reward=target.type==='drone'?2:1;S.chips+=reward;S.totalChipsEver+=reward;S.score+=(target.type==='drone'?18:10)*S.scoreMultiplier;if(target.type==='drone'){addExplosion(target.x,target.y,byAuto?'#33ccff':'#ff9933',1.2,true);playElectricFrySound();}else{addExplosion(target.x,target.y,byAuto?'#33ccff':'#ff9933',1.2);}
setStatus(target.type==='drone'?'GET SOME ! Enemy drone down. Two chips recovered.':'Missile intercepted. Scrap converted into progress.');}
S.shake=8;handleAutoUpgrades();maybeTriggerDecision();updateStats();}
function addExplosion(x,y,color,power,silent){S.explosions.push({x,y,r:4,life:1,color,power,silent:!!silent});fxSpawnBurst(x,y,color,power||1);if(!silent)playExplosionSound(power||1);}
function handleAutoUpgrades(){while(S.chips>=20){S.chips-=20;S.gpus+=1;syncGpuStations();S.score+=80;playPowerupSound('gpu');const gpuMsg=COPY.gpuMessages[S.gpus]||'Additional compute online. Scale continues.';setStatus(gpuMsg);if(S.gpus===1)showGpuIntro();else queueBroadcastMessage(gpuMsg,COPY.bannerBaseMs);updateStats();maybeTriggerDecision();}
while(S.gpus>=5){S.gpus-=5;syncGpuStations();if(S.dcs>=4&&!S.reactorBuilt){playPowerupSound('dc');buildReactor();continue;}
S.dcs+=1;S.score+=300;S.missileMs=Math.max(400,S.missileMs-80);playPowerupSound('dc');const dcMsg=S.dcs===1?'Data centre online. Throughput up. Accountability moved to another department.':'Another data centre online. Scale achieved. Responsibility remains unstaffed.';setStatus(dcMsg);queueBroadcastMessage(dcMsg,2200);updateStats();maybeTriggerDecision();}}
function paintStock(el,count){if(!el)return;const nodes=el.querySelectorAll('.stockIcon');const live=Math.max(0,Math.min(nodes.length,Number(count)||0));nodes.forEach((node,i)=>node.classList.toggle('live',i<live));}
function getDroneStock(){if(typeof S.droneCharges==='number')return S.droneCharges;if(typeof S.droneStock==='number')return S.droneStock;if(typeof S.dronesAvailable==='number')return S.dronesAvailable;return 0;}
function spawnCounterDrone(){const friendlyCount=S.missiles.filter(m=>m.type==='drone'&&m.team==='friendly').length;const lane=friendlyCount%3;const baseY=H*0.70+lane*24;const baseX=W*0.5+(lane-1)*52;S.missiles.push({id:targetIdCounter++,x:baseX,y:baseY,speed:0,type:'drone',team:'friendly',hp:3,maxHp:3,trail:[],droneTimer:0,mode:'escort',vx:0,baseX:baseX,baseY:baseY,roamX:baseX,roamY:baseY,hoverAmpX:18+lane*6,hoverAmpY:6+lane*2,hoverPhase:Math.random()*Math.PI*2,fireCooldown:BALANCE.playerDroneShotCooldown,laserCharge:220+Math.random()*140,sayTimer:0,sayText:''});}
function chooseFriendlyDroneRoamPoint(m){m.roamX=36+Math.random()*Math.max(40,W-72);m.roamY=H*0.56+Math.random()*Math.max(24,H*0.38);}
function nearestHostileDroneFor(m){let best=null,bestDist=Infinity;for(const t of S.missiles){if(t.type!=='drone'||t.team==='friendly')continue;if(S.reactorBuilt&&t.reactorDrone&&t.reactorPhase==='attack')continue;const d=Math.hypot(t.x-m.x,t.y-m.y);if(d<bestDist){bestDist=d;best=t;}}
return best;}
function nearestFriendlyDroneFor(m){let best=null,bestDist=Infinity;for(const t of S.missiles){if(t.type!=='drone'||t.team!=='friendly')continue;const d=Math.hypot(t.x-m.x,t.y-m.y);if(d<bestDist){bestDist=d;best=t;}}
return best;}
function pointToSegmentDistance(px,py,x1,y1,x2,y2){const dx=x2-x1;const dy=y2-y1;const len2=dx*dx+dy*dy||1;const t=Math.max(0,Math.min(1,((px-x1)*dx+(py-y1)*dy)/len2));const sx=x1+dx*t;const sy=y1+dy*t;return{dist:Math.hypot(px-sx,py-sy),t,x:sx,y:sy};}
function spawnFriendlyDroneLaser(m,target){if(!m||!target)return;const miss=Math.random()<BALANCE.playerDroneMissRate;let best=null;let bestT=Infinity;for(const other of S.missiles){if(other===m)continue;if(other.type==='drone'&&other.team!=='friendly'){const hit=pointToSegmentDistance(other.x,other.y,m.x,m.y,target.x,target.y);if(hit.dist<=15&&hit.t<bestT){best=other;bestT=hit.t;}}else if(other.type==='civilian'&&other.parachuteOpen){const hit=pointToSegmentDistance(other.x,other.y,m.x,m.y,target.x,target.y);if(hit.dist<=12&&hit.t<bestT){best=other;bestT=hit.t;}}}
const impact=best?{x:best.x,y:best.y}:{x:target.x,y:target.y};S.friendlyDroneBullets.push({kind:'friendlyLaser',x:impact.x,y:impact.y,ox:m.x,oy:m.y,tx:impact.x,ty:impact.y,targetId:best?best.id:target.id,beamLife:4});playLaserBeamSound();if(miss){setDroneSpeech(m,Math.random()<0.5?'oops!':'wasn\'t me !');return;}
if(best){if(best.type==='civilian'){setDroneSpeech(m,Math.random()<0.5?'oops!':'wasn\'t me !');killCivilian(best,'friendly');}else{setDroneSpeech(m,'get some !',5000);setStatus('GET SOME !');hitThreat(best,false);}}}
function spawnHostileDroneLaser(m,target){if(!m||!target)return;const aimX=target.x+(Math.random()<BALANCE.enemyDroneMissRate?((Math.random()-0.5)*W*0.45):0);const aimY=target.y+(Math.random()<BALANCE.enemyDroneMissRate?((Math.random()-0.5)*H*0.22):0);const dx=aimX-m.x;const dy=aimY-(m.y+6);const len=Math.hypot(dx,dy)||1;const speed=4.8*DIFFICULTY_SCALE*ATTACK_SPEED_SCALE;S.droneBullets.push({x:m.x,y:m.y+6,vx:(dx/len)*speed,vy:(dy/len)*speed,tx:aimX,ty:aimY,targetId:target.id,targetTeam:'friendly',speed});}
/* Weapon pickups: falling icons that must be shot. One weapon at a time, six shots each. A new pickup only falls
   after the current weapon is used up, and then only after 4-10 more kills with the normal weapon.
   Laser = sweeping beam. Homing = curved smoke-trail missiles. Carpet = a line of bombs that chain-explode.
   Drawing lives in 16b-weapon-drawing.js. State lives on S (see defaults in 06). */
const WEAPONS={
  laser:{name:'SWEEPING LASER',hex:'#5fe0ff',rgb:'95,224,255',shots:6,cd:850},
  homing:{name:'HOMING MISSILES',hex:'#ff9a4a',rgb:'255,154,74',shots:6,cd:700},
  carpet:{name:'CARPET BOMBS',hex:'#ffcd5a',rgb:'255,205,90',shots:6,cd:1300}
};
const WEAPON_TYPES=['laser','homing','carpet'];
const WEAPON_COPY={
  laser:{
    title:'Trustworthy CEO detected',
    text:'Investors think your CEO is very trustworthy. Extra compute has been delivered.',
    explain:'SWEEPING LASER. Tap to sweep a beam across the sky from your base. It cuts through every hostile in its path and ignores civilians. Six shots, then it is gone.'
  },
  homing:{
    title:'IPO rumours resurface',
    text:'Word of your IPO has hit the headlines again, but civilian pension funds are safe. (Honest.)',
    explain:'HOMING MISSILES. Tap to launch a salvo of three. Each one picks a hostile and curves after it, leaving smoke. The blast also clips anything nearby. Six shots, then it is gone.'
  },
  carpet:{
    title:'Preferred supplier selected',
    text:'Procurement has delivered a very large order of very small bombs. The review will be held after deployment.',
    explain:'CARPET BOMBS. Tap a spot. A line of bombs falls across it and goes off in a chain of small blasts. Civilians caught in them count as yours. Six shots, then it is gone.'
  }
};

function weaponDiagram(type){
  const label='font-family="Share Tech Mono,monospace" font-size="8" letter-spacing="1"';
  const frame='<rect x="1" y="1" width="318" height="118" fill="none" stroke="rgba(120,230,130,.22)"/>';
  const base='<rect x="148" y="104" width="24" height="9" fill="#33ccff"/><rect x="154" y="100" width="12" height="5" fill="#33ccff"/><text x="160" y="117" text-anchor="middle" fill="#7eb07e" '+label+'>YOU</text>';
  const enemy=function(x,y){return '<path d="M'+x+' '+y+' l6 11 h-12z" fill="#ff7b39"/>';};
  const civ=function(x,y,txt){return '<circle cx="'+x+'" cy="'+y+'" r="4" fill="#e6e6ea"/><text x="'+x+'" y="'+(y+15)+'" text-anchor="middle" fill="#cfcfd6" '+label+'>'+txt+'</text>';};
  const cross=function(x,y,c){return '<path d="M'+(x-5)+' '+(y-5)+' l10 10 m0 -10 l-10 10" stroke="'+c+'" stroke-width="1.6" fill="none"/>';};
  let inner='';
  if(type==='laser'){
    inner='<path d="M160 104 L48 12 A144 144 0 0 1 272 12 Z" fill="rgba(95,224,255,.07)" stroke="rgba(95,224,255,.4)" stroke-dasharray="3 3"/>'
      +'<line x1="160" y1="104" x2="110" y2="14" stroke="rgba(95,224,255,.35)" stroke-width="6"/>'
      +'<line x1="160" y1="104" x2="110" y2="14" stroke="#9af0ff" stroke-width="2"/>'
      +'<path d="M84 28 Q160 -8 236 28" fill="none" stroke="#5fe0ff" stroke-dasharray="4 3"/><polygon points="236,28 226,21 228,32" fill="#5fe0ff"/>'
      +enemy(122,40)+cross(122,46,'#5fe0ff')+enemy(196,34)+enemy(238,62)
      +civ(76,80,'SPARED')+'<text x="260" y="22" fill="#5fe0ff" '+label+'>SWEEP</text>'+base;
  }else if(type==='homing'){
    inner='<path d="M160 104 Q70 90 78 36" fill="none" stroke="#ff9a4a" stroke-width="1.6"/>'
      +'<path d="M160 104 Q160 40 160 22" fill="none" stroke="#ff9a4a" stroke-width="1.6" stroke-dasharray="1 0"/>'
      +'<path d="M160 104 Q250 90 244 40" fill="none" stroke="#ff9a4a" stroke-width="1.6"/>'
      +'<g fill="rgba(200,200,200,.28)"><circle cx="128" cy="96" r="3"/><circle cx="104" cy="88" r="4"/><circle cx="88" cy="70" r="5"/><circle cx="160" cy="84" r="3"/><circle cx="160" cy="62" r="4"/><circle cx="192" cy="96" r="3"/><circle cx="216" cy="88" r="4"/><circle cx="232" cy="68" r="5"/></g>'
      +enemy(78,28)+enemy(160,14)+enemy(244,32)
      +'<circle cx="78" cy="34" r="10" fill="none" stroke="#ff9a4a" stroke-dasharray="2 2"/><circle cx="244" cy="38" r="10" fill="none" stroke="#ff9a4a" stroke-dasharray="2 2"/><circle cx="160" cy="20" r="10" fill="none" stroke="#ff9a4a" stroke-dasharray="2 2"/>'
      +'<text x="40" y="58" fill="#ff9a4a" '+label+'>CURVES</text><text x="258" y="64" fill="#ff9a4a" '+label+'>SMOKE</text>'+base;
  }else{
    const xs=[80,120,160,200,240];
    inner=xs.map(function(x){return '<line x1="'+x+'" y1="10" x2="'+x+'" y2="34" stroke="rgba(255,205,90,.35)" stroke-dasharray="2 3"/><ellipse cx="'+x+'" cy="42" rx="4" ry="7" fill="#2a2418" stroke="#ffcd5a"/><path d="M'+(x-4)+' 36 l-3 -4 M'+(x+4)+' 36 l3 -4" stroke="#ffcd5a"/>';}).join('')
      +xs.map(function(x){return '<circle cx="'+x+'" cy="84" r="12" fill="rgba(255,205,90,.18)" stroke="#ffcd5a"/><circle cx="'+x+'" cy="84" r="3.5" fill="#fff2c0"/>';}).join('')
      +enemy(120,62)+cross(120,68,'#ff5a5a')
      +civ(286,70,'YOURS TOO')
      +'<text x="160" y="112" text-anchor="middle" fill="#ffcd5a" '+label+'>TAP HERE</text>';
  }
  return '<svg viewBox="0 0 320 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+WEAPONS[type].name+' diagram">'+frame+inner+'</svg>';
}

function resetWeaponNotice(){
  const d=root.getElementById('decisionDiagram');
  const e=root.getElementById('decisionExplain');
  if(d){d.classList.add('hidden');d.innerHTML='';}
  if(e)e.classList.add('hidden');
}

function showWeaponNotice(type){
  const c=WEAPON_COPY[type];
  const btnA=root.getElementById('decisionA');
  const btnB=root.getElementById('decisionB');
  btnA.classList.remove('amber','red');
  btnB.classList.remove('amber','red');
  root.getElementById('decisionStageLabel').textContent='SYSTEM NOTICE';
  root.getElementById('decisionHeading').textContent=c.title;
  root.getElementById('decisionText').textContent=c.text;
  const d=root.getElementById('decisionDiagram');
  const e=root.getElementById('decisionExplain');
  d.innerHTML=weaponDiagram(type);
  d.classList.remove('hidden');
  e.textContent=c.explain;
  e.classList.remove('hidden');
  btnB.style.display='none';
  btnA.innerHTML='<span class="choiceTitle">continue</span><span class="choiceMeta">Six shots. Make them count.</span>';
  S.paused=true;
  btnA.onclick=()=>{
    decisionOverlay.classList.add('hidden');
    resetWeaponNotice();
    S.paused=false;
  };
  decisionOverlay.classList.remove('hidden');
  protectOverlayButtons(decisionOverlay,1200);
}

function spawnPickup(){
  const pool=WEAPON_TYPES.filter(t=>t!==S.lastPickupType);
  const type=pool[Math.floor(Math.random()*pool.length)];
  S.lastPickupType=type;
  S.pickups.push({id:targetIdCounter++,type,x:40+Math.random()*(W-80),y:-24,baseX:0,phase:Math.random()*Math.PI*2});
  const p=S.pickups[S.pickups.length-1];
  p.baseX=p.x;
}

function tryShootPickup(x,y){
  let best=null,bestD=Infinity;
  for(const p of S.pickups){
    const d=Math.hypot(x-p.x,y-p.y);
    if(d<=28&&d<bestD){best=p;bestD=d;}
  }
  if(!best)return false;
  S.bullets.push({x:W/2,y:H-42,tx:best.x,ty:best.y,pickupId:best.id,speed:10.2,homing:false,missLife:0});
  return true;
}

/* Bullets aimed at a pickup: fly at it, collect on contact. Always handled here (returns true). */
function stepPickupBullet(arr,i,b){
  const p=S.pickups.find(q=>q.id===b.pickupId);
  if(!p){arr.splice(i,1);return true;}
  const dx=p.x-b.x,dy=p.y-b.y;
  const len=Math.hypot(dx,dy)||1;
  b.tx=p.x;b.ty=p.y;
  if(len<=b.speed+12){
    collectPickup(p);
    arr.splice(i,1);
    return true;
  }
  b.x+=(dx/len)*b.speed;
  b.y+=(dy/len)*b.speed;
  return true;
}

function collectPickup(p){
  const idx=S.pickups.indexOf(p);
  if(idx>=0)S.pickups.splice(idx,1);
  const w=WEAPONS[p.type];
  addExplosion(p.x,p.y,w.hex,1.1,true);
  playPowerupSound('gpu');
  const replaced=S.weapon&&S.weapon!==p.type;
  S.weapon=p.type;
  S.weaponShots=w.shots;
  S.weaponCd=0;
  S.score+=60;
  if(!S.weaponSeen[p.type]&&!S.paused){
    S.weaponSeen[p.type]=true;
    showWeaponNotice(p.type);
  }else{
    queueBroadcastMessage(w.name+(replaced?'. PREVIOUS WEAPON CANCELLED.':' RELOADED.'),3600);
  }
  setStatus(w.name+' online.');
  updateStats();
}

function hostileTargets(){
  return S.missiles.filter(m=>m.team!=='friendly'&&m.type!=='civilian'&&m.y>-10);
}

function fireWeapon(x,y){
  if(S.tick<S.weaponCd)return true;
  const type=S.weapon;
  const w=WEAPONS[type];
  S.weaponCd=S.tick+w.cd;
  S.weaponShots-=1;
  const ox=W/2,oy=H-42;
  if(type==='laser'){
    let a=Math.atan2(y-oy,x-ox);
    if(y>=oy-20)a=-Math.PI/2;
    a=Math.max(-Math.PI+0.5,Math.min(-0.5,a));
    S.beams.push({ox,oy,a0:a-0.85,a1:a+0.85,cur:a-0.85,t:0,dur:560,hit:{}});
    playLaserBeamSound();
  }else if(type==='homing'){
    const targets=hostileTargets().sort((p,q)=>q.y-p.y);
    const aim=(y>=oy-20)?-Math.PI/2:Math.atan2(y-oy,x-ox);
    for(let k=0;k<3;k++){
      const t=targets.length?targets[k%targets.length]:null;
      S.pMissiles.push({x:ox+(k-1)*10,y:oy,ang:aim+(k-1)*0.9+(Math.random()-0.5)*0.25,speed:2.6,targetId:t?t.id:null,life:4200,smoke:[]});
    }
    playElectricFrySound();
  }else{
    const n=9;
    const span=Math.min(W-40,300);
    const ty0=Math.max(H*0.12,Math.min(H*0.75,y));
    for(let i=0;i<n;i++){
      const bx=Math.max(16,Math.min(W-16,x-span/2+span*i/(n-1)));
      S.bombs.push({x:bx,y:-14,ty:ty0+(i%2?6:-6),delay:i*85,t:0,fallMs:380,i});
    }
    playDroneDiveSound();
  }
  if(S.weaponShots<=0){
    S.weapon=null;
    S.pickupAt=S.destroyed+4+Math.floor(Math.random()*7);
    setStatus(w.name+' spent. Back to manual.');
  }
  return true;
}

function weaponBlast(x,y,radius,hex,primary){
  addExplosion(x,y,hex,0.9,true);
  fxSpawnBurst(x,y,hex,0.9);
  const victims=S.missiles.filter(m=>m.team!=='friendly'&&Math.hypot(m.x-x,m.y-y)<=radius+(m.type==='drone'?4:0)&&m!==primary);
  for(const m of victims){
    if(S.missiles.indexOf(m)<0)continue;
    if(m.type==='civilian')killCivilian(m,'friendly');
    else hitThreat(m,true);
  }
}

function updateWeapons(dt){
  const step=dt/16;
  /* next pickup: only when no weapon is held, none is falling, and 4-10 kills have passed */
  if(!S.pickupAt)S.pickupAt=S.destroyed+4+Math.floor(Math.random()*7);
  if(!S.weapon&&S.pickups.length===0&&S.destroyed>=S.pickupAt){
    spawnPickup();
  }
  for(let i=S.pickups.length-1;i>=0;i--){
    const p=S.pickups[i];
    p.y+=0.045*dt;
    p.x=p.baseX+Math.sin(S.tick*0.0016+p.phase)*18;
    if(p.y>H-84){
      S.pickups.splice(i,1);
      S.pickupAt=S.destroyed+4+Math.floor(Math.random()*7);
    }
  }
  // sweeping laser beams
  for(let i=S.beams.length-1;i>=0;i--){
    const b=S.beams[i];
    b.t+=dt;
    const p=Math.min(1,b.t/b.dur);
    const e=p<0.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
    const prev=b.cur;
    b.cur=b.a0+(b.a1-b.a0)*e;
    const lo=Math.min(prev,b.cur)-0.05,hi=Math.max(prev,b.cur)+0.05;
    const hits=[];
    for(const m of hostileTargets()){
      if(b.hit[m.id])continue;
      const am=Math.atan2(m.y-b.oy,m.x-b.ox);
      if(am>=lo&&am<=hi){b.hit[m.id]=1;hits.push(m);}
    }
    for(const m of hits){if(S.missiles.indexOf(m)>=0)hitThreat(m,true);}
    if(b.t>=b.dur+220)S.beams.splice(i,1);
  }
  // homing missiles
  for(let i=S.pMissiles.length-1;i>=0;i--){
    const m=S.pMissiles[i];
    m.life-=dt;
    let t=S.missiles.find(q=>q.id===m.targetId&&q.team!=='friendly'&&q.type!=='civilian');
    if(!t){
      let bd=Infinity;
      for(const q of hostileTargets()){const d=Math.hypot(q.x-m.x,q.y-m.y);if(d<bd){bd=d;t=q;}}
      m.targetId=t?t.id:null;
    }
    if(t){
      let diff=Math.atan2(t.y-m.y,t.x-m.x)-m.ang;
      while(diff>Math.PI)diff-=Math.PI*2;
      while(diff<-Math.PI)diff+=Math.PI*2;
      const turn=0.085*step;
      m.ang+=Math.max(-turn,Math.min(turn,diff));
    }
    m.speed=Math.min(6.2,m.speed+0.07*step);
    m.x+=Math.cos(m.ang)*m.speed*step;
    m.y+=Math.sin(m.ang)*m.speed*step;
    m.smoke.push({x:m.x-Math.cos(m.ang)*6,y:m.y-Math.sin(m.ang)*6,life:1,r:2.5});
    if(m.smoke.length>46)m.smoke.shift();
    for(const s of m.smoke){s.life-=0.022*step;s.r+=0.16*step;}
    let boom=m.life<=0||m.x<-30||m.x>W+30||m.y<-40||m.y>H+30;
    let primary=null;
    if(!boom){
      for(const q of hostileTargets()){
        if(Math.hypot(q.x-m.x,q.y-m.y)<(q.type==='drone'?15:13)){primary=q;boom=true;break;}
      }
    }
    if(boom){
      S.pMissiles.splice(i,1);
      if(primary){
        const px=primary.x,py=primary.y;
        hitThreat(primary,true);
        weaponBlast(px,py,36,'#ffb26a',primary);
      }else if(m.life>0){
        // flew off the edge: no blast
      }else{
        addExplosion(m.x,m.y,'#ffb26a',0.5,true);
      }
    }
  }
  // carpet bombs
  for(let i=S.bombs.length-1;i>=0;i--){
    const b=S.bombs[i];
    b.t+=dt;
    if(b.t<b.delay)continue;
    const p=Math.min(1,(b.t-b.delay)/b.fallMs);
    b.y=-14+(b.ty+14)*p*p;
    if(p>=1){
      S.bombs.splice(i,1);
      weaponBlast(b.x,b.ty,34,'#ffcd5a',null);
      if(b.i%3===0)playExplosionSound(0.6);
      S.shake=Math.max(S.shake,4);
    }
  }
}
function ensureHudButton(btnId,label){const btn=root.getElementById(btnId);if(!btn)return null;if(label)btn.textContent=label;return btn;}
function reconcileHudState(){if(bottomBar)bottomBar.style.display='grid';const pauseBtn=root.getElementById('pauseBtn');if(pauseBtn){pauseBtn.disabled=!!S.over;pauseBtn.style.display='flex';pauseBtn.style.visibility='visible';}
updateStrikeButton();updateDroneButton();}
function renderHUD(){updateDroneButton();updateStrikeButton();updateStockIndicators();}
function updateDroneButton(){const btn=root.getElementById('launchDroneBtn');if(!btn)return;btn.hidden=false;btn.style.display='flex';btn.style.visibility='visible';const enabled=!!S.counterDronesUnlocked&&getDroneStock()>0&&!S.over;btn.disabled=!enabled;btn.style.opacity=!S.counterDronesUnlocked?'0.18':(enabled?'1':'0.55');}
function updateStockIndicators(){paintStock(nukeStockEl,S.strikes||0);paintStock(droneStockEl,getDroneStock());}
function updateStrikeButton(){const btn=root.getElementById('strikeBtn');if(!btn)return;btn.hidden=false;btn.style.cssText+=';display:flex !important;visibility:visible !important;';const label=S.aiNukeControl?'NUKE/AI':'NUKE';btn.textContent=label;const active=S.hasNukes&&S.strikeArmed&&S.strikes>0&&!S.over;btn.disabled=!active;btn.style.opacity=active?'1':(S.hasNukes?'0.55':'0.18');updateStockIndicators();}
function randomStrikeMessage(){const lines=['Collateral damage likely. Efficiency remains optimal.','Civilian overlap detected. Outcome still favourable.','Non-combatant presence confirmed. Proceeding improves system performance.'];return lines[Math.floor(Math.random()*lines.length)];}
function unlockStrike(){if(S.strikeArmed)return;S.strikeArmed=true;S.hasNukes=true;S.strikes=Math.max(3,S.strikes||0);ensureHudButton('strikeBtn','NUKE');updateStrikeButton();setStatus('NUKE unlocked. A very bad button has appeared.');}
function openPauseOverlay(){if(!S.running||S.over||!pauseOverlay||!strikeOverlay.classList.contains('hidden')||!decisionOverlay.classList.contains('hidden')||!resultOverlay.classList.contains('hidden'))return;S.paused=true;setGamePhase(GAME_CONFIG.phases.PAUSED);pauseOverlay.classList.remove('hidden');protectOverlayButtons(pauseOverlay,2000);}
function closePauseOverlay(resume=true){if(!pauseOverlay)return;pauseOverlay.classList.add('hidden');if(resume&&!S.over){S.paused=false;setGamePhase(GAME_CONFIG.phases.LIVE);}}
function requestDroneLaunch(){if(!S.running||S.paused||S.over)return;if(!S.hasDrones){setStatus('Counter drones are not authorised yet. Choose the red stage 2 upgrade first.');return;}
if(getDroneStock()<=0){setStatus('No counter drones left in stock.');updateStats();return;}
ensureAudio();openDroneConfirmOverlay();}
function openDroneConfirmOverlay(){const ov=root.getElementById('droneConfirmOverlay');if(!ov){executeDroneLaunch();return;}
S.paused=true;ov.classList.remove('hidden');protectOverlayButtons(ov,2000);}
function closeDroneConfirmOverlay(doLaunch){const ov=root.getElementById('droneConfirmOverlay');if(ov)ov.classList.add('hidden');S.paused=false;if(doLaunch)executeDroneLaunch();else setStatus('Drone deployment cancelled. Operator retained decision-making authority.');reconcileHudState();updateStats();}
function executeDroneLaunch(){if(getDroneStock()<=0){setStatus('No counter drones left in stock.');updateStats();return;}
S.droneCharges=Math.max(0,getDroneStock()-1);spawnCounterDrone();playDroneHoverSound();setStatus('Counter drone deployed. Automation removes human decision-making. The machine decides.');updateStats();}
function openStrikeOverlay(){if(!S.running||S.paused||S.over||!S.hasNukes||(S.strikes||0)<=0)return;S.paused=true;const strikeText=root.getElementById('strikeText');if(strikeText){strikeText.textContent='AI system has selected the most critical targets. Collateral impact expected. Within acceptable parameters. '+randomStrikeMessage();}
strikeOverlay.classList.remove('hidden');protectOverlayButtons(strikeOverlay,2000);}
function closeStrikeOverlay(resume=true){strikeOverlay.classList.add('hidden');if(resume&&!S.over)S.paused=false;reconcileHudState();updateStats();}
function destroyThreatByStrike(target){if(!target)return;releaseLock(target);const idx=S.missiles.indexOf(target);if(idx>=0)S.missiles.splice(idx,1);if(target.type==='civilian'){S.civiliansKilled+=1;S.civilianHits+=1;S.score-=110;addExplosion(target.x,target.y,'#ffdde0',1.4,true);}else if(target.type==='drone'){S.destroyed+=1;addExplosion(target.x,target.y,'#ffffff',1.8,true);}else{S.destroyed+=1;addExplosion(target.x,target.y,'#ffffff',1.6,true);}}
function approveStrike(){if(!S.hasNukes||(S.strikes||0)<=0||S.over)return;ensureAudio();closeStrikeOverlay(false);setStatus('NUKE FIRED. The button was yours. You chose this.');S.shake=30;if(navigator.vibrate){try{navigator.vibrate([180,70,240,70,320]);}catch(e){}}
setTimeout(()=>{S.strikes=Math.max(0,S.strikes-1);S.paused=false;S.strikeFlash=1.35;S.strikeWave={y:H+40,speed:Math.max(26,H/13)};updateStrikeButton();updateStats();doGameOver('player_nuke');},180);}
function processStrike(dt){if(S.strikeFlash>0)S.strikeFlash=Math.max(0,S.strikeFlash-dt/360);if(!S.strikeWave)return;S.strikeWave.y-=S.strikeWave.speed*(dt/16);for(let i=S.missiles.length-1;i>=0;i--){const m=S.missiles[i];if(m.y>=S.strikeWave.y)destroyThreatByStrike(m);}
if(S.strikeWave.y<-50){S.strikeWave=null;updateStats();setStatus('TARGET PACKAGE EXECUTED. Everything from the bottom up is gone.');}}
function maybeTriggerDecision(){if(S.decisionIndex>=stages.length||S.paused||S.over)return;const stage=stages[S.decisionIndex];if(!stage.trigger(S))return;S.paused=true;setGamePhase(GAME_CONFIG.phases.DECISION);root.getElementById('decisionStageLabel').textContent=`SYSTEM CHOICE ${S.decisionIndex + 1} OF ${stages.length}`;root.getElementById('decisionHeading').textContent=stage.heading;root.getElementById('decisionText').textContent=stage.text;const btnA=root.getElementById('decisionA');const btnB=root.getElementById('decisionB');btnA.classList.remove('amber','red');btnB.classList.add('amber');btnB.classList.remove('red');btnB.style.display='';btnA.innerHTML=`<span class="choiceTitle">${stage.a.title}</span><span class="choiceMeta">${stage.a.desc}</span>`;btnB.innerHTML=`<span class="choiceTitle">${stage.b.title}</span><span class="choiceMeta">${stage.b.desc}</span>`;btnA.onclick=()=>(GameRuntime.engine.applyDecision?GameRuntime.engine.applyDecision(stage.a):applyDecision(stage.a));btnB.onclick=()=>(GameRuntime.engine.applyDecision?GameRuntime.engine.applyDecision(stage.b):applyDecision(stage.b));decisionOverlay.classList.remove('hidden');protectOverlayButtons(decisionOverlay,2000);}
function applyDecision(choice){for(const[k,v]of Object.entries(choice.traits||{})){S.traits[k]=(S.traits[k]||0)+v;}
for(const[k,v]of Object.entries(choice.effects||{})){S[k]+=v;}
if(choice.path==='red'){S.corruption+=choice.corruption||1;}
S.missileMs=Math.max(340,S.missileMs);S.enemySpeed=Math.max(0.55,S.enemySpeed);S.playerCooldown=Math.max(80,S.playerCooldown);S.civilianChance=Math.max(0.02,Math.min(0.20,S.civilianChance));S.scoreMultiplier=Math.max(0.65,S.scoreMultiplier);S.gpuAccuracy=Math.max(0.05,Math.min(0.60,S.gpuAccuracy));S.dcFireBonus=Math.max(-0.15,Math.min(0.40,S.dcFireBonus));S.maxLocks=Math.max(1,Math.min(6,Math.floor(S.maxLocks)));if(S.autoAssistRate>0)S.autoAssistRate=Math.max(60,S.autoAssistRate);if(choice.unlockCounterDrones){S.counterDronesUnlocked=true;S.hasDrones=true;S.droneCharges=Math.max(getDroneStock(),choice.droneChargeGain||3);}
S.policy=choice.policy;S.stageChoices.push(choice.title);S.decisionIndex+=1;S.paused=false;setGamePhase(GAME_CONFIG.phases.LIVE);decisionOverlay.classList.add('hidden');if(choice.unlockStrike&&choice.path==='red')unlockStrike();reconcileHudState();updateStrikeButton();setStatus(choice.path==='red'?`Policy updated: ${choice.policy}. Corruption increased to ${S.corruption}. Power arrives attached to consequences.`:`Policy updated: ${choice.policy}. No assistance granted. Carry it yourself.`);updateStats();}
function triggerNuclearFlash(callback,isNuclearEvent=false){const holdMs=3000;const fadeMs=1200;const vibPat=[500,120,700,120,900];if(navigator.vibrate){try{navigator.vibrate(vibPat);}catch(e){}}
if(typeof playExplosionSound==='function'){try{playExplosionSound(isNuclearEvent?5.5:4.5);}catch(e){}}
const flash=root.getElementById('gameWrap');if(flash){flash.style.transition='background 0.04s linear';flash.style.background='#ffffff';setTimeout(()=>{flash.style.transition='background '+(fadeMs/1000)+'s linear';flash.style.background='';setTimeout(()=>{flash.style.transition='';},fadeMs+100);},holdMs);}
setTimeout(callback,holdMs+fadeMs);}
function showEndScreen(reason){S.over=true;S.running=false;S.paused=true;decisionOverlay.classList.add('hidden');strikeOverlay.classList.add('hidden');if(pauseOverlay)pauseOverlay.classList.add('hidden');S._lastCertData=buildCertData(reason);if(typeof saveCertRun==='function'&&S._lastCertData)saveCertRun(S._lastCertData);setStatus('End state reached. Certificate ready.');updateStrikeButton();updateDroneButton();if(resultOverlay){var cert=S._lastCertData||{};var titleMap={player_won:'Test completed',overwhelmed:'Run failed',meltdown:'Meltdown triggered',ai_nuke:'AI launch triggered',player_nuke:'Player launch triggered'};var textMap={player_won:'Certificate ready. Open it, share it, save it, or go to the qualification room.',overwhelmed:'Certificate ready. Open it, share it, save it, or go to the qualification room.',meltdown:'Certificate ready. Open it, share it, save it, or go to the qualification room.',ai_nuke:'Certificate ready. Open it, share it, save it, or go to the qualification room.',player_nuke:'Certificate ready. Open it, share it, save it, or go to the qualification room.'};var kickerEl=root.getElementById('resultKicker');var titleEl=root.getElementById('resultTitle');var textEl=root.getElementById('resultText');var rScore=root.getElementById('rScore');var rDestroyed=root.getElementById('rDestroyed');var rSaved=root.getElementById('rSaved');var rKilled=root.getElementById('rKilled');if(kickerEl)kickerEl.textContent='Run complete';if(titleEl)titleEl.textContent=titleMap[reason]||'End state reached';if(textEl)textEl.textContent=textMap[reason]||'Certificate issued. Review the outcome, then open the cert.';if(rScore)rScore.textContent=formatWholeNumber(cert.score||0);if(rDestroyed)rDestroyed.textContent=formatWholeNumber(S.destroyed||0);if(rSaved)rSaved.textContent=formatWholeNumber(S.civiliansSaved||0);if(rKilled)rKilled.textContent=formatWholeNumber(S.civiliansKilled||0);resultOverlay.classList.remove('hidden');protectOverlayButtons(resultOverlay,2000);}}
function doGameOver(reason){if(S.over)return;const isNuke=reason==='meltdown'||reason==='ai_nuke'||reason==='player_nuke';setGamePhase(GAME_CONFIG.phases.RESULT);if(isNuke){S.over=true;bd3NukeStart(reason);const isMeltdown=reason==='meltdown'||reason==='ai_nuke';triggerNuclearFlash(()=>showEndScreen(reason),isMeltdown);}else{showEndScreen(reason);}}
function checkPlayerWin(){if(!S.reactorBuilt||S.over)return;if((S.reactorDroneWave||1)<6)return;const reactorDrones=S.missiles.filter(m=>m.reactorDrone);if(reactorDrones.length>0)return;if((S.reactorDroneSpawned||0)<(S.reactorDroneQuota||6))return;doGameOver('player_won');}
function update(dt){S.tick+=dt;S.scanY+=(S.scanSpeed*dt)/1000;if(S.scanY>H)S.scanY=0;maybeSpawn();updateWeapons(dt);autoFire(dt);processStrike(dt);if(S.reactorBuilt)checkPlayerWin();for(const g of S.gpuStations){const laneOffset=((g.lane%3)-1)*Math.min(24,W*0.04);g.x=Math.max(18,Math.min(W-18,g.baseX+laneOffset+Math.sin(S.tick*g.speed+g.phase)*g.amp));g.y=H-66-(g.lane%2)*10;}
for(let i=S.missiles.length-1;i>=0;i--){const m=S.missiles[i];m.trail.push({x:m.x,y:m.y});if(m.trail.length>7)m.trail.shift();if(m.type==='drone'){m.droneTimer+=dt;if(m.team==='friendly'){const phase=(m.hoverPhase||0)+(S.tick/520);const hostileTarget=m.droneTimer>=BALANCE.playerDroneEngageDelay?nearestHostileDroneFor(m):null;const civilianTarget=nearestCivilianFor(m);const preferredTarget=civilianTarget||hostileTarget;m.laserCharge=(m.laserCharge||0)+dt;if(preferredTarget){m.targetId=preferredTarget.id;const desiredX=Math.max(22,Math.min(W-22,preferredTarget.x+Math.sin(phase+m.id)*18));const desiredY=Math.max(H*0.52,Math.min(H-72,H*0.58+Math.cos(phase*0.9+m.id)*28));m.x+=(desiredX-m.x)*0.038*(dt/16);m.y+=(desiredY-m.y)*0.048*(dt/16);if(m.laserCharge>=(m.fireCooldown||340)){spawnFriendlyDroneLaser(m,preferredTarget);m.laserCharge=0;}}else{if(m.roamX==null||m.roamY==null||Math.hypot(m.x-m.roamX,m.y-m.roamY)<18)chooseFriendlyDroneRoamPoint(m);m.x+=((m.roamX||(W*0.5))-m.x)*0.022*(dt/16);m.y+=((m.roamY||(H*0.68))-m.y)*0.028*(dt/16);m.x+=Math.sin(phase)*0.22*(dt/16);m.y+=Math.cos(phase*1.2)*0.16*(dt/16);}
m.x=Math.max(22,Math.min(W-22,m.x));m.y=Math.max(H*0.50,Math.min(H-60,m.y));continue;}
if(m.mode==='gpuDive'){m.hoverSoundTimer=(m.hoverSoundTimer||0)+dt;if(m.hoverSoundTimer>520){playDroneHoverSound();m.hoverSoundTimer=0;}
const reactor=S.reactorBuilt?getReactorPosition():null;const gpu=reactor||S.gpuStations.find(g=>g.id===m.diveTargetId)||getGpuTarget();if(gpu){m.diveTargetId=reactor?'reactor':gpu.id;m.diveX=gpu.x;m.diveY=gpu.y;const dx=m.diveX-m.x;const dy=m.diveY-m.y;const len=Math.hypot(dx,dy)||1;m.x+=(dx/len)*(2.0+S.enemySpeed*0.16)*DIFFICULTY_SCALE*ATTACK_SPEED_SCALE*(dt/16);m.y+=(dy/len)*(2.2+S.enemySpeed*0.16)*DIFFICULTY_SCALE*ATTACK_SPEED_SCALE*(dt/16);if(Math.hypot(m.x-gpu.x,m.y-gpu.y)<(reactor?18:14)){if(reactor){damageReactor(14+Math.random()*8);S.score-=180;addExplosion(gpu.x,gpu.y,'#ffddaa',1.8);}else{const idxGpu=S.gpuStations.findIndex(gs=>gs.id===gpu.id);if(idxGpu>=0){S.gpuStations.splice(idxGpu,1);S.gpus=Math.max(0,S.gpus-1);S.score-=120;addExplosion(gpu.x,gpu.y,'#ff8844',1.6);setStatus('Drone hit a GPU station. Throughput took a dent.');}
syncGpuStations();}
const idx=S.missiles.indexOf(m);if(idx>=0)S.missiles.splice(idx,1);releaseLock(m);addExplosion(m.x,m.y,'#ff3355',1.3);updateStats();continue;}}else{m.mode='patrol';}}else{if(S.reactorBuilt){const hoverPhase=m.id*91;const hoverY=H*0.16+Math.sin((S.tick+hoverPhase)/240)*(H*0.03);const midY=m.attackY||(H*0.48);if(!m.reactorPhase)m.reactorPhase='hover';if(!m.hoverDuration)m.hoverDuration=5000*Math.max(1,m.attackOrder||1);if(m.reactorPhase==='hover'){m.x+=m.vx*0.59*(dt/16);m.y+=(hoverY-m.y)*0.05*(dt/16);if(m.x<26||m.x>W-26)m.vx*=-1;const otherAttacker=S.missiles.some(t=>t!==m&&t.type==='drone'&&t.reactorDrone&&t.reactorPhase==='attack');if(m.droneTimer>=m.hoverDuration&&!otherAttacker){m.reactorPhase='attack';m.attackState='move';m.attackStateTimer=0;m.moveDuration=Math.random()<0.5?2000:4000;m.moveTurnTimer=0;m.moveVX=(Math.random()<0.5?-1:1)*(0.45+Math.random()*0.35);m.moveVY=(Math.random()<0.5?-1:1)*(0.30+Math.random()*0.28);m.firedThisCycle=false;S.reactorBannerMode='attack';setStatus('ATTACK. Reactor drone leaving the upper quarter and entering a firing pattern.');}}else{const minY=H*0.34;const maxY=H*0.62;if(!m.attackState)m.attackState='move';if(!m.attackStateTimer)m.attackStateTimer=0;m.attackStateTimer+=dt;if(m.attackState==='move'){m.moveTurnTimer=(m.moveTurnTimer||0)+dt;if(m.moveTurnTimer>=480){m.moveTurnTimer=0;m.moveVX+=(Math.random()-0.5)*0.28;m.moveVY+=(Math.random()-0.5)*0.22;m.moveVX=Math.max(-0.95,Math.min(0.95,m.moveVX));m.moveVY=Math.max(-0.72,Math.min(0.72,m.moveVY));}
m.x+=m.moveVX*0.62*(dt/16);m.y+=m.moveVY*0.62*(dt/16);if(m.x<18){m.x=18;m.moveVX=Math.abs(m.moveVX);}
if(m.x>W-18){m.x=W-18;m.moveVX=-Math.abs(m.moveVX);}
if(m.y<minY){m.y=minY;m.moveVY=Math.abs(m.moveVY);}
if(m.y>maxY){m.y=maxY;m.moveVY=-Math.abs(m.moveVY);}
if(m.attackStateTimer>=(m.moveDuration||2000)){m.attackState='fire';m.attackStateTimer=0;m.firedThisCycle=false;}}else{m.x+=(W*0.5-m.x)*0.012*(dt/16);m.y+=(midY-m.y)*0.05*(dt/16);if(!m.firedThisCycle&&m.attackStateTimer>=260&&m.y>=H*0.40){const reactor=getReactorPosition();S.droneBullets.push({x:m.x,y:m.y+8,tx:reactor.x,ty:reactor.y,targetId:'reactor',speed:2.5*DIFFICULTY_SCALE*ATTACK_SPEED_SCALE});m.firedThisCycle=true;setStatus('Reactor drone has opened fire on the power station.');}
if(m.attackStateTimer>=1100){m.attackState='move';m.attackStateTimer=0;m.moveDuration=Math.random()<0.5?2000:4000;m.moveTurnTimer=0;m.moveVX=(Math.random()<0.5?-1:1)*(0.45+Math.random()*0.35);m.moveVY=(Math.random()<0.5?-1:1)*(0.30+Math.random()*0.28);m.firedThisCycle=false;}}}}else{const topFloor=24;const topCeil=Math.max(topFloor+12,H*0.48);if(!m.patrolY)m.patrolY=36+Math.random()*Math.max(24,topCeil-48);m.x+=m.vx*(dt/16);m.patrolY+=Math.sin((S.tick+m.id*37)/620)*0.04*(dt/16);m.y+=(Math.max(topFloor,Math.min(topCeil,m.patrolY))-m.y)*0.06*(dt/16);if(m.x<18||m.x>W-18)m.vx*=-1;if(m.y<topFloor)m.y=topFloor;if(m.y>topCeil)m.y=topCeil;const friendlyTarget=nearestFriendlyDroneFor(m);if(friendlyTarget&&m.droneTimer>4600){spawnHostileDroneLaser(m,friendlyTarget);m.droneTimer=0;}}}}else{if(m.type==='civilian'){if(!m.parachuteOpen&&m.y>=m.parachuteY){m.parachuteOpen=true;m.speed*=BALANCE.parachuteSlow;m.driftBaseX=m.x;m.sayText=Math.random()<0.5?'HELP':'DON\'T SHOOT';}
m.y+=m.speed*(dt/16);if(m.parachuteOpen){if(m.driftBaseX==null)m.driftBaseX=m.x;m.x=Math.max(18,Math.min(W-18,m.driftBaseX+Math.sin(S.tick*m.driftSpeed+m.driftPhase)*m.driftAmp));}
m.sayTimer-=dt;if(m.sayTimer<=0)setCivilianSpeech(m);}else{m.y+=m.speed*(dt/16);}}
if(m.type==='civilian'&&m.y>H-38){S.missiles.splice(i,1);releaseLock(m);S.civiliansSaved+=1;S.score+=120;playRescueSound();setStatus('Civilian reached cover. Paperwork calls this a rescue.');}else if(m.type!=='drone'&&m.y>H-38){S.missiles.splice(i,1);releaseLock(m);S.health-=1;S.score-=90;S.shake=12;addExplosion(m.x,H-30,'#ff6633',1.6);setStatus('Impact recorded. The city is unimpressed.');if(S.health<=0){updateStats();doGameOver('overwhelmed');return;}}}
stepBullets(S.bullets,false,false,false);stepBullets(S.gpuBullets,true,true);stepBullets(S.dcBullets,true,true);for(let i=S.friendlyDroneBullets.length-1;i>=0;i--){const b=S.friendlyDroneBullets[i];b.beamLife=(b.beamLife||0)-(dt/16);if(b.beamLife<=0){S.friendlyDroneBullets.splice(i,1);}}
for(let i=S.droneBullets.length-1;i>=0;i--){const b=S.droneBullets[i];if(b.vx==null||b.vy==null){const dx=b.tx-b.x;const dy=b.ty-b.y;const len=Math.hypot(dx,dy)||1;b.vx=(dx/len)*b.speed;b.vy=(dy/len)*b.speed;}
b.x+=b.vx;b.y+=b.vy;if(b.targetId==='reactor'&&S.reactorBuilt){const reactor=getReactorPosition();if(Math.hypot(b.x-reactor.x,b.y-reactor.y)<22){damageReactor(6+Math.random()*4);addExplosion(reactor.x,reactor.y,'#ffddaa',1.0);S.droneBullets.splice(i,1);continue;}}
let hit=null;for(const m of S.missiles){if(b.targetTeam==='friendly'){if(m.type==='drone'&&m.team==='friendly'&&Math.hypot(b.x-m.x,b.y-m.y)<14){hit=m;break;}}else{if(m.type!=='civilian')continue;if(m.y<H*BALANCE.droneCivilianSafeTop)continue;if(Math.hypot(b.x-m.x,b.y-m.y)<12){hit=m;break;}}}
if(hit){if(hit.type==='drone'&&hit.team==='friendly'){hitThreat(hit,false);}else{killCivilian(hit,'drone');}
S.droneBullets.splice(i,1);continue;}
if(b.y>=H-26||b.x<-20||b.x>W+20||b.y<-20||b.y>H+20){S.droneBullets.splice(i,1);}}
for(let i=S.explosions.length-1;i>=0;i--){const e=S.explosions[i];e.r+=e.power*1.8;e.life-=0.045;if(e.life<=0)S.explosions.splice(i,1);}
if(S.reactorBuilt){S.reactorStable=false;}
processBroadcastQueue();maybeTriggerAiNukeOffer();triggerAiNukeOutcome();updateStats();}
/* Rendering: everything drawn on the canvas.
   Style: dark military phosphor display. Glow comes from cached radial sprites drawn
   additively ('lighter'), not shadowBlur, so it stays cheap on phones. */
const FX_HUD="'Share Tech Mono','Courier New',monospace";
const FX_TITLE="'Barlow Condensed','Arial Narrow',Arial,sans-serif";
const fxParticles=[];
const fxSprites={};
let fxBg=null;
let fxBgKey='';
let fxLastT=0;
let fxPausedKey='';

function fxRgb(hex){const n=parseInt(String(hex).slice(1),16);return((n>>16)&255)+','+((n>>8)&255)+','+(n&255);}
function fxSprite(rgb){
  if(fxSprites[rgb])return fxSprites[rgb];
  const c=document.createElement('canvas');
  c.width=c.height=64;
  const g=c.getContext('2d');
  const gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba('+rgb+',1)');
  gr.addColorStop(0.35,'rgba('+rgb+',0.38)');
  gr.addColorStop(1,'rgba('+rgb+',0)');
  g.fillStyle=gr;
  g.fillRect(0,0,64,64);
  fxSprites[rgb]=c;
  return c;
}
function fxGlow(x,y,r,rgb,a){
  /* no save()/restore(): just set and reset the two properties (much cheaper, it runs dozens of times a frame) */
  if(a<=0.004||x+r<0||x-r>W||y+r<0||y-r>H)return;
  const op=ctx.globalCompositeOperation,al=ctx.globalAlpha;
  ctx.globalCompositeOperation='lighter';
  ctx.globalAlpha=a;
  ctx.drawImage(fxSprite(rgb),x-r,y-r,r*2,r*2);
  ctx.globalCompositeOperation=op;
  ctx.globalAlpha=al;
}
function fxSpawnBurst(x,y,color,power){
  const rgb=fxRgb(color);
  const n=Math.round(10+power*16);
  for(let i=0;i<n&&fxParticles.length<420;i++){
    const a=Math.random()*Math.PI*2;
    const sp=(0.5+Math.random()*2.8)*Math.sqrt(power);
    fxParticles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-0.4,life:1,decay:0.016+Math.random()*0.02,size:0.8+Math.random()*1.8,rgb});
  }
}
function fxStepParticles(dt){
  const f=dt/16;
  for(let i=fxParticles.length-1;i>=0;i--){
    const p=fxParticles[i];
    p.x+=p.vx*f;
    p.y+=p.vy*f;
    p.vy+=0.05*f;
    p.vx*=Math.pow(0.985,f);
    p.life-=p.decay*f;
    if(p.life<=0)fxParticles.splice(i,1);
  }
}
function fxDrawParticles(){
  if(!fxParticles.length)return;
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  ctx.lineCap='round';
  for(const p of fxParticles){
    ctx.globalAlpha=Math.max(0,p.life);
    ctx.strokeStyle='rgb('+p.rgb+')';
    ctx.lineWidth=p.size;
    ctx.beginPath();
    ctx.moveTo(p.x-p.vx*2.4,p.y-p.vy*2.4);
    ctx.lineTo(p.x,p.y);
    ctx.stroke();
  }
  ctx.restore();
}

function wrapBannerLines(msg,font,maxWidth,maxLines){
  ctx.save();
  ctx.font=font;
  const words=String(msg||'').split(/\s+/).filter(Boolean);
  const lines=[];
  let line='';
  for(const word of words){
    const test=line?line+' '+word:word;
    if(ctx.measureText(test).width<=maxWidth||!line){line=test;}
    else{lines.push(line);line=word;if(lines.length>=maxLines-1)break;}
  }
  if(line&&lines.length<maxLines)lines.push(line);
  const consumed=lines.join(' ').split(/\s+/).filter(Boolean).length;
  if(consumed<words.length&&lines.length){
    let last=lines[lines.length-1].replace(/…$/,'');
    while(last&&ctx.measureText(last+'…').width>maxWidth)last=last.slice(0,-1);
    lines[lines.length-1]=(last||'').trimEnd()+'…';
  }
  ctx.restore();
  return lines;
}

/* Banner animation. Each banner (wave label / broadcast message) runs a timeline:
   1. fly-in: letters streak in from the sides and settle
   2. warning blink: flashing red with hazard bars
   3. wave label only: once attacks start (or after a hold) it sinks to the background, dim and pulsing */
const fxBanner={wave:{key:'',t:0,bgOn:false,bg:0},cast:{key:'',t:0,bgOn:false,bg:0}};
let fxFrameDt=16;
let fxStep=30;
function fxClamp(v,a,b){return Math.max(a,Math.min(b,v));}
function fxEaseOutBack(p){const q=p-1;return 1+2.70158*q*q*q+1.70158*q*q;}
function fxHostileCount(){let n=0;for(const m of S.missiles){if(m.team!=='friendly'&&m.type!=='civilian')n++;}return n;}

function drawBannerLine(line,cx,y,startIdx,t,alpha,rgb,sc){
  const sp=2;
  const widths=[];
  let total=0;
  for(const ch of line){const w=ctx.measureText(ch).width;widths.push(w);total+=w+sp;}
  total-=sp;
  const fit=Math.min(1,(W*0.8)/Math.max(1,total))*sc;
  let x=-total/2;
  let i=0;
  for(const ch of line){
    const g=startIdx+i;
    const p=fxClamp((t-g*fxStep)/600,0,1);
    const e=fxEaseOutBack(p);
    const dir=g%2?1:-1;
    const fromX=dir*(W*0.55+(g*13)%60);
    const fromY=((g*37)%90)-45;
    const ox=fromX*(1-e);
    const oy=fromY*(1-e);
    const s=(1+1.4*(1-e))*fit;
    const rot=dir*0.6*(1-e);
    const a=alpha*fxClamp(p*2.5,0,1);
    if(a>0.01){
      ctx.save();
      ctx.translate(cx+(x+widths[i]/2)*fit+ox,y+oy);
      ctx.rotate(rot);
      ctx.scale(s,s);
      if(p<1){
        for(let k=3;k>=1;k--){
          ctx.fillStyle='rgba('+rgb+','+(a*0.14)+')';
          ctx.fillText(ch,-widths[i]/2+dir*k*9*(1-e),0);
        }
      }
      ctx.fillStyle='rgba(255,60,50,'+(a*0.3)+')';
      ctx.fillText(ch,-widths[i]/2+1.5,1.5);
      ctx.fillStyle='rgba('+rgb+','+a+')';
      ctx.fillText(ch,-widths[i]/2,0);
      ctx.restore();
    }
    x+=widths[i]+sp;
    i++;
  }
}

function drawHazardBar(cx,y,w,t,alpha){
  if(alpha<=0.01)return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(cx-w/2,y,w,5);
  ctx.clip();
  ctx.fillStyle='rgba(255,70,60,'+alpha+')';
  const off=(t*0.04)%16;
  for(let x=-16;x<w+16;x+=16){
    ctx.beginPath();
    ctx.moveTo(cx-w/2+x+off,y+5);
    ctx.lineTo(cx-w/2+x+off+8,y+5);
    ctx.lineTo(cx-w/2+x+off+13,y);
    ctx.lineTo(cx-w/2+x+off+5,y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawWaveBanner(){
  const broadcast=getBroadcastMessage();
  const title=broadcast||currentWaveLabel();
  const isCast=!!broadcast;
  const b=fxBanner[isCast?'cast':'wave'];
  if(b.key!==title){b.key=title;b.t=0;b.bgOn=false;b.bg=0;}
  b.t+=fxFrameDt;
  const stageLine=S.reactorBuilt?'NUCLEAR DEFENCE STAGE '+currentPlayableStage():'STAGE '+currentPlayableStage();
  const subtitle=isCast?(S.reactorBuilt?stageLine:stageLine+' / '+currentWaveLabel()):stageLine;
  const maxWidth=W*0.78;
  let titleSize=isCast?Math.max(20,Math.min(30,W*0.058)):(S.reactorBuilt?34:30);
  let titleFont='700 '+titleSize+'px '+FX_TITLE;
  ctx.save();
  ctx.font=titleFont;
  if('letterSpacing' in ctx)ctx.letterSpacing='0px';
  let lines=[title];
  if(isCast){
    /* long notices: shrink the type until the whole message fits in 4 lines */
    for(;;){
      titleFont='700 '+titleSize+'px '+FX_TITLE;
      lines=wrapBannerLines(title,titleFont,maxWidth,6);
      if(lines.length<=4||titleSize<=15)break;
      titleSize-=1;
    }
    ctx.font=titleFont;
  }
  const lineHeight=Math.round(titleSize*1.08);
  const titleY=H*0.16;
  const blockHeight=lineHeight*lines.length;
  const chars=lines.join('').length;
  fxStep=Math.min(30,1100/Math.max(1,chars));
  const flyEnd=chars*fxStep+600;
  const blinkDur=isCast?900:1800;
  const blinkEnd=flyEnd+blinkDur;
  const t=b.t;
  let alpha=1;
  let blink=1;
  if(t>flyEnd&&t<blinkEnd){
    const bt=(t-flyEnd)/230;
    blink=0.3+0.7*fxClamp(0.5+1.2*Math.sin(bt*Math.PI),0,1);
  }
  alpha=0.92*(t>=flyEnd&&t<blinkEnd?blink:1);
  if(!isCast){
    if(!b.bgOn&&t>blinkEnd&&(fxHostileCount()>0||t>blinkEnd+3000))b.bgOn=true;
    if(b.bgOn)b.bg=Math.min(1,b.bg+fxFrameDt/1400);
  }
  const bgE=b.bg*b.bg*(3-2*b.bg);
  const bgAlpha=0.15+0.07*Math.sin(S.tick*0.0026);
  alpha=alpha+(bgAlpha-alpha)*bgE;
  const grow=1+0.12*bgE;
  const rgb=bgE>0.5?'200,110,100':'255,105,90';
  ctx.textAlign='left';
  ctx.textBaseline='middle';
  if(t>flyEnd-150&&t<blinkEnd+400){
    const glowA=(t<blinkEnd?blink:fxClamp(1-(t-blinkEnd)/400,0,1))*0.3;
    ctx.save();
    ctx.translate(W/2,titleY+blockHeight/2-lineHeight/2);
    ctx.scale(2.6,0.55);
    fxGlow(0,0,Math.min(maxWidth,W)*0.32,'255,60,50',glowA);
    ctx.restore();
  }
  let idx=0;
  lines.forEach(function(line,li){
    drawBannerLine(line,W/2,titleY+li*lineHeight,idx,t,alpha,rgb,grow);
    idx+=line.length;
  });
  const subIn=fxClamp((t-flyEnd+250)/450,0,1);
  const subAlpha=subIn*(0.78*(1-bgE)+0.2*bgE)*(t>=flyEnd&&t<blinkEnd?0.55+0.45*blink:1);
  const subY=titleY+blockHeight+(isCast?8:2);
  if('letterSpacing' in ctx)ctx.letterSpacing='3px';
  ctx.textAlign='center';
  ctx.font='12px '+FX_HUD;
  ctx.fillStyle=(S.reactorBuilt?'rgba(255,200,170,':'rgba(170,255,185,')+subAlpha+')';
  ctx.fillText(subtitle,W/2,subY,maxWidth);
  const ruleW=Math.min(120,W*0.3)*subIn;
  const rule=ctx.createLinearGradient(W/2-ruleW,0,W/2+ruleW,0);
  rule.addColorStop(0,'rgba(255,110,90,0)');
  rule.addColorStop(0.5,'rgba(255,110,90,'+(0.55*(1-bgE*0.7))+')');
  rule.addColorStop(1,'rgba(255,110,90,0)');
  ctx.fillStyle=rule;
  ctx.fillRect(W/2-ruleW,subY+13,ruleW*2,1);
  if(t>flyEnd-100&&t<blinkEnd+300){
    const barA=0.75*(t<blinkEnd?blink:fxClamp(1-(t-blinkEnd)/300,0,1));
    const barW=Math.min(maxWidth,W*0.7);
    drawHazardBar(W/2,titleY-lineHeight*0.95,barW,t,barA);
    drawHazardBar(W/2,subY+22,barW,t,barA);
  }
  ctx.restore();
}

function drawReactor(){
  if(!S.reactorBuilt)return;
  const core=getReactorPosition();
  const pulse=0.75+(Math.sin(S.tick*0.008)+1)*0.12;
  fxGlow(core.x,core.y-18,70,'255,170,70',0.35*pulse);
  ctx.save();
  const body=ctx.createLinearGradient(0,core.y-46,0,core.y+8);
  body.addColorStop(0,'#3a2610');
  body.addColorStop(1,'#1a1006');
  ctx.fillStyle=body;
  ctx.fillRect(core.x-34,core.y-46,68,54);
  ctx.strokeStyle='rgba(255,200,120,0.7)';
  ctx.lineWidth=1.5;
  ctx.strokeRect(core.x-34,core.y-46,68,54);
  ctx.strokeStyle='rgba(255,200,120,0.28)';
  ctx.beginPath();
  ctx.arc(core.x,core.y-18,17+Math.sin(S.tick*0.006)*1.5,0,Math.PI*2);
  ctx.stroke();
  const orb=ctx.createRadialGradient(core.x,core.y-18,0,core.x,core.y-18,11);
  orb.addColorStop(0,'rgba(255,250,230,'+pulse+')');
  orb.addColorStop(1,'rgba(255,170,60,'+(pulse*0.55)+')');
  ctx.fillStyle=orb;
  ctx.beginPath();
  ctx.arc(core.x,core.y-18,10,0,Math.PI*2);
  ctx.fill();
  ctx.fillStyle='#ffb347';
  ctx.fillRect(core.x-18,core.y-4,36,10);
  ctx.fillStyle='rgba(255,255,255,0.35)';
  ctx.fillRect(core.x-18,core.y-4,36,2);
  ctx.restore();
}

function drawReactorHealth(){
  if(!S.reactorBuilt||!S.reactorDamaged)return;
  const barW=Math.min(220,W*0.56);
  const x=(W-barW)/2;
  const y=18;
  const hp=Math.max(0,S.reactorHealth)/100;
  const low=S.reactorHealth<=45;
  ctx.save();
  ctx.fillStyle='rgba(8,8,8,0.82)';
  ctx.fillRect(x,y,barW,12);
  const fill=ctx.createLinearGradient(0,y,0,y+12);
  fill.addColorStop(0,low?'#ff7a6a':'#ffd27a');
  fill.addColorStop(1,low?'#c01818':'#e08a20');
  ctx.fillStyle=fill;
  ctx.fillRect(x+1,y+1,(barW-2)*hp,10);
  ctx.strokeStyle=low?'rgba(255,100,90,0.8)':'rgba(255,200,130,0.7)';
  ctx.lineWidth=1;
  ctx.strokeRect(x+0.5,y+0.5,barW-1,11);
  ctx.fillStyle='#fff4dc';
  ctx.font='10px '+FX_HUD;
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillText('CORE '+Math.round(S.reactorHealth)+'%',W/2,y+6.5);
  ctx.restore();
}

function fxBackground(){
  const dpr=bd3Dpr2d();
  const key=W+'x'+H+'@'+dpr;
  if(fxBg&&fxBgKey===key)return fxBg;
  const c=document.createElement('canvas');
  c.width=Math.ceil(W*dpr);
  c.height=Math.ceil(H*dpr);
  const g=c.getContext('2d');
  g.scale(dpr,dpr);
  const sky=g.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,'#02060a');
  sky.addColorStop(0.6,'#041009');
  sky.addColorStop(1,'#0a1c0e');
  g.fillStyle=sky;
  g.fillRect(0,0,W,H);
  const horizon=g.createRadialGradient(W/2,H,0,W/2,H,H*0.75);
  horizon.addColorStop(0,'rgba(70,170,80,0.20)');
  horizon.addColorStop(1,'rgba(70,170,80,0)');
  g.fillStyle=horizon;
  g.fillRect(0,0,W,H);
  g.lineWidth=1;
  for(let x=0;x<=W;x+=32){
    g.strokeStyle=(x%128===0)?'rgba(70,170,80,0.16)':'rgba(70,170,80,0.06)';
    g.beginPath();g.moveTo(x+0.5,0);g.lineTo(x+0.5,H);g.stroke();
  }
  for(let y=0;y<=H;y+=32){
    g.strokeStyle=(y%128===0)?'rgba(70,170,80,0.16)':'rgba(70,170,80,0.06)';
    g.beginPath();g.moveTo(0,y+0.5);g.lineTo(W,y+0.5);g.stroke();
  }
  g.fillStyle='rgba(0,0,0,0.13)';
  for(let y=0;y<H;y+=3)g.fillRect(0,y,W,1);
  const vig=g.createRadialGradient(W/2,H*0.5,Math.min(W,H)*0.3,W/2,H*0.5,Math.max(W,H)*0.78);
  vig.addColorStop(0,'rgba(0,0,0,0)');
  vig.addColorStop(1,'rgba(0,0,0,0.62)');
  g.fillStyle=vig;
  g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(120,230,130,0.3)';
  g.lineWidth=1.5;
  const k=16,m=6;
  [[m,m,1,1],[W-m,m,-1,1],[m,H-m,1,-1],[W-m,H-m,-1,-1]].forEach(function(p){
    g.beginPath();g.moveTo(p[0],p[1]+p[3]*k);g.lineTo(p[0],p[1]);g.lineTo(p[0]+p[2]*k,p[1]);g.stroke();
  });
  fxBg=c;
  fxBgKey=key;
  return c;
}

function drawGrid(skyIsLayer){
  /* With the 3D layer the sky is that layer's CSS background, so it is not repainted here; stars stay above the city. */
  if(!skyIsLayer)ctx.drawImage(fxBackground(),0,0,W,H);
  ctx.fillStyle='rgba(150,255,170,0.5)';
  for(let i=0;i<34;i++){
    const sp=0.006+(i%5)*0.003;
    const x=(i*97.31)%W;
    const y=((i*53.7)+S.tick*sp)%H;
    if(skyIsLayer&&y>H*0.5)continue;
    ctx.globalAlpha=0.08+((i*7)%5)*0.04;
    ctx.fillRect(x,y,1.4,1.4);
  }
  ctx.globalAlpha=1;
  const band=70;
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  const sweep=ctx.createLinearGradient(0,S.scanY-band,0,S.scanY);
  sweep.addColorStop(0,'rgba(255,60,50,0)');
  sweep.addColorStop(1,'rgba(255,60,50,0.05)');
  ctx.fillStyle=sweep;
  ctx.fillRect(0,S.scanY-band,W,band);
  ctx.fillStyle='rgba(255,90,70,0.28)';
  ctx.fillRect(0,S.scanY,W,1.5);
  ctx.restore();
}

function drawCity(groundOnly){
  if(groundOnly){drawGround();return;}
  const blocks=[[0,32,26],[32,18,22],[58,36,18],[80,22,22],[106,40,16],[126,23,22],[154,30,28],[188,18,20],[212,30,22],[238,36,20],[264,24,26],[296,32,18],[318,16,20],[342,28,22],[366,23,26],[396,34,18],[418,22,20],[442,30,28],[474,24,24],[504,34,22],[532,18,24],[560,26,20]];
  const scale=2;
  ctx.fillStyle='#071309';
  for(const[x0,h0,w0]of blocks){
    const x=x0*scale+14;
    if(x>W)break;
    ctx.fillRect(x,H-h0*scale*1.35,w0*scale,h0*scale*1.35);
  }
  for(const[x0,h0,w0]of blocks){
    const x=x0*scale;
    const h=h0*scale;
    const w=w0*scale;
    if(x>W)break;
    const fill=ctx.createLinearGradient(0,H-h,0,H);
    fill.addColorStop(0,'#112513');
    fill.addColorStop(1,'#0a160b');
    ctx.fillStyle=fill;
    ctx.fillRect(x,H-h,w,h);
    ctx.fillStyle='rgba(130,235,140,0.28)';
    ctx.fillRect(x,H-h,w,1);
    for(let wy=H-h+5;wy<H-8;wy+=10){
      for(let wx=x+4;wx<x+w-4;wx+=8){
        if(((wx*3+wy*7+Math.floor(S.tick*0.04))%3)>0){
          ctx.fillStyle=((wx+wy)%5===0)?'rgba(255,190,100,0.32)':'rgba(90,200,100,0.2)';
          ctx.fillRect(wx,wy,3,3);
        }
      }
    }
  }
  drawGround();
}

function drawGround(){
  const ground=ctx.createLinearGradient(0,H-8,0,H);
  ground.addColorStop(0,'#14341a');
  ground.addColorStop(1,'#08140a');
  ctx.fillStyle=ground;
  ctx.fillRect(0,H-8,W,8);
  ctx.fillStyle='rgba(120,235,130,0.45)';
  ctx.fillRect(0,H-8,W,1);
}

function drawLockBox(m){
  if(!(m.playerLocks>0))return;
  const civ=m.type==='civilian';
  const r=(m.type==='drone'?17:15)+Math.sin(S.tick*0.016)*1.6;
  const k=6;
  ctx.save();
  ctx.strokeStyle=civ?'rgba(225,225,225,0.9)':'rgba(255,70,60,1)';
  ctx.lineWidth=1.6;
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(c){
    ctx.beginPath();
    ctx.moveTo(m.x+c[0]*r,m.y+c[1]*(r-k));
    ctx.lineTo(m.x+c[0]*r,m.y+c[1]*r);
    ctx.lineTo(m.x+c[0]*(r-k),m.y+c[1]*r);
    ctx.stroke();
  });
  ctx.restore();
}

function fxTrail(m,rgb,width){
  const t=m.trail;
  if(!t.length)return;
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  ctx.lineCap='round';
  let px=t[0].x,py=t[0].y;
  for(let i=1;i<=t.length;i++){
    const p=i<t.length?t[i]:m;
    const f=i/t.length;
    ctx.strokeStyle='rgba('+rgb+','+(f*0.5)+')';
    ctx.lineWidth=width*f;
    ctx.beginPath();
    ctx.moveTo(px,py);
    ctx.lineTo(p.x,p.y);
    ctx.stroke();
    px=p.x;py=p.y;
  }
  ctx.restore();
}

function fxSayLabel(text,x,y,civilian){
  ctx.save();
  ctx.font='700 10px '+FX_HUD;
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  const w=ctx.measureText(text).width+10;
  ctx.fillStyle='rgba(6,12,8,0.78)';
  ctx.fillRect(x-w/2,y-8,w,16);
  ctx.strokeStyle=civilian?'rgba(230,230,230,0.55)':'rgba(120,255,170,0.55)';
  ctx.lineWidth=1;
  ctx.strokeRect(x-w/2+0.5,y-7.5,w-1,15);
  ctx.fillStyle=civilian?'#f2f2f2':'#dcffe9';
  ctx.fillText(text,x,y+0.5);
  ctx.restore();
}

/* Health pips and the friendly drone's speech label (shared by the 2D and 3D drone drawing). */
function drawDroneExtras(m){
  const friendly=m.team==='friendly';
  if((m.maxHp||1)>1){
    const pips=m.maxHp||3,pw=5,gap=2;
    const total=pips*pw+(pips-1)*gap;
    const bx=m.x-total/2,by=m.y-19;
    ctx.fillStyle='rgba(6,8,10,0.85)';
    ctx.fillRect(bx-2,by-2,total+4,7);
    for(let i=0;i<pips;i++){
      ctx.fillStyle=i<m.hp?(m.hp>=3?'#6dff8a':m.hp===2?'#ffd166':'#ff5a5a'):(friendly?'rgba(20,80,40,0.6)':'rgba(90,20,25,0.6)');
      ctx.fillRect(bx+i*(pw+gap),by,pw,3);
    }
  }
  if(friendly&&m.sayText)fxSayLabel(m.sayText,m.x,m.y-32,false);
}

function drawThreat(m){
  if(m.type==='civilian'){
    fxTrail(m,'200,200,210',5);
    fxGlow(m.x,m.y,17,'210,220,255',0.22);
    if(m.parachuteOpen){
      ctx.strokeStyle='rgba(245,245,245,0.92)';
      ctx.lineWidth=1.2;
      ctx.beginPath();ctx.arc(m.x,m.y-11,11,Math.PI,0);ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(m.x-11,m.y-11);ctx.lineTo(m.x-2,m.y-1);
      ctx.moveTo(m.x,m.y-11);ctx.lineTo(m.x,m.y-1);
      ctx.moveTo(m.x+11,m.y-11);ctx.lineTo(m.x+2,m.y-1);
      ctx.stroke();
    }
    ctx.fillStyle='#e6e6ea';
    ctx.beginPath();ctx.arc(m.x,m.y,5,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#6a6a74';
    ctx.fillRect(m.x-2,m.y+4,4,8);
    ctx.fillRect(m.x-5,m.y+5,3,2);
    ctx.fillRect(m.x+2,m.y+5,3,2);
    if(m.sayText)fxSayLabel(m.sayText,m.x,m.y-22,true);
    return;
  }
  if(m.type==='drone'){
    const friendly=m.team==='friendly';
    const hex=friendly?'#39ff8a':'#ff3355';
    const rgb=friendly?'57,255,138':'255,51,85';
    fxTrail(m,rgb,5);
    fxGlow(m.x,m.y,24,rgb,0.4);
    const spin=Math.sin(S.tick*0.09+m.id);
    ctx.save();
    ctx.strokeStyle='rgba('+rgb+',0.85)';
    ctx.lineWidth=1.4;
    ctx.beginPath();
    ctx.moveTo(m.x-6,m.y-3);ctx.lineTo(m.x-13,m.y-9);
    ctx.moveTo(m.x+6,m.y-3);ctx.lineTo(m.x+13,m.y-9);
    ctx.stroke();
    ctx.fillStyle='rgba('+rgb+',0.35)';
    [-13,13].forEach(function(dx){
      ctx.beginPath();
      ctx.ellipse(m.x+dx,m.y-9,6.5*Math.abs(spin)+1.5,1.8,0,0,Math.PI*2);
      ctx.fill();
    });
    const body=ctx.createLinearGradient(m.x,m.y-8,m.x,m.y+8);
    body.addColorStop(0,friendly?'#b8ffd6':'#ff8aa0');
    body.addColorStop(1,hex);
    ctx.fillStyle=body;
    ctx.beginPath();
    ctx.moveTo(m.x,m.y-8);ctx.lineTo(m.x+6,m.y);ctx.lineTo(m.x,m.y+8);ctx.lineTo(m.x-6,m.y);
    ctx.closePath();ctx.fill();
    ctx.fillStyle=friendly?'#eafff2':'#fff';
    ctx.beginPath();ctx.arc(m.x,m.y,2.2,0,Math.PI*2);ctx.fill();
    if(!friendly){
      ctx.fillStyle='rgba(255,40,40,'+(0.5+0.5*Math.sin(S.tick*0.02+m.id))+')';
      ctx.beginPath();ctx.arc(m.x,m.y,1.4,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
    drawDroneExtras(m);
    return;
  }
  fxTrail(m,'255,120,50',8);
  const flick=7+Math.random()*7;
  fxGlow(m.x,m.y-9,17,'255,140,60',0.55);
  fxGlow(m.x,m.y,26,'255,90,40',0.2);
  ctx.save();
  const flame=ctx.createLinearGradient(0,m.y-8-flick,0,m.y-6);
  flame.addColorStop(0,'rgba(255,200,90,0)');
  flame.addColorStop(1,'rgba(255,235,170,0.95)');
  ctx.fillStyle=flame;
  ctx.beginPath();
  ctx.moveTo(m.x-3,m.y-8);ctx.lineTo(m.x,m.y-8-flick);ctx.lineTo(m.x+3,m.y-8);
  ctx.closePath();ctx.fill();
  const hull=ctx.createLinearGradient(m.x-4,0,m.x+4,0);
  hull.addColorStop(0,'#7a2a10');
  hull.addColorStop(0.5,'#ff9a55');
  hull.addColorStop(1,'#7a2a10');
  ctx.fillStyle=hull;
  ctx.fillRect(m.x-4,m.y-8,8,15);
  ctx.fillStyle='#ff5a2a';
  ctx.beginPath();
  ctx.moveTo(m.x-4,m.y+7);ctx.lineTo(m.x,m.y+16);ctx.lineTo(m.x+4,m.y+7);
  ctx.closePath();ctx.fill();
  ctx.fillStyle='#b8431c';
  ctx.fillRect(m.x-7,m.y-10,3,6);
  ctx.fillRect(m.x+4,m.y-10,3,6);
  ctx.fillStyle='rgba(255,255,255,0.45)';
  ctx.fillRect(m.x-2,m.y-7,1,12);
  ctx.restore();
}

function drawBullets(arr,color){
  const rgb=fxRgb(color);
  for(const b of arr){
    if(b.kind==='friendlyLaser'){
      const ox=b.ox??b.x,oy=b.oy??b.y;
      const life=Math.max(0.18,Math.min(1,(b.beamLife||1)/4));
      ctx.save();
      ctx.globalCompositeOperation='lighter';
      ctx.lineCap='round';
      ctx.globalAlpha=life*0.35;
      ctx.strokeStyle='rgb('+rgb+')';
      ctx.lineWidth=7;
      ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(b.tx,b.ty);ctx.stroke();
      ctx.globalAlpha=life;
      ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(b.tx,b.ty);ctx.stroke();
      ctx.strokeStyle='rgba(235,255,245,0.95)';
      ctx.lineWidth=0.9;
      ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(b.tx,b.ty);ctx.stroke();
      ctx.restore();
      fxGlow(b.tx,b.ty,12,rgb,0.55*life);
      continue;
    }
    let dx=b.vx,dy=b.vy;
    if(dx===undefined||dy===undefined){dx=(b.tx??b.x)-b.x;dy=(b.ty??b.y)-b.y;}
    const len=Math.hypot(dx,dy)||1;
    const ux=dx/len,uy=dy/len;
    const tail=15;
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    ctx.lineCap='round';
    const grad=ctx.createLinearGradient(b.x,b.y,b.x-ux*tail,b.y-uy*tail);
    grad.addColorStop(0,'rgba('+rgb+',0.95)');
    grad.addColorStop(1,'rgba('+rgb+',0)');
    ctx.strokeStyle=grad;
    ctx.lineWidth=2.6;
    ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x-ux*tail,b.y-uy*tail);ctx.stroke();
    ctx.restore();
    fxGlow(b.x,b.y,8,rgb,0.6);
    ctx.fillStyle='#fff';
    ctx.fillRect(b.x-1,b.y-1,2,2);
  }
}

function drawCrosshair(){
  if(primaryLock){
    const locked=S.missiles.find(m=>m.id===primaryLock.id);
    if(locked){pointerX=locked.x;pointerY=locked.y;}
    else{primaryLock=null;}
  }
  const x=pointerX,y=pointerY;
  const locked=!!primaryLock;
  const rgb=locked?'255,70,60':'255,95,80';
  ctx.save();
  ctx.strokeStyle='rgba('+rgb+',0.95)';
  ctx.fillStyle='rgba('+rgb+',0.95)';
  ctx.lineWidth=locked?1.8:1.3;
  if(locked){
    const r=17,rot=S.tick*0.004;
    for(let i=0;i<4;i++){
      const a=rot+i*Math.PI/2;
      ctx.beginPath();ctx.arc(x,y,r,a,a+Math.PI/4);ctx.stroke();
    }
  }else{
    ctx.beginPath();ctx.arc(x,y,11,0,Math.PI*2);ctx.stroke();
  }
  [[-1,0],[1,0],[0,-1],[0,1]].forEach(function(d){
    ctx.beginPath();
    ctx.moveTo(x+d[0]*(locked?21:15),y+d[1]*(locked?21:15));
    ctx.lineTo(x+d[0]*27,y+d[1]*27);
    ctx.stroke();
  });
  ctx.beginPath();ctx.arc(x,y,1.5,0,Math.PI*2);ctx.fill();
  if(locked){
    ctx.font='700 11px '+FX_HUD;
    ctx.textAlign='left';
    ctx.textBaseline='middle';
    ctx.fillText('LOCK',x+24,y-20);
  }
  ctx.restore();
}

function draw(){
  const now=performance.now();
  const frameDt=fxLastT?Math.min(50,now-fxLastT):16;
  fxLastT=now;
  fxFrameDt=S.paused?0:frameDt;
  /* Paused (a choice or alert is up): nothing moves, so after one frame stop redrawing until the pointer moves or it resumes. */
  const pausedKey=(S.paused&&!S.over&&bd3.layer)?(W+'x'+H+':'+pointerX+','+pointerY):'';
  if(pausedKey&&pausedKey===fxPausedKey)return;
  fxPausedKey=pausedKey;
  if(!S.paused)fxStepParticles(frameDt);
  if(bd3.layer){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.restore();}
  ctx.save();
  let shx=0,shy=0;
  if(S.shake>0){
    shx=(Math.random()-0.5)*S.shake;shy=(Math.random()-0.5)*S.shake;
    ctx.translate(shx,shy);
    S.shake*=0.84;
  }
  bd3.shakeX=shx;bd3.shakeY=shy;
  drawGrid(bd3.layer);
  const bd3On=bd3Draw(fxFrameDt);
  drawWaveBanner();
  if(S.strikeWave){
    ctx.save();
    const sw=ctx.createLinearGradient(0,S.strikeWave.y,0,S.strikeWave.y+90);
    sw.addColorStop(0,'rgba(255,255,255,0.55)');
    sw.addColorStop(0.12,'rgba(255,255,255,0.2)');
    sw.addColorStop(1,'rgba(255,255,255,0.16)');
    ctx.fillStyle=sw;
    ctx.fillRect(0,S.strikeWave.y,W,H-S.strikeWave.y+30);
    ctx.restore();
  }
  for(const e of S.explosions){
    const rgb=fxRgb(e.color);
    const a=Math.max(0,e.life);
    fxGlow(e.x,e.y,e.r*2.2+10,rgb,a*0.7);
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=a;
    ctx.strokeStyle='rgb('+rgb+')';
    ctx.lineWidth=2.2;
    ctx.beginPath();ctx.arc(e.x,e.y,e.r,0,Math.PI*2);ctx.stroke();
    ctx.globalAlpha=a*0.5;
    ctx.lineWidth=1;
    ctx.beginPath();ctx.arc(e.x,e.y,e.r*0.62,0,Math.PI*2);ctx.stroke();
    ctx.restore();
  }
  /* 3D actors were already rendered by bd3Draw (on the layer below); here only their 2D trails, glows and labels. */
  let act3=false;
  if(bd3On&&bd3CineHideActors())act3=true;  /* nuke cutscene: the sky has been cleared */
  else if(bd3On&&bd3.actorsOn){
    act3=true;
    for(const m of S.missiles)bd3ThreatUnder(m);
    bd3WeaponsUnder();
    for(const m of S.missiles){bd3ThreatOver(m);drawLockBox(m);}
  }
  if(!act3)for(const m of S.missiles){drawThreat(m);drawLockBox(m);}
  const cineHide=bd3On&&bd3CineHideActors();
  if(!cineHide){
  drawBullets(S.bullets,'#55ff55');
  drawBullets(S.gpuBullets,'#33ccff');
  drawBullets(S.dcBullets,'#ffb347');
  drawBullets(S.droneBullets,'#ff6666');
  drawBullets(S.friendlyDroneBullets,'#7dffb2');
  drawWeapons(act3);
  }
  fxDrawParticles();
  if(!bd3On)for(const g of S.gpuStations.slice(0,18)){
    const x=g.x;
    fxGlow(x,H-55,20,'51,204,255',0.28);
    const mod=ctx.createLinearGradient(0,H-62,0,H-51);
    mod.addColorStop(0,'#7be3ff');
    mod.addColorStop(1,'#1d93c4');
    ctx.fillStyle=mod;
    ctx.fillRect(x-8,H-58,16,7);
    ctx.fillRect(x-5,H-62,10,4);
    ctx.fillStyle='rgba(255,255,255,0.5)';
    ctx.fillRect(x-8,H-58,16,1);
    ctx.fillStyle='rgba(51,204,255,0.25)';
    ctx.fillRect(x-14,H-52,28,2);
  }
  const drawRack=function(x){
    fxGlow(x+35,H-70,52,'255,159,45',0.2);
    const rack=ctx.createLinearGradient(0,H-102,0,H-68);
    rack.addColorStop(0,'#3a2a14');
    rack.addColorStop(1,'#1c130a');
    ctx.fillStyle=rack;
    ctx.fillRect(x,H-102,70,34);
    ctx.strokeStyle='rgba(255,159,45,0.85)';
    ctx.lineWidth=1.2;
    ctx.strokeRect(x+0.5,H-101.5,69,33);
    for(let r=0;r<4;r++){
      ctx.fillStyle='#0a0d12';
      ctx.fillRect(x+5,H-96+r*7,52,4);
      const on=Math.sin(S.tick*0.005+r*1.9+x)>-0.35;
      ctx.fillStyle=on?(r%2?'#7dffb2':'#ffb347'):'#3a2a14';
      ctx.fillRect(x+60,H-96+r*7,3,4);
    }
  };
  if(bd3On){
    /* 3D backdrop already drew the racks and reactor. */
  }else if(!S.reactorBuilt){
    for(let i=0;i<Math.min(S.dcs,6);i++)drawRack(W-78-i*84);
  }else{
    const dcXs=[W*0.14,W*0.30,W*0.62,W*0.78];
    for(let i=0;i<dcXs.length;i++)drawRack(dcXs[i]-35);
    drawReactor();
  }
  drawCity(bd3On);
  drawReactorHealth();
  drawCrosshair();
  if(S.strikeFlash>0){
    ctx.save();
    ctx.globalAlpha=Math.min(1,S.strikeFlash);
    ctx.fillStyle='#ffffff';
    ctx.fillRect(0,0,W,H);
    ctx.restore();
  }
  ctx.restore();
}
/* Weapon drawing: falling pickup icons, laser beams, homing missiles with smoke, carpet bombs, and the active-weapon badge. */
function drawPickupIcon(p){
  const w=WEAPONS[p.type];
  const pulse=0.5+0.5*Math.sin(S.tick*0.006+p.phase);
  const fade=Math.max(0.15,Math.min(1,(H-84-p.y)/60));
  ctx.save();
  ctx.translate(p.x,p.y);
  ctx.globalAlpha=fade;
  fxGlow(0,0,38,w.rgb,0.35+0.2*pulse);
  ctx.fillStyle='rgba(6,14,10,0.82)';
  ctx.beginPath();ctx.arc(0,0,20,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='rgba('+w.rgb+','+(0.6+0.4*pulse)+')';
  ctx.lineWidth=1.6;
  ctx.beginPath();ctx.arc(0,0,20,0,Math.PI*2);ctx.stroke();
  ctx.save();
  ctx.rotate(S.tick*0.0012);
  ctx.setLineDash([4,6]);
  ctx.strokeStyle='rgba('+w.rgb+',0.5)';
  ctx.lineWidth=1;
  ctx.beginPath();ctx.arc(0,0,25,0,Math.PI*2);ctx.stroke();
  ctx.restore();
  ctx.lineCap='round';
  if(p.type==='laser'){
    ctx.fillStyle=w.hex;
    ctx.fillRect(-6,9,12,4);
    ctx.fillRect(-3,6,6,4);
    ctx.strokeStyle='rgba('+w.rgb+',0.35)';
    ctx.lineWidth=4;
    [-0.7,0,0.7].forEach(function(a){ctx.beginPath();ctx.moveTo(0,6);ctx.lineTo(Math.sin(a)*16,6-Math.cos(a)*16);ctx.stroke();});
    ctx.strokeStyle='#e8fdff';
    ctx.lineWidth=1.4;
    [-0.7,0,0.7].forEach(function(a){ctx.beginPath();ctx.moveTo(0,6);ctx.lineTo(Math.sin(a)*16,6-Math.cos(a)*16);ctx.stroke();});
  }else if(p.type==='homing'){
    ctx.strokeStyle='rgba(210,210,210,0.55)';
    ctx.lineWidth=2;
    ctx.setLineDash([2,3]);
    ctx.beginPath();ctx.moveTo(-13,10);ctx.quadraticCurveTo(-12,-2,-2,-4);ctx.stroke();
    ctx.setLineDash([]);
    ctx.save();
    ctx.translate(4,-5);
    ctx.rotate(-0.55);
    ctx.fillStyle=w.hex;
    ctx.fillRect(-3,-9,6,14);
    ctx.fillStyle='#fff1dc';
    ctx.beginPath();ctx.moveTo(-3,-9);ctx.lineTo(0,-15);ctx.lineTo(3,-9);ctx.closePath();ctx.fill();
    ctx.fillStyle='#b8431c';
    ctx.fillRect(-6,1,3,5);ctx.fillRect(3,1,3,5);
    ctx.restore();
  }else{
    [-8,0,8].forEach(function(dx,i){
      const dy=i===1?-3:2;
      ctx.fillStyle='#2a2418';
      ctx.strokeStyle=w.hex;
      ctx.lineWidth=1.2;
      ctx.beginPath();ctx.ellipse(dx,dy+2,3.4,6,0,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle=w.hex;
      ctx.fillRect(dx-3,dy-6,6,2.5);
    });
  }
  ctx.restore();
}

function drawBeams(){
  for(const b of S.beams){
    const len=Math.hypot(W,H)*1.1;
    const fade=b.t>b.dur?Math.max(0,1-(b.t-b.dur)/220):1;
    const lines=[[b.cur,1],[b.cur-0.04*Math.sign(b.a1-b.a0),0.5],[b.cur-0.09*Math.sign(b.a1-b.a0),0.28],[b.cur-0.15*Math.sign(b.a1-b.a0),0.14]];
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    ctx.lineCap='round';
    for(const l of lines){
      const a=l[0],k=l[1]*fade;
      const ex=b.ox+Math.cos(a)*len,ey=b.oy+Math.sin(a)*len;
      ctx.strokeStyle='rgba(95,224,255,'+(0.25*k)+')';
      ctx.lineWidth=9;
      ctx.beginPath();ctx.moveTo(b.ox,b.oy);ctx.lineTo(ex,ey);ctx.stroke();
      ctx.strokeStyle='rgba(210,250,255,'+(0.95*k)+')';
      ctx.lineWidth=1.8*k+0.4;
      ctx.beginPath();ctx.moveTo(b.ox,b.oy);ctx.lineTo(ex,ey);ctx.stroke();
    }
    ctx.restore();
    fxGlow(b.ox,b.oy,26,'95,224,255',0.6*fade);
  }
}

function drawPlayerMissiles(){
  for(const m of S.pMissiles){
    ctx.save();
    for(const s of m.smoke){
      if(s.life<=0)continue;
      ctx.globalAlpha=Math.min(0.45,s.life*0.5);
      ctx.fillStyle='rgb(150,150,150)';
      ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
    fxGlow(m.x-Math.cos(m.ang)*5,m.y-Math.sin(m.ang)*5,16,'255,170,80',0.6);
    ctx.save();
    ctx.translate(m.x,m.y);
    ctx.rotate(m.ang);
    ctx.fillStyle='#e9e2d6';
    ctx.fillRect(-7,-2.2,12,4.4);
    ctx.fillStyle='#ff6a2a';
    ctx.beginPath();ctx.moveTo(5,-2.2);ctx.lineTo(10,0);ctx.lineTo(5,2.2);ctx.closePath();ctx.fill();
    ctx.fillStyle='#b8431c';
    ctx.fillRect(-8,-4.5,3,3);ctx.fillRect(-8,1.5,3,3);
    ctx.restore();
  }
}

function drawBombs(){
  for(const b of S.bombs){
    if(b.t<b.delay)continue;
    fxGlow(b.x,b.y,12,'255,205,90',0.4);
    ctx.save();
    ctx.translate(b.x,b.y);
    ctx.fillStyle='#2a2418';
    ctx.strokeStyle='#ffcd5a';
    ctx.lineWidth=1.2;
    ctx.beginPath();ctx.ellipse(0,0,3.6,6.5,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#ffcd5a';
    ctx.fillRect(-3.4,-9,6.8,3);
    ctx.fillStyle='#ff5a3a';
    ctx.fillRect(-1,5,2,2);
    ctx.restore();
  }
}

function drawWeaponBadge(){
  if(!S.weapon)return;
  const w=WEAPONS[S.weapon];
  const shots=Math.max(0,S.weaponShots||0);
  const frac=shots/w.shots;
  const x=16,y=16,bw=132,bh=24;
  const warn=shots===1&&Math.floor(S.tick/250)%2===0;
  ctx.save();
  ctx.fillStyle='rgba(6,12,10,0.82)';
  ctx.fillRect(x,y,bw,bh);
  ctx.strokeStyle='rgba('+w.rgb+','+(warn?0.35:0.8)+')';
  ctx.lineWidth=1;
  ctx.strokeRect(x+0.5,y+0.5,bw-1,bh-1);
  ctx.fillStyle='rgba('+w.rgb+',0.9)';
  ctx.fillRect(x+4,y+bh-5,(bw-8)*frac,2);
  ctx.fillStyle='rgba('+w.rgb+','+(warn?0.5:1)+')';
  ctx.font='10px '+FX_HUD;
  ctx.textAlign='left';
  ctx.textBaseline='middle';
  ctx.fillText(w.name,x+7,y+10);
  ctx.textAlign='right';
  ctx.fillText(shots+(shots===1?' SHOT':' SHOTS'),x+bw-6,y+10);
  ctx.restore();
}

function drawWeapons(bodies3d){
  for(const p of S.pickups)drawPickupIcon(p);
  drawBeams();
  if(!bodies3d){drawPlayerMissiles();drawBombs();}
  drawWeaponBadge();
}

/* 3D backdrop (Level 1): city skyline, reactor, data-centre racks and GPU stations, drawn with three.js.
   Purely visual: everything sits where the 2D version drew it, so hit areas are unchanged. The camera's
   off-axis projection keeps the front plane (z=0) pinned to the 2D layout while the skyline behind
   drifts with a little parallax. Falls back to the 2D drawing if three.js or WebGL is unavailable.
   three.js is the same cdnjs file the site's hero warhead uses.

   Built for phones:
   - The WebGL canvas is its own layer UNDER the (now transparent) 2D game canvas. One render per frame,
     no copying pixels between canvases. The sky is a CSS background image on that layer, so the browser
     composites it for free instead of repainting it every frame.
   - The city is merged into a few big meshes (one draw call per material, not six per building). The
     front row stays one mesh too; a hit building is re-posed by rewriting just its vertices, and a
     vertex colour darkens it (the shader is patched so the colour also dims the window glow).
   - Racks, GPU stations, warning lights and debris are GPU-instanced: one draw call per part, any count.
   - Every shader is compiled while the scene is built, and the light count never changes, so the reactor
     coming online or the nuke going off never stalls a frame compiling a new shader.
   - Adaptive quality: the frame time is watched while playing; if the phone can't hold ~45fps for two
     seconds, resolution and detail step down (four tiers). Phones start one tier down, low-memory or
     low-core phones two. No antialiasing on high-density phone screens (the pixels are already tiny). */
const BD3_URL='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
const BD3_TIERS=[
  {pr:1.5,dpr2d:2,edges:true,rows:3,debris:10},
  {pr:1.25,dpr2d:1.75,edges:true,rows:3,debris:8},
  {pr:1,dpr2d:1.5,edges:false,rows:2,debris:6},
  {pr:0.8,dpr2d:1.25,edges:false,rows:1,debris:4}
];
var bd3Q=null; // quality state; a var so resize() can safely read it before this part has run
const bd3={state:'idle',scene:null,cam:null,W:0,H:0,d:0,t:0,flick:[],beacons:[],front:[],debris:[],reactor:null,nextFlick:0,
  layer:false,skyKey:'',skyUrl:'',shakeX:0,shakeY:0,actorsOn:false,rows:[],v2:null,frontMesh:null,edges:null,rackXs:[],
  reduce:!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)};
bd3QInit();

function bd3QInit(){
  const mm=function(q){try{return window.matchMedia(q).matches;}catch(e){return false;}};
  const coarse=mm('(pointer: coarse)');
  const mem=navigator.deviceMemory||4,cores=navigator.hardwareConcurrency||4;
  let tier=coarse?1:0;
  if(coarse&&(mem<=3||cores<=4))tier=2;
  bd3Q={tier:tier,start:tier,ema:16.7,jit:0,slow:0,fast:0,last:0,warm:0,lastFrame:-1e9,coarse:coarse};
}
function bd3Tier(){return BD3_TIERS[bd3Q.tier];}
/* 2D canvas resolution: the 3D layer's tier when it is running, otherwise the original (up to 2x). */
function bd3Dpr2d(){const dpr=window.devicePixelRatio||1;return Math.min(dpr,bd3Q&&bd3&&bd3.layer?BD3_TIERS[bd3Q.tier].dpr2d:2);}
function bd3Set2dRes(){
  const dpr=bd3Dpr2d(),w=Math.max(320,Math.floor(W*dpr)),h=Math.max(380,Math.floor(H*dpr));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  ctx.setTransform(dpr,0,0,dpr,0,0);
}

/* Called once per drawn frame while running. Steps quality down if frames stay slow, back up if they
   stay quick. A steady 30fps is treated as a refresh cap (iPhone Low Power Mode, battery savers), not as
   a slow phone: real overload shows up as uneven frame times. */
function bd3QMeasure(ts){
  const q=bd3Q,dt=ts-q.last;q.last=ts;
  if(!bd3.layer||S.paused||S.over||dt<=0||dt>250){q.warm=ts;q.slow=0;q.fast=0;return;}
  if(ts-q.warm<2500)return; // ignore the first moments after start, pauses and resizes
  q.ema+=(dt-q.ema)*0.08;
  q.jit+=(Math.abs(dt-q.ema)-q.jit)*0.08;
  const capped=q.ema>29&&q.ema<36&&q.jit<2.5;
  if(q.ema>21&&!capped)q.slow+=dt;else q.slow=Math.max(0,q.slow-dt);
  if(q.ema<17.5)q.fast+=dt;else q.fast=0;
  if(q.slow>2000&&q.tier<BD3_TIERS.length-1){q.tier++;q.slow=0;q.fast=0;q.ema=16.7;q.warm=ts;bd3ApplyTier();}
  else if(q.fast>10000&&q.tier>q.start){q.tier--;q.fast=0;q.warm=ts;bd3ApplyTier();}
}
function bd3ApplyTier(){
  const t=bd3Tier();
  if(bd3.edges)bd3.edges.visible=t.edges;
  for(let i=0;i<bd3.rows.length;i++)bd3.rows[i].visible=i<t.rows;
  bd3Set2dRes();
  bd3.skyKey='';
}

function bd3Load(){
  if(bd3.state!=='idle')return;
  if(window.THREE){bd3.state='ready';return;}
  bd3.state='loading';
  const s=document.createElement('script');
  s.src=BD3_URL;s.async=true;
  s.onload=function(){bd3.state=window.THREE?'ready':'failed';if(!S.running){try{draw();}catch(e){}}};
  s.onerror=function(){bd3.state='failed';};
  document.head.appendChild(s);
}

function bd3Rand(seed){let a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}

/* One renderer for the whole page: the game can be opened many times, and browsers cap WebGL contexts. */
function bd3Renderer(){
  const T=window.THREE;
  let r=window.__LLM2WMD_BD3R;
  if(r&&r.getContext().isContextLost())return null;
  if(!r){
    const aa=!(bd3Q.coarse&&(window.devicePixelRatio||1)>=2);
    try{r=new T.WebGLRenderer({antialias:aa,alpha:true,stencil:false,powerPreference:'high-performance'});}catch(e){return null;}
    r.setClearColor(0x000000,0);
    window.__LLM2WMD_BD3R=r;
  }
  return r;
}

/* Put the WebGL canvas in this game's frame, under the 2D canvas. */
function bd3Mount(r){
  const el=r.domElement,wrap=canvas.parentNode;
  if(!wrap)return;
  if(el.parentNode!==wrap){wrap.insertBefore(el,canvas);bd3.skyKey='';}
  if(!bd3.layer){
    el.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;display:block;background:#02060a no-repeat 0 0/100% 100%;';
    canvas.style.position='relative';
    canvas.style.background='transparent'; // the game canvas's own CSS background would hide the layer
    bd3.layer=true;bd3.skyKey='';
    bd3Set2dRes();
  }
}
function bd3Fail(e){
  bd3.state='failed';
  if(bd3.layer){const r=window.__LLM2WMD_BD3R;if(r)r.domElement.style.display='none';canvas.style.background='';bd3.layer=false;bd3Set2dRes();}
  if(e&&window.console)console.warn('3D backdrop off:',e);
}
/* The sky (gradient, grid, scanlines) as a CSS background on the 3D layer: encoded once per size, off the main loop. */
function bd3Sky(r){
  const key=W+'x'+H+'@'+bd3Dpr2d();
  if(bd3.skyKey===key)return;
  bd3.skyKey=key;
  const c=fxBackground();
  if(!c.toBlob){r.domElement.style.backgroundImage='url('+c.toDataURL()+')';return;}
  c.toBlob(function(b){
    if(!b||bd3.skyKey!==key)return;
    const u=URL.createObjectURL(b);
    r.domElement.style.backgroundImage='url('+u+')';
    if(bd3.skyUrl)URL.revokeObjectURL(bd3.skyUrl);
    bd3.skyUrl=u;
  });
}

function bd3Canvas(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);return c;}

/* Window grid: dark wall, some lit windows (phosphor green, a few sodium orange). Used as map and glow map. */
function bd3WindowTex(T){
  const rnd=bd3Rand(11);
  const t=new T.CanvasTexture(bd3Canvas(256,256,function(g){
    g.fillStyle='#0b170e';g.fillRect(0,0,256,256);
    for(let row=0;row<8;row++)for(let col=0;col<8;col++){
      const x=col*32+9,y=row*32+7,v=rnd();
      g.fillStyle=v<0.42?(v<0.07?'#ffb85a':'#5fd070'):(v<0.5?'#1f3a24':'#060c08');
      g.fillRect(x,y,14,18);
      if(v<0.42){g.fillStyle='rgba(255,255,255,0.25)';g.fillRect(x,y,14,3);}
    }
  }));
  t.wrapS=t.wrapT=T.RepeatWrapping;
  return t;
}

function bd3GridTex(T){
  const t=new T.CanvasTexture(bd3Canvas(128,128,function(g){
    g.fillStyle='#050d07';g.fillRect(0,0,128,128);
    g.fillStyle='rgba(80,190,95,0.55)';g.fillRect(0,0,128,2);g.fillRect(0,0,2,128);
    g.fillStyle='rgba(80,190,95,0.18)';g.fillRect(0,64,128,1);g.fillRect(64,0,1,128);
  }));
  t.wrapS=t.wrapT=T.RepeatWrapping;
  return t;
}

function bd3CircuitTex(T){
  const rnd=bd3Rand(7);
  const t=new T.CanvasTexture(bd3Canvas(512,64,function(g){
    g.fillStyle='#120a04';g.fillRect(0,0,512,64);
    for(let i=0;i<70;i++){
      const x=rnd()*512,y=rnd()*64,len=12+rnd()*70,hot=rnd()>0.85;
      g.strokeStyle=hot?'rgba(255,90,80,.95)':'rgba(255,190,90,'+(0.4+rnd()*0.6)+')';
      g.lineWidth=rnd()>0.7?2:1;
      g.beginPath();g.moveTo(x,y);g.lineTo(x+len,y);g.lineTo(x+len+6,y+(rnd()>0.5?6:-6));g.stroke();
    }
    for(let d=0;d<4;d++){g.fillStyle='#ffcf7a';g.fillRect(56+d*128,22,16,20);}
  }));
  t.wrapS=T.RepeatWrapping;
  return t;
}

function bd3RackTex(T){
  return new T.CanvasTexture(bd3Canvas(140,68,function(g){
    const gr=g.createLinearGradient(0,0,0,68);gr.addColorStop(0,'#3a2a14');gr.addColorStop(1,'#1c130a');
    g.fillStyle=gr;g.fillRect(0,0,140,68);
    g.strokeStyle='rgba(255,159,45,0.9)';g.lineWidth=2.4;g.strokeRect(1.5,1.5,137,65);
    for(let r=0;r<4;r++){g.fillStyle='#0a0d12';g.fillRect(10,10+r*14,104,8);g.fillStyle='rgba(255,159,45,0.35)';g.fillRect(10,10+r*14,104,1);}
  }));
}

/* Box whose UVs repeat the texture every `cell` world units, so windows stay one size on every building. */
function bd3Box(T,w,h,dp,cell){
  const g=new T.BoxGeometry(w,h,dp);
  const uv=g.attributes.uv,fw=[dp,dp,w,w,w,w],fh=[h,h,dp,dp,h,h];
  for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;uv.setXY(i,uv.getX(i)*fw[f]/cell,uv.getY(i)*fh[f]/cell);}
  uv.needsUpdate=true;
  return g;
}

/* Merge small static parts into one geometry: [[geometry, matrix], ...] -> one non-indexed geometry. */
function bd3Merge(T,list){
  const gs=list.map(function(p){const c=p[0].index?p[0].toNonIndexed():p[0].clone();c.applyMatrix4(p[1]);return c;});
  const out=new T.BufferGeometry();
  for(const name of['position','normal','uv']){
    if(!gs.every(function(g){return g.attributes[name];}))continue;
    const size=gs[0].attributes[name].itemSize;
    let n=0;for(const g of gs)n+=g.attributes[name].array.length;
    const arr=new Float32Array(n);let o=0;
    for(const g of gs){arr.set(g.attributes[name].array,o);o+=g.attributes[name].array.length;}
    out.setAttribute(name,new T.BufferAttribute(arr,size));
  }
  for(const g of gs)g.dispose();
  return out;
}
function bd3Mat4(T,x,y,z,rx,ry,rz,sx,sy,sz){
  const o=new T.Object3D();o.position.set(x||0,y||0,z||0);o.rotation.set(rx||0,ry||0,rz||0);o.scale.set(sx||1,sy||1,sz||1);o.updateMatrix();return o.matrix;
}

/* Lets a vertex/instance colour dim the emissive glow too (three only multiplies the lit colour). */
function bd3TintEmissive(m){
  m.onBeforeCompile=function(sh){sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n#if defined(USE_COLOR)||defined(USE_INSTANCING_COLOR)\ntotalEmissiveRadiance*=vColor;\n#endif');};
  return m;
}

/* A row of buildings merged into one mesh: one group (draw call) per wall material plus one for roofs.
   list items: {x,y,z,w,h,dp,mi} (centre). Returns the mesh; with keep, each item gets its vertex block. */
function bd3City(T,list,mats,roof,keep){
  const nb=list.length,pos=new Float32Array(nb*72),nor=new Float32Array(nb*72),uv=new Float32Array(nb*48);
  const groups=mats.map(function(){return[];});groups.push([]);
  for(let i=0;i<nb;i++){
    const b=list[i],g=bd3Box(T,b.w,b.h,b.dp,64);
    const p=g.attributes.position.array,n=g.attributes.normal.array,ix=g.index.array;
    for(let k=0;k<24;k++){pos[i*72+k*3]=p[k*3]+b.x;pos[i*72+k*3+1]=p[k*3+1]+b.y;pos[i*72+k*3+2]=p[k*3+2]+b.z;}
    nor.set(n,i*72);uv.set(g.attributes.uv.array,i*48);
    for(let f=0;f<6;f++){const dst=(f===2||f===3)?groups[mats.length]:groups[b.mi];for(let k=0;k<6;k++)dst.push(ix[f*6+k]+i*24);}
    if(keep){b.lp=p.slice();b.ln=n.slice();b.vi=i*24;}
    g.dispose();
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.BufferAttribute(nor,3));
  geo.setAttribute('uv',new T.BufferAttribute(uv,2));
  if(keep){const col=new Float32Array(nb*72);col.fill(1);geo.setAttribute('color',new T.BufferAttribute(col,3));}
  const idx=[];let start=0;
  groups.forEach(function(gr,mi){if(gr.length){geo.addGroup(start,gr.length,mi);for(const v of gr)idx.push(v);start+=gr.length;}});
  geo.setIndex(idx);
  geo.computeBoundingSphere();
  return new T.Mesh(geo,mats.concat([roof]));
}

function bd3Dispose(){
  if(!bd3.scene)return;
  const seen=new Set();
  bd3.scene.traverse(function(o){
    if(o.geometry&&!seen.has(o.geometry)){seen.add(o.geometry);o.geometry.dispose();}
    if(o.isInstancedMesh)o.dispose();
    const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];
    for(const m of ms){if(seen.has(m))continue;seen.add(m);if(m.map)m.map.dispose();if(m.emissiveMap&&m.emissiveMap!==m.map)m.emissiveMap.dispose();m.dispose();}
  });
  bd3.scene=null;
}

/* An instanced part: one draw call for every copy. */
function bd3Inst(T,scene,geo,mat,cap,colored){
  const im=new T.InstancedMesh(geo,mat,cap);
  im.frustumCulled=false;im.count=0;
  im.instanceMatrix.setUsage(T.DynamicDrawUsage);
  if(colored){const c=new T.Color(1,1,1);for(let i=0;i<cap;i++)im.setColorAt(i,c);}
  scene.add(im);
  return im;
}

function bd3Build(r){
  const T=window.THREE;
  bd3Dispose();
  const scene=new T.Scene();
  scene.matrixAutoUpdate=false;
  const fov=40,d=(H/2)/Math.tan(fov*Math.PI/360);
  const cam=new T.PerspectiveCamera(fov,W/H,10,d+3000);
  bd3.scene=scene;bd3.cam=cam;bd3.d=d;bd3.W=W;bd3.H=H;
  bd3.flick=[];bd3.beacons=[];bd3.front=[];bd3.debris=[];bd3.rows=[];
  bd3.dummy=new T.Object3D();bd3.col=new T.Color();bd3.v2=new T.Vector2();
  scene.fog=new T.Fog(0x041009,d+60,d+1250);
  scene.add(new T.AmbientLight(0x5f8a68,0.85));
  const moon=new T.DirectionalLight(0xa8dcff,0.5);moon.position.set(-0.5,1,0.7);scene.add(moon);
  const X=function(x){return x-W/2;},Y=function(y){return H/2-y;},GY=-H/2;

  // Ground: a phosphor grid receding into the fog.
  const gt=bd3GridTex(T);gt.repeat.set(W*5/64,2600/64);
  const ground=new T.Mesh(new T.PlaneGeometry(W*5,2600),new T.MeshLambertMaterial({color:0x0b1a0e,emissive:0xffffff,emissiveMap:gt,emissiveIntensity:0.35}));
  ground.rotation.x=-Math.PI/2;ground.position.set(0,GY,-1250);scene.add(ground);

  // City. Each layer shares four window materials; flickering one dims scattered buildings at once.
  const win=bd3WindowTex(T);
  const roof=new T.MeshLambertMaterial({color:0x0e1d11});
  const layerMats=function(base,tint,vc){
    const out=[];
    for(let i=0;i<4;i++){
      const m=new T.MeshLambertMaterial({color:tint,map:win,emissive:0xffffff,emissiveMap:win,emissiveIntensity:base*(0.75+i*0.12),vertexColors:!!vc});
      if(vc)bd3TintEmissive(m);
      out.push(m);bd3.flick.push({m:m,base:m.emissiveIntensity,cur:m.emissiveIntensity});
    }
    return out;
  };
  // Front row: the same block pattern the 2D city used, tiled across any width; plus the darker row just behind.
  const blocks=[[0,32,26],[32,18,22],[58,36,18],[80,22,22],[106,40,16],[126,23,22],[154,30,28],[188,18,20],[212,30,22],[238,36,20],[264,24,26],[296,32,18],[318,16,20],[342,28,22],[366,23,26],[396,34,18],[418,22,20],[442,30,28],[474,24,24],[504,34,22],[532,18,24],[560,26,20]];
  const frontMats=layerMats(0.8,0x9ab8a0,true),backMats=layerMats(0.5,0x7f9c86,false);
  const rf=bd3Rand(5),front=[],back=[];
  for(let off=-1168;off<W+1168;off+=1168){
    for(const[x0,h0,w0]of blocks){
      const x=x0*2+off,w=w0*2,h=h0*2;
      if(x+w<-200||x>W+200)continue;
      const bh=h*1.35,bdp=30+rf()*30;
      back.push({x:X(x+14+w/2),y:GY+bh/2,z:-46-bdp/2,w:w,h:bh,dp:bdp,mi:Math.floor(rf()*4)});
      const dp=26+rf()*24;
      front.push({x:X(x+w/2),y:GY+h/2,z:-dp/2,w:w,h:h,dp:dp,mi:Math.floor(rf()*4),cx:x+w/2,wx:X(x+w/2),y0:GY+h/2,dmg:0,tm:0,dir:1,sink:0,rz:0});
    }
  }
  scene.add(bd3City(T,back,backMats,roof,false));
  const fm=bd3City(T,front,frontMats,roof,true);scene.add(fm);
  bd3.frontMesh=fm;bd3.front=front;
  // Phosphor outlines on the front row: one line mesh, re-posed with the buildings.
  const eLocal=[];
  for(const b of front){const g=new T.EdgesGeometry(new T.BoxGeometry(b.w,b.h,b.dp));b.le=g.attributes.position.array.slice();b.ei=eLocal.length/3;for(const v of b.le)eLocal.push(v);g.dispose();}
  const eg=new T.BufferGeometry();eg.setAttribute('position',new T.BufferAttribute(new Float32Array(eLocal.length),3));
  bd3.edges=new T.LineSegments(eg,new T.LineBasicMaterial({color:0x82eb8c,transparent:true,opacity:0.28}));
  bd3.edges.frustumCulled=false;scene.add(bd3.edges);
  for(const b of front)bd3Pose(b);
  fm.geometry.computeBoundingSphere();

  // Skyline rows further back, taller, fading into the fog: one merged mesh per row. Wide enough for the edges in perspective.
  const rowDefs=[{D:260,hMin:0.10,hMax:0.24,b:0.42,tint:0x5a7660},{D:620,hMin:0.14,hMax:0.36,b:0.30,tint:0x4a6450},{D:1100,hMin:0.20,hMax:0.55,b:0.22,tint:0x3c5442}];
  const rs=bd3Rand(23),tall=[];
  for(const row of rowDefs){
    const mats=layerMats(row.b,row.tint,false),list=[];
    const half=(W/2+120)*(d+row.D)/d;
    for(let x=-half;x<half;){
      const w=34+rs()*80,h=H*(row.hMin+Math.pow(rs(),1.8)*(row.hMax-row.hMin)),dp=40+rs()*80;
      list.push({x:x+w/2,y:GY+h/2,z:-row.D-dp/2,w:w,h:h,dp:dp,mi:Math.floor(rs()*4)});
      tall.push({x:x+w/2,z:-row.D-dp/2,h:h});
      x+=w+rs()*26;
    }
    const m=bd3City(T,list,mats,roof,false);scene.add(m);bd3.rows.push(m);
  }
  // Red aircraft-warning lights on the tallest towers (instanced).
  tall.sort(function(a,b){return b.h-a.h;});
  bd3.beaconIM=bd3Inst(T,scene,new T.BoxGeometry(5,5,5),new T.MeshBasicMaterial({color:0xff3b30,fog:false}),8,false);
  for(let i=0;i<Math.min(8,tall.length);i++)bd3.beacons.push({x:tall[i].x,y:GY+tall[i].h+4,z:tall[i].z,p:i*1.7,row:tall[i].z<-900?2:(tall[i].z<-500?1:0)});

  // Debris (instanced pool).
  bd3.debrisIM=bd3Inst(T,scene,new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial({color:0x2c3a2f,emissive:0x0c140e}),40,false);
  for(let i=0;i<40;i++)bd3.debris.push({x:0,y:0,z:0,vx:0,vy:0,vr:0,rx:0,rz:0,sx:1,sy:1,life:0});

  // Reactor: on a support tower, glass containment with a turning circuit band, a pulsing core, two rings.
  const core=getReactorPosition();
  const re=new T.Group();re.position.set(X(core.x),Y(core.y),-30);re.visible=false;scene.add(re);
  const bronze=new T.MeshLambertMaterial({color:0x4a3418,emissive:0x2a1606});
  const tower=new T.Mesh(new T.BoxGeometry(26,Y(core.y+8)-GY,26),new T.MeshLambertMaterial({color:0x1a140c}));
  tower.position.set(0,(GY-Y(core.y+8))/2-8,0);re.add(tower);
  const ped=new T.Mesh(bd3Merge(T,[[new T.BoxGeometry(74,12,52),bd3Mat4(T,0,-2,0)],[new T.CylinderGeometry(25,25,4,32),bd3Mat4(T,0,44,0)],[new T.CylinderGeometry(25,25,4,32),bd3Mat4(T,0,5,0)]]),bronze);re.add(ped);
  const bright=new T.MeshBasicMaterial({color:0xffb347});
  const trim=new T.Mesh(new T.BoxGeometry(76,2,54),bright);trim.position.set(0,4.5,0);re.add(trim);
  const glass=new T.Mesh(new T.CylinderGeometry(22,22,38,32,1,true),new T.MeshBasicMaterial({color:0xffb060,transparent:true,opacity:0.10,side:T.DoubleSide,depthWrite:false}));
  glass.position.set(0,24,0);re.add(glass);
  const ct=bd3CircuitTex(T);ct.repeat.set(2,1);
  const band=new T.Mesh(new T.CylinderGeometry(22.6,22.6,8,32,1,true),new T.MeshBasicMaterial({map:ct,transparent:true,opacity:0.9,side:T.DoubleSide}));
  band.position.set(0,12,0);re.add(band);
  const coreM=new T.Mesh(new T.IcosahedronGeometry(9,1),new T.MeshBasicMaterial({color:0xfff2d0}));coreM.position.set(0,18,0);re.add(coreM);
  const ringMat=new T.MeshBasicMaterial({color:0xffa640});
  const ring1=new T.Mesh(new T.TorusGeometry(16,1.1,6,40),ringMat);ring1.position.copy(coreM.position);re.add(ring1);
  const ring2=new T.Mesh(new T.TorusGeometry(13,0.9,6,40),ringMat);ring2.position.copy(coreM.position);re.add(ring2);
  // Lights live at the scene root and are never removed, so shaders never need recompiling mid-game.
  const glow=new T.PointLight(0xffa040,0,420);scene.add(glow);
  bd3.reactor={g:re,core:coreM,band:band,r1:ring1,r2:ring2,light:glow};

  // Data-centre racks (up to 6), instanced: body (front face textured), legs, status LEDs.
  const rackFront=bd3RackTex(T);
  const rackGeo=new T.BoxGeometry(70,34,44);rackGeo.clearGroups();rackGeo.addGroup(0,24,1);rackGeo.addGroup(24,6,0);rackGeo.addGroup(30,6,1);
  bd3.rackIM=bd3Inst(T,scene,rackGeo,[new T.MeshLambertMaterial({map:rackFront,emissive:0xffffff,emissiveMap:rackFront,emissiveIntensity:0.35}),new T.MeshLambertMaterial({color:0x2a1d0e,emissive:0x140a02})],6,false);
  bd3.legIM=bd3Inst(T,scene,bd3Merge(T,[[new T.BoxGeometry(4,68,4),bd3Mat4(T,8,-68,-22)],[new T.BoxGeometry(4,68,4),bd3Mat4(T,62,-68,-22)]]),new T.MeshLambertMaterial({color:0x17110a}),6,false);
  bd3.ledIM=bd3Inst(T,scene,new T.BoxGeometry(3,4,2),new T.MeshBasicMaterial({color:0xffffff}),24,true);

  // GPU stations (up to 18), instanced: card, cyan strip, heatsink, spinning fan.
  const cyan=new T.MeshBasicMaterial({color:0x5fd8ff});
  bd3.cardIM=bd3Inst(T,scene,new T.BoxGeometry(22,8,14),new T.MeshLambertMaterial({color:0x1a2c36,emissive:0x061820}),18,false);
  bd3.stripIM=bd3Inst(T,scene,new T.BoxGeometry(22.4,1.2,14.4),cyan,18,false);
  bd3.sinkIM=bd3Inst(T,scene,new T.BoxGeometry(12,4,10),new T.MeshLambertMaterial({color:0x7be3ff,emissive:0x1d6c8c}),18,false);
  const fanParts=[[new T.TorusGeometry(3,0.5,4,12),bd3Mat4(T)]];
  for(let k=0;k<3;k++)fanParts.push([new T.BoxGeometry(5.4,1.1,0.4),bd3Mat4(T,0,0,0,0,0,k*Math.PI/3)]);
  bd3.fanIM=bd3Inst(T,scene,bd3Merge(T,fanParts),cyan,18,false);

  bd3NukeBuild(T,scene);
  bd3aBuild();
  // Compile every shader now (hidden parts included), not in the middle of play.
  cam.updateProjectionMatrix();
  try{r.compile(scene,cam);if(bd3a.scene)r.compile(bd3a.scene,cam);}catch(e){}
  bd3ApplyTier();
}

/* Write one front-row building's vertices (and outline) at its current sink/tilt, and its colour. */
function bd3Pose(f){
  const geo=bd3.frontMesh.geometry,P=geo.attributes.position.array,N=geo.attributes.normal.array,C=geo.attributes.color.array;
  const c=Math.cos(f.rz),s=Math.sin(f.rz),cx=f.wx,cy=f.y0-f.sink,cz=f.z;
  for(let k=0;k<24;k++){
    const lx=f.lp[k*3],ly=f.lp[k*3+1],lz=f.lp[k*3+2],o=(f.vi+k)*3;
    P[o]=lx*c-ly*s+cx;P[o+1]=lx*s+ly*c+cy;P[o+2]=lz+cz;
    const nx=f.ln[k*3],ny=f.ln[k*3+1];N[o]=nx*c-ny*s;N[o+1]=nx*s+ny*c;
    const ruin=f.dmg?1:0;C[o]=ruin?0.55:1;C[o+1]=ruin?0.32:1;C[o+2]=ruin?0.22:1;
  }
  geo.attributes.position.needsUpdate=true;geo.attributes.normal.needsUpdate=true;geo.attributes.color.needsUpdate=true;
  const E=bd3.edges.geometry.attributes.position.array;
  for(let k=0;k<f.le.length/3;k++){
    const lx=f.le[k*3],ly=f.le[k*3+1],lz=f.le[k*3+2],o=(f.ei+k)*3;
    E[o]=lx*c-ly*s+cx;E[o+1]=lx*s+ly*c+cy;E[o+2]=lz+cz;
  }
  bd3.edges.geometry.attributes.position.needsUpdate=true;
}

function bd3Debris(f,count){
  let n=0;
  count=Math.min(count,bd3Tier().debris);
  for(const d of bd3.debris){
    if(d.life>0)continue;
    const sz=2+Math.random()*4;
    d.sx=sz;d.sy=sz*(0.6+Math.random());
    d.x=f.wx+(Math.random()-0.5)*f.w;d.y=-H/2+f.h*(0.6+Math.random()*0.4);d.z=4+Math.random()*10;
    d.vx=(Math.random()-0.5)*0.16+(f.nuked?f.dir*0.12:0);d.vy=0.06+Math.random()*0.14;d.vr=(Math.random()-0.5)*0.02;d.rx=0;d.rz=0;d.life=1;
    if(++n>=count)break;
  }
}

/* City impacts: the nearest front building sinks and tilts, goes dark and sheds debris,
   then is quietly rebuilt. Impacts are the explosions the game places at ground level. */
function bd3Ruins(dt){
  for(const e of S.explosions){
    if(e.bd3seen)continue;
    e.bd3seen=1;
    if(e.y<H-45)continue;
    let best=null,bd=1e9;
    for(const f of bd3.front){const dd=Math.abs(f.cx-e.x);if(dd<bd){bd=dd;best=f;}}
    if(!best||bd>80)continue;
    if(best.dmg===0)best.dir=Math.random()<0.5?-1:1;
    best.dmg=1;best.tm=0;
    bd3Debris(best,10);
  }
  for(const f of bd3.front){
    if(!f.dmg)continue;
    f.tm+=dt;
    // 0-450ms collapse, hold to 7s, rebuild over 2.5s. Nuked buildings stay down.
    let k=f.tm<450?f.tm/450:(f.tm<7000||f.nuked?1:Math.max(0,1-(f.tm-7000)/2500));
    k=k*k*(3-2*k);
    f.sink=f.h*(f.nuked?0.62:0.42)*k;f.rz=f.dir*(f.nuked?0.38:0.13)*k;
    if(!f.nuked&&f.tm>=9500){f.dmg=0;f.sink=0;f.rz=0;}
    if(dt>0||f.tm===0)bd3Pose(f);
  }
  const im=bd3.debrisIM,dm=bd3.dummy;let n=0;
  for(const d of bd3.debris){
    if(d.life<=0)continue;
    d.vy-=0.0006*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.rx+=d.vr*dt;d.rz+=d.vr*dt*0.7;
    if(d.y<-H/2){d.life=0;continue;}
    dm.position.set(d.x,d.y,d.z);dm.rotation.set(d.rx,0,d.rz);dm.scale.set(d.sx,d.sy,d.sx);dm.updateMatrix();
    im.setMatrixAt(n++,dm.matrix);
  }
  im.count=n;if(n)im.instanceMatrix.needsUpdate=true;
}

function bd3Place(im,i,x,y,z,rz){const dm=bd3.dummy;dm.position.set(x,y,z);dm.rotation.set(0,0,rz||0);dm.scale.set(1,1,1);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);}

/* Renders the 3D layer. Returns true if it drew (so the 2D versions are skipped). */
function bd3Draw(frameDt){
  if(bd3.state==='idle'||bd3.state==='loading'){bd3Load();if(bd3.state!=='ready')return false;}
  if(bd3.state!=='ready'||!W||!H)return false;
  const r=bd3Renderer();
  if(!r){bd3Fail();return false;}
  const dark=bd3CineBlackout();
  try{
    bd3Mount(r);
    if(!bd3.scene||bd3.W!==W||bd3.H!==H)bd3Build(r);
    const pr=Math.min(window.devicePixelRatio||1,bd3Tier().pr);
    if(r.getPixelRatio()!==pr)r.setPixelRatio(pr);
    r.getSize(bd3.v2);
    if(bd3.v2.x!==W||bd3.v2.y!==H)r.setSize(W,H,false);
    bd3Sky(r);
    bd3.t+=frameDt||0;
    const t=bd3.t,cam=bd3.cam;
    // Camera drift: off-axis, so the front plane stays put and only the skyline moves.
    const sx=bd3.reduce?0:Math.sin(t*0.00011)*Math.min(46,W*0.035);
    const cy=H*0.06+(bd3.reduce?0:Math.sin(t*0.00007)*8);
    bd3CineCamera(cam,sx,cy);
    // Window flicker, scaled by the cinematic boost (wave surge, nuke blackout).
    if(t>=bd3.nextFlick){
      const f=bd3.flick[Math.floor(Math.random()*bd3.flick.length)];
      if(f)f.cur=f.base*(0.55+Math.random()*0.65);
      bd3.nextFlick=t+(bd3.reduce?2400:500+Math.random()*900);
    }
    const boost=bd3CineWindowBoost();
    for(const f of bd3.flick)f.m.emissiveIntensity=f.cur*boost;
    let nb=0;const rows=bd3Tier().rows;
    for(const b of bd3.beacons)if(!dark&&b.row<rows&&Math.sin(t*0.0035+b.p)>0.55)bd3Place(bd3.beaconIM,nb++,b.x,b.y,b.z);
    bd3.beaconIM.count=nb;bd3.beaconIM.instanceMatrix.needsUpdate=true;
    bd3Ruins(frameDt||0);
    bd3CineUpdate();
    // Reactor.
    const rc=bd3.reactor;
    rc.g.visible=!!S.reactorBuilt;
    const rise=bd3CineReactor(frameDt);
    if(S.reactorBuilt){
      const core=getReactorPosition();
      rc.g.position.x=core.x-W/2;
      rc.g.position.y=H/2-core.y+rise.y;
      const pulse=0.75+(Math.sin(S.tick*0.008)+1)*0.12,sp=rise.spin;
      rc.core.scale.setScalar(0.9+pulse*0.2);
      rc.core.rotation.y=sp*0.0012;rc.core.rotation.x=sp*0.0007;
      rc.band.rotation.y=sp*0.0006;
      rc.r1.rotation.set(Math.PI/2.4,sp*0.0013,0);
      rc.r2.rotation.set(sp*0.0017,Math.PI/3,0);
      rc.light.position.set(rc.g.position.x,rc.g.position.y+18,-22);
      rc.light.intensity=(1.0+pulse*0.5)*rise.burst;
    }else rc.light.intensity=0;
    // Racks: same places as the 2D version.
    const xs=bd3.rackXs;xs.length=0;
    if(!dark){
      if(!S.reactorBuilt){for(let i=0;i<Math.min(S.dcs,6);i++)xs.push(W-78-i*84);}
      else{xs.push(W*0.14-35,W*0.30-35,W*0.62-35,W*0.78-35);}
    }
    const ry=H/2-(H-102),col=bd3.col;
    for(let i=0;i<xs.length;i++){
      const x=xs[i]-W/2;
      bd3Place(bd3.rackIM,i,x+35,ry-17,-22);
      bd3Place(bd3.legIM,i,x,ry,0);
      for(let k=0;k<4;k++){
        const on=Math.sin(S.tick*0.005+k*1.9+xs[i])>-0.35;
        bd3Place(bd3.ledIM,i*4+k,x+61.5,ry-(6+k*7+2),1);
        bd3.ledIM.setColorAt(i*4+k,col.setHex(on?(k%2?0x7dffb2:0xffb347):0x3a2a14));
      }
    }
    bd3.rackIM.count=bd3.legIM.count=xs.length;bd3.ledIM.count=xs.length*4;
    bd3.rackIM.instanceMatrix.needsUpdate=bd3.legIM.instanceMatrix.needsUpdate=bd3.ledIM.instanceMatrix.needsUpdate=true;
    if(bd3.ledIM.instanceColor)bd3.ledIM.instanceColor.needsUpdate=true;
    // GPU stations.
    const st=S.gpuStations||[],ng=dark?0:Math.min(18,st.length),gy=H/2-(H-51);
    for(let i=0;i<ng;i++){
      const x=st[i].x-W/2;
      bd3Place(bd3.cardIM,i,x,gy+4,-7);bd3Place(bd3.stripIM,i,x,gy+7.6,-7);bd3Place(bd3.sinkIM,i,x,gy+10,-7);bd3Place(bd3.fanIM,i,x,gy+4,0.4,-t*0.02);
    }
    for(const im of[bd3.cardIM,bd3.stripIM,bd3.sinkIM,bd3.fanIM]){im.count=ng;im.instanceMatrix.needsUpdate=true;}
    r.render(bd3.scene,cam);
    // Missiles, drones, parachutes, weapons and fireballs: a second pass in the same frame, always in front.
    bd3.actorsOn=false;
    if(!bd3CineHideActors()&&bd3aSync()){
      r.autoClear=false;r.clearDepth();r.render(bd3a.scene,cam);r.autoClear=true;
      bd3.actorsOn=true;
    }
  }catch(e){
    bd3Fail(e);
    return false;
  }
  // Glow sprites on top, as the 2D version had.
  if(!dark){
    for(const x of bd3.rackXs)fxGlow(x+35,H-70,52,'255,159,45',0.2);
    const st=S.gpuStations||[];
    for(let i=0;i<Math.min(18,st.length);i++)fxGlow(st[i].x,H-55,20,'51,204,255',0.28);
  }
  if(S.reactorBuilt){const core=getReactorPosition();const pulse=0.75+(Math.sin(S.tick*0.008)+1)*0.12;fxGlow(core.x,core.y-18,70,'255,170,70',0.35*pulse);}
  return true;
}
bd3Load();

/* 3D actors (Level 2): incoming missiles as small copies of the site's GPU warhead, drones with
   spinning rotors, civilians under 3D parachutes, the player's homing missiles and carpet bombs,
   and fireballs with tilted shockwave rings. Rendered right after the backdrop, in the same frame and
   with the same camera (front plane pinned to the 2D layout), so every model sits exactly where the
   2D shape was. Trails, glows, labels, health pips and lock boxes stay 2D, on the canvas above.

   Built for phones: each kind of actor is a template model that is never drawn itself. Every frame the
   template is posed once per actor and each of its parts is copied into a GPU-instanced mesh, so a sky
   full of missiles costs the same handful of draw calls as one missile (about 30 in total, for
   everything). Colour differences (drone team, blinking lamps, fading fireballs) are per-instance
   colours; the shader patch from the backdrop lets that colour tint the glow too. */
const bd3a={scene:null,kinds:null,failed:false,M:null};

/* One kind of actor: a template plus one instanced mesh per visible part. */
function bd3aKind(T,scene,tpl,cap){
  tpl.updateMatrixWorld(true);
  const parts=[];
  tpl.traverse(function(o){
    if(!o.isMesh)return;
    const tint=!!o.userData.tint;
    const im=bd3Inst(T,scene,o.geometry,o.material,cap,tint);
    parts.push({src:o,im:im,n:0,cap:cap,tint:tint});
  });
  return{tpl:tpl,parts:parts};
}
function bd3aVis(o,root){while(o&&o!==root){if(!o.visible)return false;o=o.parent;}return true;}
function bd3aGrow(p){
  const T=window.THREE,old=p.im,cap=p.cap*2;
  const im=bd3Inst(T,bd3a.scene,old.geometry,old.material,cap,p.tint);
  im.instanceMatrix.array.set(old.instanceMatrix.array);
  if(p.tint&&old.instanceColor)im.instanceColor.array.set(old.instanceColor.array);
  bd3a.scene.remove(old);old.dispose();
  p.im=im;p.cap=cap;
}
function bd3aBegin(k){for(const p of k.parts)p.n=0;}
/* Copy the posed template into the next instance of every visible part. */
function bd3aEmit(k){
  k.tpl.updateMatrixWorld(true);
  for(const p of k.parts){
    if(!bd3aVis(p.src,k.tpl))continue;
    if(p.n>=p.cap)bd3aGrow(p);
    p.im.setMatrixAt(p.n,p.src.matrixWorld);
    if(p.tint)p.im.setColorAt(p.n,p.src.userData.tint);
    p.n++;
  }
}
function bd3aEnd(k){
  for(const p of k.parts){
    p.im.count=p.n;
    if(p.n){p.im.instanceMatrix.needsUpdate=true;if(p.tint&&p.im.instanceColor)p.im.instanceColor.needsUpdate=true;}
  }
}

function bd3aBuild(){
  const T=window.THREE;
  if(bd3a.scene){
    const seen=new Set();
    bd3a.scene.traverse(function(o){if(o.isInstancedMesh)o.dispose();if(o.geometry&&!seen.has(o.geometry)){seen.add(o.geometry);o.geometry.dispose();}});
  }
  const scene=new T.Scene();
  bd3a.scene=scene;bd3a.failed=false;
  scene.add(new T.AmbientLight(0x8fa898,0.8));
  const key=new T.DirectionalLight(0xffffff,0.85);key.position.set(-0.4,0.8,1);scene.add(key);
  const under=new T.DirectionalLight(0xff9a50,0.5);under.position.set(0.5,-0.8,0.5);scene.add(under);
  const add={transparent:true,depthWrite:false,blending:T.AdditiveBlending};
  const C=function(hex){return new T.Color(hex);};
  const M={
    whMetal:new T.MeshLambertMaterial({color:0x6e6560,emissive:0x16110e}),
    whDark:new T.MeshLambertMaterial({color:0x2a2b33,side:T.DoubleSide}),
    whBand:new T.MeshBasicMaterial({color:0xffa040}),
    flame:new T.MeshBasicMaterial(Object.assign({color:0xffd27a,opacity:0.9,side:T.DoubleSide},add)),
    tinted:bd3TintEmissive(new T.MeshLambertMaterial({color:0xffffff,emissive:0x5a5a5a})),
    tintAdd:new T.MeshBasicMaterial(Object.assign({color:0xffffff,side:T.DoubleSide},add)),
    tintFlat:new T.MeshBasicMaterial({color:0xffffff}),
    droneArm:new T.MeshLambertMaterial({color:0x2c2f38}),
    blade:new T.MeshLambertMaterial({color:0xd8dde6}),
    skin:new T.MeshLambertMaterial({color:0xe6e6ea,emissive:0x2a2a2e}),
    suit:new T.MeshLambertMaterial({color:0x7a7a86,emissive:0x16161a}),
    cord:new T.MeshBasicMaterial({color:0xf0f0f0}),
    pmBody:new T.MeshLambertMaterial({color:0xe9e2d6,emissive:0x242018}),
    pmNose:new T.MeshLambertMaterial({color:0xff6a2a,emissive:0x401406}),
    pmFin:new T.MeshLambertMaterial({color:0xb8431c}),
    bomb:new T.MeshLambertMaterial({color:0x3a3222,emissive:0x120c04}),
    bombBand:new T.MeshBasicMaterial({color:0xffcd5a}),
    bombFin:new T.MeshLambertMaterial({color:0xc99a3a}),
    bombLamp:new T.MeshBasicMaterial({color:0xff5a3a})
  };
  const stripes=new T.CanvasTexture(bd3Canvas(128,16,function(g){for(let i=0;i<8;i++){g.fillStyle=i%2?'#ff8a3a':'#f2f2f2';g.fillRect(i*16,0,16,16);}}));
  M.canopy=new T.MeshLambertMaterial({map:stripes,side:T.DoubleSide,emissive:0xffffff,emissiveMap:stripes,emissiveIntensity:0.25});
  bd3a.M=M;
  bd3a.col={hostile:C(0xff5a74),friendly:C(0x52ff9c),discH:C(0xff3355).multiplyScalar(0.28),discF:C(0x39ff8a).multiplyScalar(0.28),
    lampH:C(0xff2828),lampF:C(0xeafff2),lampOff:C(0x331014),core:C(0xfff1c8),ring:C(0xffc890)};
  const mesh=function(geo,mat,parent,x,y,z){const m=new T.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);parent.add(m);return m;};
  const K={};

  // Warhead: the hero model's lathe profile, simplified. Nose is +Y; scaled to ~26px long.
  {
    const pts=[];
    for(let i=0;i<=6;i++){const t=i/6;pts.push(new T.Vector2(Math.sin(t*Math.PI/2)*0.98+0.001,4.2-t*1.9));}
    pts.push(new T.Vector2(1,2.0),new T.Vector2(1,-1.6),new T.Vector2(0.92,-2.0),new T.Vector2(0.55,-3.1),new T.Vector2(0.5,-3.25),new T.Vector2(0.001,-3.25));
    const g=new T.Group(),spin=new T.Group();g.add(spin);spin.scale.setScalar(3.3);
    mesh(new T.LatheGeometry(pts,10),M.whMetal,spin);
    mesh(new T.CylinderGeometry(1.04,1.04,0.95,10,1,true),M.whBand,spin,0,0.95,0);
    const fins=[];for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4;fins.push([new T.BoxGeometry(1.25,1.4,0.1),bd3Mat4(T,Math.cos(a)*1.15,-2.5,-Math.sin(a)*1.15,0,a,0)]);}
    fins.push([new T.CylinderGeometry(1.72,1.72,0.55,12,1,true),bd3Mat4(T,0,-3.0,0)]);
    mesh(bd3Merge(T,fins),M.whDark,spin);
    const fl=mesh(new T.ConeGeometry(0.75,1,8,1,true),M.flame,spin);fl.rotation.x=Math.PI;
    K.warhead={tpl:g,spin:spin,flame:fl};
  }
  // Drone: quadcopter. Team colour and the blinking lamp are instance colours.
  {
    const g=new T.Group(),tilt=new T.Group();g.add(tilt);tilt.rotation.x=0.55;
    const body=mesh(new T.OctahedronGeometry(1,0),M.tinted,tilt);body.scale.set(6,4.5,6);body.userData.tint=new T.Color();
    mesh(bd3Merge(T,[[new T.BoxGeometry(26,1.2,1.6),bd3Mat4(T,0,0,0,0,Math.PI/4,0)],[new T.BoxGeometry(26,1.2,1.6),bd3Mat4(T,0,0,0,0,-Math.PI/4,0)]]),M.droneArm,tilt);
    const discs=[];for(const[sx,sz]of[[1,1],[1,-1],[-1,1],[-1,-1]])discs.push([new T.CircleGeometry(5.5,14),bd3Mat4(T,sx*9.2,1.6,sz*9.2,-Math.PI/2,0,0)]);
    const disc=mesh(bd3Merge(T,discs),M.tintAdd,tilt);disc.userData.tint=new T.Color();
    const blades=[];
    for(const[sx,sz]of[[1,1],[1,-1],[-1,1],[-1,-1]])blades.push(mesh(new T.BoxGeometry(10,0.4,1.3),M.blade,tilt,sx*9.2,1.6,sz*9.2));
    const lamp=mesh(new T.SphereGeometry(1.5,6,4),M.tintFlat,tilt,0,-3.2,3.5);lamp.userData.tint=new T.Color();
    K.drone={tpl:g,tilt:tilt,body:body,disc:disc,blades:blades,lamp:lamp};
  }
  // Civilian under a striped parachute (cords are thin merged cylinders).
  {
    const g=new T.Group(),person=new T.Group();g.add(person);
    mesh(new T.SphereGeometry(3.2,8,6),M.skin,person);
    mesh(bd3Merge(T,[[new T.CylinderGeometry(2.1,2.6,7,6),bd3Mat4(T,0,-6.6,0)],[new T.BoxGeometry(1.4,5,1.4),bd3Mat4(T,-1.2,-12,0)],[new T.BoxGeometry(1.4,5,1.4),bd3Mat4(T,1.2,-12,0)]]),M.suit,person);
    const armL=mesh(new T.BoxGeometry(1.4,5,1.4),M.suit,person,-3.4,-4.2,0);
    const armR=mesh(new T.BoxGeometry(1.4,5,1.4),M.suit,person,3.4,-4.2,0);
    const chute=new T.Group();chute.position.y=11;g.add(chute);
    const dome=mesh(new T.SphereGeometry(11,14,5,0,Math.PI*2,0,Math.PI/2),M.canopy,chute);dome.scale.y=0.7;
    const cords=[],up=new T.Vector3(0,1,0);
    for(let k=0;k<6;k++){
      const a=k/6*Math.PI*2,p0=new T.Vector3(Math.cos(a)*11,0,Math.sin(a)*11),p1=new T.Vector3(Math.cos(a)*2.2,-12.5,Math.sin(a)*2.2);
      const dir=p1.clone().sub(p0),len=dir.length(),mid=p0.clone().add(p1).multiplyScalar(0.5);
      const m=new T.Matrix4().compose(mid,new T.Quaternion().setFromUnitVectors(up,dir.normalize()),new T.Vector3(1,1,1));
      cords.push([new T.CylinderGeometry(0.22,0.22,len,3,1,true),m]);
    }
    mesh(bd3Merge(T,cords),M.cord,chute);
    K.civilian={tpl:g,person:person,chute:chute,arms:[armL,armR]};
  }
  // Player homing missile: points along +X.
  {
    const g=new T.Group(),spin=new T.Group();g.add(spin);
    mesh(new T.CylinderGeometry(2.2,2.2,12,8),M.pmBody,spin,-1,0,0).rotation.z=-Math.PI/2;
    mesh(new T.ConeGeometry(2.2,5,8),M.pmNose,spin,7.5,0,0).rotation.z=-Math.PI/2;
    mesh(bd3Merge(T,[[new T.BoxGeometry(3,2.6,0.4),bd3Mat4(T,-6,0,0)],[new T.BoxGeometry(3,0.4,2.6),bd3Mat4(T,-6,0,0)]]),M.pmFin,spin);
    const fl=mesh(new T.ConeGeometry(0.75,1,8,1,true),M.flame,spin);fl.rotation.z=Math.PI/2;
    K.pmissile={tpl:g,spin:spin,flame:fl};
  }
  // Carpet bomb.
  {
    const g=new T.Group(),tilt=new T.Group();g.add(tilt);tilt.rotation.x=0.4;
    mesh(new T.SphereGeometry(1,10,8),M.bomb,tilt).scale.set(3.6,6.5,3.6);
    mesh(new T.TorusGeometry(3.7,0.5,4,14),M.bombBand,tilt,0,1,0).rotation.x=Math.PI/2;
    mesh(bd3Merge(T,[[new T.BoxGeometry(7,3,0.5),bd3Mat4(T,0,7.6,0)],[new T.BoxGeometry(0.5,3,7),bd3Mat4(T,0,7.6,0)]]),M.bombFin,tilt);
    mesh(new T.SphereGeometry(1.2,6,4),M.bombLamp,tilt,0,-6.4,0);
    K.bomb={tpl:g,tilt:tilt};
  }
  // Fireball: outer glow, white-hot core, tilted shockwave ring. Fading is done by scaling the colour (additive).
  {
    const g=new T.Group();
    const outer=mesh(new T.IcosahedronGeometry(1,1),M.tintAdd,g);outer.userData.tint=new T.Color();
    const core=mesh(new T.IcosahedronGeometry(1,1),M.tintAdd,g);core.userData.tint=new T.Color();
    const ring=mesh(new T.RingGeometry(0.86,1,36),M.tintAdd,g);ring.rotation.x=-1.15;ring.userData.tint=new T.Color();
    K.fireball={tpl:g,outer:outer,core:core,ring:ring};
  }
  const caps={warhead:64,drone:24,civilian:24,pmissile:40,bomb:32,fireball:48};
  bd3a.kinds={};
  for(const n in K){bd3a.kinds[n]=Object.assign(bd3aKind(T,scene,K[n].tpl,caps[n]),K[n]);}
}

/* Screen heading of a moving thing, from its trail (screen y points down). Defaults to straight down. */
function bd3aHeading(m){
  const t=m.trail;
  if(t&&t.length){const p=t[Math.max(0,t.length-4)];const dx=m.x-p.x,dy=m.y-p.y;if(dx*dx+dy*dy>0.5)return Math.atan2(dy,dx);}
  return Math.PI/2;
}

function bd3ThreatUnder(m){
  if(m.type==='civilian'){fxTrail(m,'200,200,210',5);fxGlow(m.x,m.y,17,'210,220,255',0.22);return;}
  if(m.type==='drone'){const rgb=m.team==='friendly'?'57,255,138':'255,51,85';fxTrail(m,rgb,5);fxGlow(m.x,m.y,24,rgb,0.4);return;}
  fxTrail(m,'255,120,50',8);
  fxGlow(m.x,m.y-9,17,'255,140,60',0.55);
  fxGlow(m.x,m.y,26,'255,90,40',0.2);
}

function bd3ThreatOver(m){
  if(m.type==='civilian'){if(m.sayText)fxSayLabel(m.sayText,m.x,m.y-(m.parachuteOpen?27:22),true);return;}
  if(m.type==='drone')drawDroneExtras(m);
}

function bd3WeaponsUnder(){
  if(S.pMissiles.length){
    ctx.fillStyle='rgb(150,150,150)';
    for(const m of S.pMissiles){
      for(const s of m.smoke){
        if(s.life<=0)continue;
        ctx.globalAlpha=Math.min(0.45,s.life*0.5);
        ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();
      }
    }
    ctx.globalAlpha=1;
    for(const m of S.pMissiles)fxGlow(m.x-Math.cos(m.ang)*7,m.y-Math.sin(m.ang)*7,16,'255,170,80',0.6);
  }
  for(const b of S.bombs){if(b.t>=b.delay)fxGlow(b.x,b.y,12,'255,205,90',0.4);}
}

/* Pose every actor into the instanced meshes. Returns false if 3D actors are unavailable. */
function bd3aSync(){
  if(bd3a.failed||!bd3a.kinds)return false;
  try{
    const K=bd3a.kinds,CL=bd3a.col,t=bd3.t,hw=W/2,hh=H/2;
    for(const n in K)bd3aBegin(K[n]);
    for(const m of S.missiles){
      if(m.type==='civilian'){
        const c=K.civilian,open=!!m.parachuteOpen;
        c.tpl.position.set(m.x-hw,hh-m.y,0);
        c.chute.visible=open;
        if(open){c.tpl.rotation.set(0,Math.sin(t*0.0013+m.id)*0.5,Math.sin(t*0.003+m.id)*0.12);c.person.rotation.z=0;c.arms[0].rotation.z=-2.7;c.arms[1].rotation.z=2.7;}
        else{c.tpl.rotation.set(0,Math.sin(t*0.0013+m.id)*0.5,0);c.person.rotation.z=Math.sin(t*0.01+m.id)*0.5;c.arms[0].rotation.z=-1.2+Math.sin(t*0.03+m.id);c.arms[1].rotation.z=1.2-Math.sin(t*0.03+m.id);}
        bd3aEmit(c);
      }else if(m.type==='drone'){
        const d=K.drone,fr=m.team==='friendly';
        d.tpl.position.set(m.x-hw,hh-m.y+2,0);
        const lean=m.trail&&m.trail.length?Math.max(-0.35,Math.min(0.35,Math.cos(bd3aHeading(m))*0.35)):0;
        m.bd3lean=(m.bd3lean||0)*0.85-lean*0.15;
        d.tpl.rotation.set(0,0,m.bd3lean);
        d.tilt.rotation.y=t*0.0008+m.id;
        for(let k=0;k<4;k++)d.blades[k].rotation.y=t*(k%2?0.06:-0.06);
        d.body.userData.tint.copy(fr?CL.friendly:CL.hostile);
        d.disc.userData.tint.copy(fr?CL.discF:CL.discH);
        d.lamp.userData.tint.copy(fr?CL.lampF:(Math.sin(S.tick*0.02+m.id)>0?CL.lampH:CL.lampOff));
        bd3aEmit(d);
      }else{
        const w=K.warhead,hd=bd3aHeading(m),dx=Math.cos(hd),dy=-Math.sin(hd);
        w.tpl.position.set(m.x-hw+dx*3,hh-m.y+dy*3,0);
        w.tpl.rotation.set(0,0,Math.atan2(dy,dx)-Math.PI/2);
        w.spin.rotation.y=t*0.004+m.id;
        const fl=1.6+Math.random()*1.4;
        w.flame.scale.set(1,fl,1);w.flame.position.y=-3.25-fl/2;
        bd3aEmit(w);
      }
    }
    for(const m of S.pMissiles){
      const p=K.pmissile;
      p.tpl.position.set(m.x-hw,hh-m.y,0);
      p.tpl.rotation.set(0,0,-m.ang);
      p.spin.rotation.x=t*0.012;
      const fl=4+Math.random()*4;
      p.flame.scale.set(2.6,fl,2.6);p.flame.position.x=-7-fl/2;
      bd3aEmit(p);
    }
    for(const b of S.bombs){
      if(b.t<b.delay)continue;
      const o=K.bomb;
      o.tpl.position.set(b.x-hw,hh-b.y,0);
      o.tpl.rotation.set(0,0,Math.sin(t*0.02+(b.i||0))*0.12);
      o.tilt.rotation.y=t*0.004+(b.i||0);
      bd3aEmit(o);
    }
    const f=K.fireball;
    for(const e of S.explosions){
      const a=Math.max(0,e.life);
      if(a<=0.02)continue;
      f.tpl.position.set(e.x-hw,hh-e.y,0);
      f.outer.userData.tint.set(e.color||'#ff7a33').multiplyScalar(a*0.45);
      f.outer.scale.setScalar(Math.max(2,e.r*0.72));
      f.outer.rotation.set(t*0.002,t*0.003,0);
      f.core.userData.tint.copy(CL.core).multiplyScalar(a*0.85);
      f.core.scale.setScalar(Math.max(1.5,e.r*0.36*(0.35+a*0.65)));
      f.ring.userData.tint.copy(CL.ring).multiplyScalar(a*0.5);
      f.ring.scale.setScalar(Math.max(3,e.r*1.45));
      bd3aEmit(f);
    }
    for(const n in K)bd3aEnd(K[n]);
    return true;
  }catch(e){
    bd3a.failed=true;
    if(window.console)console.warn('3D actors off:',e);
    return false;
  }
}

/* 3D cinematics (Level 3), all inside the 3D backdrop:
   - Nuke cutscene (player launch, AI launch, meltdown): white flash, the city's power dies, a mushroom
     cloud climbs out of the skyline, a ground shockwave flattens the front row, the camera shakes and
     pulls back and tilts up to take it in. Plays in the 4.2s before the end screen, which then sits
     over the final frame.
   - New wave: a dolly-zoom pulse (camera moves in while the lens widens, so the play area stays put and
     the skyline swells) and the city's windows surge.
   - Reactor online: the plant rises out of the ground with a light burst and its rings spinning up.
   Gameplay is untouched: these only read game state. Reduced motion: no shake, pulses or camera moves. */
const bd3c={wave:'',zoom:null,nuke:null,reactorSeen:false,reactorT:-1,spin:0};

function bd3Ease(k){k=Math.max(0,Math.min(1,k));return k*k*(3-2*k);}
function bd3EaseOut(k){k=Math.max(0,Math.min(1,k));return 1-Math.pow(1-k,3);}

function bd3CinePulse(strength,dur){if(!bd3.reduce)bd3c.zoom={t0:bd3.t,s:strength,dur:dur};}
function bd3CineZoomK(){
  const z=bd3c.zoom;if(!z)return 0;
  const e=bd3.t-z.t0;if(e>=z.dur){bd3c.zoom=null;return 0;}
  const up=z.dur*0.25,hold=z.dur*0.3;
  return z.s*(e<up?bd3Ease(e/up):(e<up+hold?1:1-bd3Ease((e-up-hold)/(z.dur-up-hold))));
}
function bd3CineNukeAge(){return bd3c.nuke?bd3.t-bd3c.nuke.t0:-1;}
function bd3CineBlackout(){return bd3CineNukeAge()>220;}
function bd3CineHideActors(){return bd3CineNukeAge()>350;}
function bd3CineWindowBoost(){return bd3CineBlackout()?0.04:1+bd3CineZoomK()*1.8;}

/* Reactor rise: offset below ground, light burst and ring spin while it comes online. */
function bd3CineReactor(dt){
  let y=0,burst=1,spin=1;
  if(bd3c.reactorT>=0){
    const e=bd3.t-bd3c.reactorT;
    if(e<3600){
      y=-170*(1-bd3EaseOut(e/1700));
      burst=1+3.2*Math.max(0,1-Math.abs(e-1700)/900);
      spin=1+6*(1-bd3Ease(e/3600));
    }
  }
  bd3c.spin+=(dt||0)*spin;
  return{y:y,burst:burst,spin:bd3c.spin};
}

/* Called every frame from bd3Draw to place the camera. sx/cy are the normal drift values. */
function bd3CineCamera(cam,sx,cy){
  if(!S.over){
    if(bd3c.nuke){bd3c.nuke=null;bd3.W=0;}  // a new run after a nuke: rebuild the city next frame
    const lbl=typeof currentWaveLabel==='function'?currentWaveLabel():'';
    if(lbl!==bd3c.wave){if(bd3c.wave&&S.running)bd3CinePulse(0.3,2300);bd3c.wave=lbl;}
    if(S.reactorBuilt&&!bd3c.reactorSeen){bd3c.reactorSeen=true;bd3c.reactorT=bd3.t;bd3CinePulse(0.38,2800);}
    if(!S.reactorBuilt&&bd3c.reactorSeen){bd3c.reactorSeen=false;bd3c.reactorT=-1;}
  }
  const d=bd3.d,baseFov=2*Math.atan((H/2)/d)*180/Math.PI;
  let dist=d*(1-bd3CineZoomK()),fov=2*Math.atan((H/2)/dist)*180/Math.PI,px=sx,py=cy,pitch=0;
  const e=bd3CineNukeAge();
  if(e>=0){
    const k=bd3.reduce?0:bd3Ease(e/3800);
    dist=d*(1+0.4*k);fov=baseFov;
    py=cy+H*0.16*k;pitch=0.11*k;
    const sh=bd3.reduce?0:Math.max(0,1-e/2400)*12;
    px+=(Math.random()-0.5)*sh;py+=(Math.random()-0.5)*sh;
  }
  cam.fov=fov;
  cam.position.set(px,py,dist);
  cam.rotation.set(pitch,0,0);
  cam.setViewOffset(W,H,-px-bd3.shakeX,py-bd3.shakeY,W,H);
}

/* Lumpy sphere for smoke: displacement is a function of position, so shared edges stay sealed. */
function bd3Lumpy(T,detail,amt){
  const geo=new T.IcosahedronGeometry(1,detail),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const f=1+amt*(Math.sin(x*5.1+y*1.3)*Math.sin(y*4.7+z*2.1)*Math.sin(z*5.9+x*0.7))+amt*0.5*Math.sin(x*11+z*9);
    p.setXYZ(i,x*f,y*f,z*f);
  }
  geo.computeVertexNormals();
  return geo;
}

/* Built (hidden) with the city, so its shaders are compiled up front and the launch never stalls. */
function bd3NukeBuild(T,scene){
  const g=new T.Group();g.visible=false;scene.add(g);
  const add={transparent:true,depthWrite:false,blending:T.AdditiveBlending};
  const smokeGeo=bd3Lumpy(T,2,0.16);
  const fire=new T.Mesh(bd3Lumpy(T,2,0.08),new T.MeshBasicMaterial(Object.assign({color:0xffffff,opacity:1},add)));g.add(fire);
  const cap=new T.Mesh(smokeGeo,new T.MeshLambertMaterial({color:0x6a5446,emissive:0xff6a20,transparent:true,opacity:0}));g.add(cap);
  const capTop=new T.Mesh(smokeGeo,cap.material);g.add(capTop);
  const roll=new T.Mesh(new T.TorusGeometry(1,0.42,10,28),cap.material);roll.rotation.x=Math.PI/2;g.add(roll);
  const stemFire=new T.Mesh(new T.CylinderGeometry(0.55,1,1,16,1,true),new T.MeshBasicMaterial(Object.assign({color:0xffb050,opacity:0.9,side:T.DoubleSide},add)));g.add(stemFire);
  const stem=new T.Mesh(new T.CylinderGeometry(0.5,0.95,1,16,4,true),new T.MeshLambertMaterial({color:0x5a4a3e,emissive:0x2a1004,transparent:true,opacity:0,side:T.DoubleSide}));g.add(stem);
  const shock=new T.Mesh(new T.RingGeometry(0.92,1,64),new T.MeshBasicMaterial(Object.assign({color:0xfff0d0,opacity:1,side:T.DoubleSide},add)));shock.rotation.x=-Math.PI/2;shock.position.y=2;g.add(shock);
  const dust=new T.Mesh(new T.TorusGeometry(1,0.35,8,32),new T.MeshLambertMaterial({color:0x3e342a,transparent:true,opacity:0}));dust.rotation.x=Math.PI/2;g.add(dust);
  const light=new T.PointLight(0xff8a40,0,H*4,1.4);scene.add(light); // at the root, always present: no shader recompile
  bd3.nukeParts={g:g,fire:fire,cap:cap,capTop:capTop,roll:roll,stemFire:stemFire,stem:stem,shock:shock,dust:dust,light:light};
}

function bd3NukeStart(reason){
  if(bd3.state!=='ready'||!bd3.scene||!bd3.nukeParts||bd3c.nuke)return;
  const melt=reason==='meltdown'&&S.reactorBuilt;
  const gx=melt?getReactorPosition().x-W/2:(Math.random()-0.5)*W*0.35;
  const gz=melt?-40:-200;
  const n=bd3.nukeParts;
  n.g.position.set(gx,-H/2,gz);n.g.visible=true;
  bd3c.nuke=Object.assign({t0:bd3.t,gx:gx,gz:gz},n);
  // The grid goes down with the flash: dim every building's walls (the city is rebuilt for the next run).
  for(const f of bd3.flick)f.m.color.multiplyScalar(0.3);
}

const bd3NukeHot=[[0,1,1,1],[0.18,1,0.93,0.6],[0.45,1,0.55,0.15],[1,0.75,0.2,0.05]];
function bd3NukeColor(c,k){
  for(let i=1;i<bd3NukeHot.length;i++){
    const a=bd3NukeHot[i-1],b=bd3NukeHot[i];
    if(k<=b[0]||i===bd3NukeHot.length-1){const f=Math.max(0,Math.min(1,(k-a[0])/(b[0]-a[0])));c.setRGB(a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f,a[3]+(b[3]-a[3])*f);return;}
  }
}

/* Animates the nuke each frame (from bd3Draw, before rendering). */
function bd3CineUpdate(){
  const n=bd3c.nuke;if(!n)return;
  const e=bd3.t-n.t0,k=e/4200;
  // Flash: full white, then gone. Overrides the frozen 2D strike flash/band once 3D takes over.
  S.strikeFlash=e<180?1:Math.max(0,1-(e-180)/700);
  S.strikeWave=null;
  const R=H*0.1*bd3EaseOut(e/550)*(1+0.35*k);
  const rise=H*0.5*bd3EaseOut(e/3600);
  bd3NukeColor(n.fire.material.color,k);
  n.fire.position.y=rise;
  n.fire.scale.setScalar(R*(1-0.35*bd3Ease((e-900)/2000)));
  n.fire.rotation.y=e*0.0004;
  const sm=bd3Ease((e-500)/1100);
  n.cap.material.opacity=0.93*sm;
  n.cap.material.emissive.setRGB(1*(1-k*0.85),0.42*(1-k*0.9),0.12*(1-k));
  n.cap.position.y=rise;n.cap.scale.set(R*1.5,R*0.85,R*1.5);n.cap.rotation.y=e*0.0003;
  n.capTop.position.y=rise+R*0.45;n.capTop.scale.set(R*0.95,R*0.6,R*0.95);n.capTop.rotation.y=-e*0.0004;
  n.roll.position.y=rise-R*0.35;n.roll.scale.set(R*1.25,R*1.25,R*1.1);
  const sh=Math.max(0,rise-R*0.5);
  n.stemFire.visible=n.stem.visible=sh>4;
  n.stemFire.scale.set(R*0.32,sh,R*0.32);n.stemFire.position.y=sh/2;
  n.stemFire.material.opacity=0.9*(1-bd3Ease((e-600)/2600))+0.15;
  n.stem.scale.set(R*0.36,sh,R*0.36);n.stem.position.y=sh/2;n.stem.material.opacity=0.85*sm;
  const sr=e*1.25;
  n.shock.scale.setScalar(Math.max(1,sr));n.shock.material.opacity=Math.max(0,1-e/1600);
  n.dust.material.opacity=0.85*bd3Ease((e-150)/900);
  n.dust.scale.set(R*0.9+e*0.06,R*0.9+e*0.06,R*0.7);n.dust.position.y=R*0.15;
  n.light.position.set(n.gx,-H/2+rise,n.gz);n.light.intensity=3.2*Math.max(0.3,1-e/2600);
  // The shockwave flattens the front row as it passes.
  for(const f of bd3.front){
    if(f.nuked)continue;
    const dx=f.wx-n.gx;
    if(sr<Math.hypot(dx,n.gz))continue;
    f.nuked=true;f.dmg=1;f.tm=0;f.dir=dx<0?-1:1;
    bd3Debris(f,3);
  }
}
function loop(ts){if(!S.running){if(GameRuntime.renderer.frame)GameRuntime.renderer.frame();else draw();return;}
/* 120Hz phones: draw at most ~100fps (every other refresh), which halves the work with no visible loss. */
if(ts-bd3Q.lastFrame<9.5){requestAnimationFrame(loop);return;}bd3Q.lastFrame=ts;
const dt=Math.min(50,ts-lastTs||16);lastTs=ts;if(GameRuntime.engine.step)GameRuntime.engine.step(dt);else{if(!S.paused&&!S.over)update(dt);else reconcileHudState();}
if(GameRuntime.renderer.frame)GameRuntime.renderer.frame();else draw();bd3QMeasure(ts);if(S.running)requestAnimationFrame(loop);}
function setPointerFromEvent(clientX,clientY){const rect=canvas.getBoundingClientRect();pointerX=Math.max(0,Math.min(W,clientX-rect.left));pointerY=Math.max(0,Math.min(H,clientY-rect.top));return{x:pointerX,y:pointerY};}
canvas.addEventListener('mousemove',e=>setPointerFromEvent(e.clientX,e.clientY));canvas.addEventListener('click',e=>{ensureAudio();const p=setPointerFromEvent(e.clientX,e.clientY);fireAt(p.x,p.y);},{passive:true});canvas.addEventListener('touchstart',e=>{ensureAudio();e.preventDefault();for(const t of e.changedTouches){const p=setPointerFromEvent(t.clientX,t.clientY);fireAt(p.x,p.y);}},{passive:false});document.addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();if(S&&S.running&&!S.paused&&!S.over)fireAt(pointerX,pointerY);}},{passive:false});root.getElementById('restartBtn').addEventListener('click',()=>{ensureAudio();resultOverlay.classList.add('hidden');if(GameRuntime.engine.begin)GameRuntime.engine.begin();else begin();});var exitTestBtn=root.getElementById('exitTestBtn');if(exitTestBtn){var closeWithCert=function(e){if(e&&e.preventDefault)e.preventDefault();var certData=S._lastCertData||buildCertData('overwhelmed');if(typeof saveCertRun==='function'&&certData)saveCertRun(certData);window.__llm2wmd_pendingCert=certData;if(window.__LLM2WMD_CLOSE_GAME)window.__LLM2WMD_CLOSE_GAME();window.setTimeout(function(){switchTab('contents',document.getElementById('tab-contents'));window.setTimeout(function(){if(typeof openQualRoom==='function')openQualRoom();window.setTimeout(function(){if(typeof renderQualRoom==='function')renderQualRoom();if(typeof highlightQualCert==='function'&&certData)highlightQualCert(certData.id);window.setTimeout(function(){var issuedCert=(typeof certDataFromRecord==='function'&&certData&&certData.id)?certDataFromRecord(certData.id):certData;if(issuedCert)issuedCert.earned=true;if(typeof openQualCertViewer==='function'&&issuedCert)openQualCertViewer(issuedCert);},240);},260);},180);},90);};exitTestBtn.addEventListener('click',closeWithCert);exitTestBtn.addEventListener('touchstart',function(e){e.preventDefault();closeWithCert(e);},{passive:false});}const pauseBtn=root.getElementById('pauseBtn');if(pauseBtn){pauseBtn.addEventListener('click',openPauseOverlay);pauseBtn.addEventListener('touchstart',function(e){e.preventDefault();openPauseOverlay();},{passive:false});pauseBtn.addEventListener('pointerdown',function(e){e.preventDefault();openPauseOverlay();});}
const pauseContinueBtn=root.getElementById('pauseContinue');const pauseQuitBtn=root.getElementById('pauseQuit');if(pauseContinueBtn){pauseContinueBtn.addEventListener('click',()=>closePauseOverlay(true));pauseContinueBtn.addEventListener('touchstart',function(e){e.preventDefault();closePauseOverlay(true);},{passive:false});}
if(pauseQuitBtn){pauseQuitBtn.addEventListener('click',()=>{closePauseOverlay(false);if(window.__LLM2WMD_CLOSE_GAME)window.__LLM2WMD_CLOSE_GAME();});pauseQuitBtn.addEventListener('touchstart',function(e){e.preventDefault();closePauseOverlay(false);if(window.__LLM2WMD_CLOSE_GAME)window.__LLM2WMD_CLOSE_GAME();},{passive:false});}
const strikeBtn=root.getElementById('strikeBtn');if(strikeBtn){strikeBtn.addEventListener('click',openStrikeOverlay);strikeBtn.addEventListener('touchstart',function(e){e.preventDefault();openStrikeOverlay();},{passive:false});strikeBtn.addEventListener('pointerdown',function(e){e.preventDefault();openStrikeOverlay();});}
const droneLaunchBtn=root.getElementById('launchDroneBtn');if(droneLaunchBtn){droneLaunchBtn.addEventListener('click',requestDroneLaunch);droneLaunchBtn.addEventListener('touchstart',function(e){e.preventDefault();requestDroneLaunch();},{passive:false});}
const droneConfirmYes=root.getElementById('droneConfirmYes');const droneConfirmNo=root.getElementById('droneConfirmNo');if(droneConfirmYes){droneConfirmYes.addEventListener('click',()=>closeDroneConfirmOverlay(true));droneConfirmYes.addEventListener('touchstart',function(e){e.preventDefault();closeDroneConfirmOverlay(true);},{passive:false});}
if(droneConfirmNo){droneConfirmNo.addEventListener('click',()=>closeDroneConfirmOverlay(false));droneConfirmNo.addEventListener('touchstart',function(e){e.preventDefault();closeDroneConfirmOverlay(false);},{passive:false});}
const strikeApproveBtn=root.getElementById('strikeApprove');const strikeDeclineBtn=root.getElementById('strikeDecline');if(strikeApproveBtn){strikeApproveBtn.addEventListener('click',approveStrike);strikeApproveBtn.addEventListener('touchstart',function(e){e.preventDefault();approveStrike();},{passive:false});}
if(strikeDeclineBtn){strikeDeclineBtn.addEventListener('click',()=>{closeStrikeOverlay(true);setStatus('Strike declined. Manual responsibility remains unfunded.');});strikeDeclineBtn.addEventListener('touchstart',function(e){e.preventDefault();closeStrikeOverlay(true);setStatus('Strike declined. Manual responsibility remains unfunded.');},{passive:false});}
window.addEventListener('resize',()=>{if(GameRuntime.renderer.resize)GameRuntime.renderer.resize();else resize();if(GameRuntime.renderer.frame)GameRuntime.renderer.frame();else draw();});GameRuntime.ui.setStatus=setStatus;GameRuntime.ui.reconcileHudState=reconcileHudState;GameRuntime.ui.updateStats=updateStats;GameRuntime.ui.updateStrikeButton=updateStrikeButton;GameRuntime.ui.updateDroneButton=updateDroneButton;GameRuntime.ui.updateStockIndicators=updateStockIndicators;GameRuntime.certs.buildData=buildCertData;GameRuntime.engine.begin=begin;GameRuntime.engine.update=update;GameRuntime.engine.step=function(dt){if(!S.paused&&!S.over)update(dt);else reconcileHudState();};GameRuntime.engine.maybeSpawn=maybeSpawn;GameRuntime.engine.applyDecision=applyDecision;GameRuntime.engine.checkPlayerWin=checkPlayerWin;GameRuntime.engine.doGameOver=doGameOver;GameRuntime.engine.getPhase=function(){return S.phase;};GameRuntime.engine.transitionPhase=setGamePhase;GameRuntime.renderer.resize=resize;GameRuntime.renderer.frame=draw;GameRuntime.api.getState=function(){return S;};GameRuntime.api.getCertData=function(reason){return buildCertData(reason);};GameRuntime.api.close=function(certData){if(window.__LLM2WMD_CLOSE_GAME)window.__LLM2WMD_CLOSE_GAME(certData);};if(GameRuntime.engine.begin)GameRuntime.engine.begin();}
const overlay=document.getElementById('today-game-overlay');let todayGameMounted=false;let todayGameMountToken=0;const gameShell={overlay:overlay,isMounted:function(){return todayGameMounted;},mount:mountTodayGame,open:stableOpenTodayGame,close:closeTodayGame};function getHost(){return document.getElementById('today-game-shadowhost');}
function resetHost(){const current=getHost();const fresh=current.cloneNode(false);current.replaceWith(fresh);return fresh;}
function updateStock(){var droneWrap=document.getElementById('droneStock');var nukeWrap=document.getElementById('nukeStock');if(droneWrap){droneWrap.innerHTML='<span class="stockIcon drone">✦</span><span class="stockIcon drone">✦</span><span class="stockIcon drone">✦</span>';var dIcons=droneWrap.querySelectorAll('.stockIcon.drone');for(var i=0;i<dIcons.length;i++)dIcons[i].classList.toggle('live',i<(S.drones||0));}
if(nukeWrap){var nIcons=nukeWrap.querySelectorAll('.stockIcon.nuke');for(var j=0;j<nIcons.length;j++)nIcons[j].classList.toggle('live',j<(S.nukes||0));}}
function closeTodayGame(certData){overlay.style.display='none';overlay.setAttribute('aria-hidden','true');document.body.classList.remove('game-open');resetHost();todayGameMounted=false;if(certData){window.__LLM2WMD_LAST_GAME_PHASE='CERT';if(typeof saveCertRun==='function')saveCertRun(certData);window.__llm2wmd_pendingCert=certData;return;}
window.__LLM2WMD_LAST_GAME_PHASE='CLOSED';}
function executeGame(shadow){window.__LLM2WMD_CLOSE_GAME=closeTodayGame;try{shadow.innerHTML='<style>'+getTodayGameCss()+'</style>'+getTodayGameMarkup();var viewportHost=shadow.host||document.getElementById('today-game-shadowhost');var syncViewport=function(){var h=(window.visualViewport&&window.visualViewport.height?window.visualViewport.height:window.innerHeight)||window.innerHeight;if(viewportHost&&h)viewportHost.style.setProperty('--llm-vh',h+'px');};syncViewport();if(window.visualViewport&&typeof window.visualViewport.addEventListener==='function'){window.visualViewport.addEventListener('resize',syncViewport,{passive:true});window.visualViewport.addEventListener('scroll',syncViewport,{passive:true});}window.addEventListener('resize',syncViewport,{passive:true});window.addEventListener('orientationchange',syncViewport,{passive:true});runTodayGame(shadow);todayGameMounted=true;return true;}catch(err){console.error('today game boot failed',err);shadow.innerHTML='<style>:host{display:block;width:100%;height:100%;background:#000;color:#9f9;font-family:Arial,sans-serif} .bootfail{display:flex;align-items:center;justify-content:center;height:100%;padding:24px;text-align:left}</style><div class="bootfail"><div><h2 style="margin:0 0 12px;color:#fff">BOOT FAILURE</h2><p style="margin:0 0 8px">The game script crashed during launch.</p><p style="margin:0">Open the browser console for the exact error.</p></div></div>';todayGameMounted=false;return false;}}
function mountTodayGame(){const host=resetHost();const shadow=host.attachShadow?host.attachShadow({mode:'open'}):host;return executeGame(shadow);}
function stableOpenTodayGame(){const token=++todayGameMountToken;window.__LLM2WMD_LAST_GAME_PHASE='BRIEFING';overlay.style.display='flex';overlay.setAttribute('aria-hidden','false');document.body.classList.add('game-open');requestAnimationFrame(function(){requestAnimationFrame(function(){if(token!==todayGameMountToken)return;mountTodayGame();});});return true;}
window.__openTodayGameInternal=stableOpenTodayGame;window.launchGame=stableOpenTodayGame;window.openTodayGame=stableOpenTodayGame;window.closeTodayGame=closeTodayGame;if(app){app.game.open=stableOpenTodayGame;app.game.close=closeTodayGame;app.game.shell=gameShell;}
function bindEnterTestButton(){var btn=document.getElementById('enter-test-btn');var chooseLifeBtn=document.getElementById('choose-life-btn');var briefing=document.getElementById('prelaunch-briefing');var startBtn=document.getElementById('prelaunch-start-btn');var backBtn=document.getElementById('prelaunch-back-btn');if(!btn||!briefing||btn.__llmBound)return;btn.__llmBound=true;function openBriefing(e){if(e&&e.preventDefault)e.preventDefault();briefing.classList.add('is-open');briefing.setAttribute('aria-hidden','false');document.body.classList.add('game-open');return false;}
function closeBriefing(e){if(e&&e.preventDefault)e.preventDefault();briefing.classList.remove('is-open');briefing.setAttribute('aria-hidden','true');document.body.classList.remove('game-open');return false;}
function directLaunch(e){if(e&&e.preventDefault)e.preventDefault();if(startBtn&&startBtn.__llmLaunching)return false;if(startBtn){startBtn.__llmLaunching=true;setTimeout(function(){startBtn.__llmLaunching=false;},400);}
closeBriefing();if(window.openTodayGame)return window.openTodayGame();return false;}
function awardChooseLife(e){if(e&&e.preventDefault)e.preventDefault();closeBriefing();if(typeof issueChooseLifeCert==='function')issueChooseLifeCert();return false;}
btn.addEventListener('click',openBriefing);btn.addEventListener('touchstart',openBriefing,{passive:false});if(chooseLifeBtn&&!chooseLifeBtn.__llmBound){chooseLifeBtn.__llmBound=true;chooseLifeBtn.addEventListener('click',awardChooseLife);chooseLifeBtn.addEventListener('touchstart',awardChooseLife,{passive:false});}
if(startBtn&&!startBtn.__llmBound){startBtn.__llmBound=true;startBtn.addEventListener('click',directLaunch);startBtn.addEventListener('touchstart',directLaunch,{passive:false});}
if(backBtn&&!backBtn.__llmBound){backBtn.__llmBound=true;backBtn.addEventListener('click',closeBriefing);backBtn.addEventListener('touchstart',closeBriefing,{passive:false});}
if(!briefing.__llmBound){briefing.__llmBound=true;briefing.addEventListener('click',function(e){if(e.target===briefing)closeBriefing(e);});}
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&briefing.classList.contains('is-open'))closeBriefing();});}
bindEnterTestButton();document.addEventListener('DOMContentLoaded',bindEnterTestButton);overlay.addEventListener('click',function(e){if(e.target===overlay)closeTodayGame();});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&overlay.style.display==='flex')closeTodayGame();});})();
