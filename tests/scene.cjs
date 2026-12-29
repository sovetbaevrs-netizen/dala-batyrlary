const fs=require('fs'), vm=require('vm');
global.window=global.self=global;global.THREE=require(process.cwd()+'/vendor/three.min.js');
for(let f of ['vendor/GLTFLoader.js','vendor/SkeletonUtils.js','src/data.js','src/batyrs.js','src/assets.js'])vm.runInThisContext(fs.readFileSync(f,'utf8'),{filename:f});
THREE.FileLoader.prototype.load=function(url,resolve,prog,err){try{resolve(new Uint8Array(fs.readFileSync(url)).buffer)}catch(e){err(e)}};
THREE.TextureLoader.prototype.load=function(url,resolve){let t=new THREE.Texture();resolve?.(t);return t};
THREE.ImageBitmapLoader.prototype.load=THREE.TextureLoader.prototype.load;
const {HEROES,ENEMIES,ARENAS}=DALA_DATA;
// Headless integration check. Use real Three.js loaders, geometry, skins, clocks
// and animation clips. Only the DOM, WebGL output and image decoding are stubbed.
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const events={};
function element(){
 const tokens=new Set();
 return {dataset:{},style:{setProperty(){}},classList:{add:c=>tokens.add(c),remove:c=>tokens.delete(c),toggle(){},contains:c=>tokens.has(c)},
 addEventListener(k,f){this[k]=f},setAttribute(){},querySelector(){return null},querySelectorAll(){return []},
 getBoundingClientRect:()=>({left:12,top:120,width:366,height:390})};
}
const els=Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],element()]));
global.document={documentElement:{},getElementById:id=>{assert.ok(els[id],id);return els[id]},querySelector:element,createElement:()=>({getContext:()=>({createLinearGradient:()=>({addColorStop(){}}),fillRect(){}})})};
global.innerWidth=390;global.innerHeight=844;
global.matchMedia=()=>({matches:false});
global.addEventListener=(k,f)=>events[k]=f;
global.localStorage={getItem:()=>null,setItem(){}};
global.DALA_AUDIO=new Proxy({prefs:{}},{get:(obj,k)=>obj[k]||(()=>{})});
let frame,ts=performance.now();
global.requestAnimationFrame=f=>frame=f;
THREE.WebGLRenderer=class {
 shadowMap={};setPixelRatio(){}setSize(){}
 render(scene,camera){scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);assert.ok(camera.projectionMatrix.elements.every(Number.isFinite))}
};
DALA_ASSETS.envMapFromSky=()=>new THREE.Texture();
const settle=()=>new Promise(r=>setImmediate(r));
const tick=async n=>{for(let i=0;i<n;i++){frame(ts+=50);if(i%10===0)await settle()}};
const click=id=>els[id].onclick();
(async()=>{
 for(const h of [...HEROES,...ENEMIES]){
   const a=await DALA_ASSETS.createCharacter(h);
   if(h.category==='fantasy')continue;
   const mesh=a.model.getObjectByName('Batyr_'+h.id);
   assert.ok(mesh?.isSkinnedMesh && mesh.geometry.index.count > 10000);
   const g=mesh.geometry;
   for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
   for(const key of ['Idle','Running_A','1H_Melee_Attack_Chop','Dodge_Forward','Jump_Full_Short','Death_A']){
     a.anim.play(key,{fade:0});a.anim.update(.14);a.root.updateMatrixWorld(true);
     assert.equal(a.anim.currentName,key);
     for(let i=0;i<g.attributes.position.count;i+=127){
       const v=new THREE.Vector3().fromBufferAttribute(g.attributes.position,i);
       a.model.getObjectByName(mesh.name).boneTransform(i,v);
       assert.ok(v.length()<6,h.id+' '+key);
     }
   }
 }
 console.log('PASS: 30 characters loaded, 26 human skins in 6 poses');
 const code=fs.readFileSync('src/game.js','utf8').replace('  boot();','  window.test = {startLevel, state, camera, enemies:()=>enemies, rig:()=>menuRig, player:()=>player, ready:boot()};');
 vm.runInThisContext(code,{filename:'game.js'});
 await test.ready;await settle();
 for(const h of HEROES){
   assert.equal(els.selName.textContent,h.name);
   assert.ok(test.rig().model.getObjectByName('Batyr_'+h.id));
   click('bioBtn');assert.ok(els.bioText.textContent);click('closeBioBtn');
   click('carNext');await settle();await tick(2);
 }
 for(const expected of ['ШАЙҚАСҚА','FIGHT','В БОЙ']){click('langBtn');assert.equal(els.playBtnText.textContent,expected)}
 click('zoomBtn');click('zoomBtn');click('setBtn');click('closeSetBtn');
 click('upgBtn'); assert.equal(els.menuCoins.textContent,70);
 console.log('PASS: carousel, biography, languages, zoom, upgrade');
 for(const level of ARENAS){
   await test.startLevel(level.id);await settle();await tick(28);
   assert.equal(test.state.screen,'play');assert.equal(test.camera.zoom,1);
   assert.ok(test.enemies().length>=3);
   events.keydown({code:'KeyJ'});await tick(5);events.keyup({code:'KeyJ'});
   events.keydown({code:'Space'});await tick(4);assert.ok(test.player().y>0);
   click('toMenuBtn');await settle();await tick(2);
   assert.equal(test.state.screen,'menu');
 }
 const restart=click('playBtn');click('toMenuBtn');await restart;await settle();
 assert.equal(test.state.screen,'menu');assert.equal(test.player(),null);
 console.log('PASS: 15 battle intros, strikes, jumps, returns and interrupted start');
})().catch(e=>{console.error(e);process.exitCode=1});
