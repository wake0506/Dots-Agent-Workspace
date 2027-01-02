/* Original neutral primitive demonstration geometry. No input assets. */
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const base=fileURLToPath(new URL('../',import.meta.url));
const roleKeys=['captain','peter','banner','hawkeye','widow','reed','jarvis'];
const colors=[[.78,.81,.83,1],[.62,.69,.72,1],[.42,.52,.57,1],[.24,.39,.44,1],[.52,.63,.65,1],[.74,.9,.93,.23]];
const faceSets=[[[1,0,0],[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5],[.5,-.5,.5]],[[-1,0,0],[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5],[-.5,-.5,-.5]],[[0,1,0],[-.5,.5,-.5],[-.5,.5,.5],[.5,.5,.5],[.5,.5,-.5]],[[0,-1,0],[-.5,-.5,.5],[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5]],[[0,0,1],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5],[-.5,-.5,.5]],[[0,0,-1],[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5],[.5,-.5,-.5]]];
function glb(nodes){
 const pos=[],norm=[],idx=[];for(let i=0;i<faceSets.length;i++){const [n,...v]=faceSets[i];for(const p of v){pos.push(...p);norm.push(...n);}for(const j of [0,1,2,0,2,3])idx.push(i*4+j);}
 const data=Buffer.concat([Buffer.from(new Float32Array(pos).buffer),Buffer.from(new Float32Array(norm).buffer),Buffer.from(new Uint16Array(idx).buffer)]);
 const sceneRoots=nodes.map((_,i)=>i).filter(i=>!nodes.some(n=>n.children?.includes(i)));
 const doc={asset:{version:'2.0',generator:'Agent Workspace neutral fixture'},scene:0,scenes:[{nodes:sceneRoots}],nodes,
  buffers:[{byteLength:data.length}],bufferViews:[{buffer:0,byteOffset:0,byteLength:pos.length*4,target:34962},{buffer:0,byteOffset:pos.length*4,byteLength:norm.length*4,target:34962},{buffer:0,byteOffset:(pos.length+norm.length)*4,byteLength:idx.length*2,target:34963}],
  accessors:[{bufferView:0,componentType:5126,count:24,type:'VEC3',min:[-.5,-.5,-.5],max:[.5,.5,.5]},{bufferView:1,componentType:5126,count:24,type:'VEC3'},{bufferView:2,componentType:5123,count:36,type:'SCALAR'}],images:[],
  materials:colors.map((color,i)=>({name:'neutral_'+i,pbrMetallicRoughness:{baseColorFactor:color,metallicFactor:.05,roughnessFactor:.75},...(i===5?{alphaMode:'BLEND',doubleSided:true}:{} )})),
  meshes:colors.map((_,i)=>({primitives:[{attributes:{POSITION:0,NORMAL:1},indices:2,material:i}]}))};
 const raw=Buffer.from(JSON.stringify(doc)),json=Buffer.concat([raw,Buffer.alloc((4-raw.length%4)%4,32)]);
 const head=Buffer.alloc(20);head.writeUInt32LE(0x46546c67,0);head.writeUInt32LE(2,4);head.writeUInt32LE(20+json.length+8+data.length,8);head.writeUInt32LE(json.length,12);head.writeUInt32LE(0x4e4f534a,16);
 const bin=Buffer.alloc(8);bin.writeUInt32LE(data.length,0);bin.writeUInt32LE(0x004e4942,4);return Buffer.concat([head,json,bin,data]);
}
const box=(name,translation,scale,mesh=0)=>({name,translation,scale,mesh});
const interior=[box('floor',[0,-.12,0],[10,.24,8],0),box('back_wall',[0,1.75,-4],[10,3.5,.12],1),box('left_wall',[-5,1.75,0],[.12,3.5,8],1),box('right_wall',[5,1.75,0],[.12,3.5,8],1),box('front_glass',[.65,1.75,4],[8.7,3.5,.10],5),box('roof',[0,3.55,0],[10.3,.10,8.3],1)];
const walls=interior.map((n,i)=>({...n,opaque:i!==4}));
const positions=[[-3,0,-1.65],[0,0,-1.65],[3,0,-1.65],[-3,0,.8],[0,0,.8],[3,0,.8],[0,0,-3.25]];
const liteCoords=[[270,275],[600,275],[930,275],[270,550],[600,550],[930,550],[600,390]];
const roleAnchors={},liteAnchors={},roleFocus={},ambientNodes={};
for(let i=0;i<roleKeys.length;i++){
 const id=roleKeys[i],p=positions[i],n=interior.length;interior.push({name:'actor_'+id,translation:p,children:[n+1,n+2,n+3]},box('torso_'+id,[0,.78,0],[.45,.78,.33],3),box('head_'+id,[0,1.4,0],[.38,.40,.38],4),{name:'role_'+id,translation:[0,1.4,0]});
 if(id!=='jarvis')interior.push(box('desk_'+id,[p[0],.7,p[2]+.6],[1.5,.15,.65],2),box('desk_base_'+id,[p[0],.35,p[2]+.6],[.65,.70,.4],1));
 ambientNodes[id]='actor_'+id;roleAnchors[id]={name:id,node:'role_'+id,world:[p[0],1.4,p[2]],click_root:'actor_'+id,character_node:'actor_'+id,label_anchor:'role_'+id,status_world:[p[0],1.75,p[2]]};
 liteAnchors[id]={x:liteCoords[i][0]/1200,y:(liteCoords[i][1]+45)/780,status_x:liteCoords[i][0]/1200,status_y:(liteCoords[i][1]+6)/780,visible:true,occluded:false,roleNode:'role_'+id};
 if(id!=='jarvis'){const z=p[2]+1.7,dy=.55,angle=Math.atan2(dy,1.7);roleFocus[id]={position:[p[0],1.85,z],quaternion:[-Math.sin(angle/2),0,0,Math.cos(angle/2)],target:[p[0],1.3,p[2]],fov:62,zoom:1,referenceAspect:1.6,focusDistance:Math.hypot(dy,1.7),focusDepthRange:[1,2.5],near:.055,far:100,roiCenter:[p[0],1.3,p[2]],sourceView:'office'};}
}
const d=interior.length;interior.push({name:'door_main',translation:[-5,0,4],children:[d+1]},box('door_leaf',[.6,1.1,0],[1.2,2.2,.09],4));
const outer=[box('neutral_terrace',[0,-.22,5.8],[10,.25,3.4],0)];
const surround=[box('neutral_foundation',[0,-.4,.9],[11,.35,12],1)];
function collision(boxes){
 const xyz=[],faces=[];for(const n of boxes){let j=xyz.length/3;for(let z=0;z<2;z++)for(let y=0;y<2;y++)for(let x=0;x<2;x++)xyz.push(...[x,y,z].map((v,k)=>n.translation[k]+(v-.5)*n.scale[k]));for(const t of [[0,2,3],[0,3,1],[4,5,7],[4,7,6],[0,1,5],[0,5,4],[2,6,7],[2,7,3],[0,4,6],[0,6,2],[1,3,7],[1,7,5]])faces.push([...t.map(i=>i+j),n.opaque===false?0:1]);}
 const bounds=[0,1,2].map(k=>Math.min(...xyz.filter((_,j)=>j%3===k))).concat([0,1,2].map(k=>Math.max(...xyz.filter((_,j)=>j%3===k))));
 const encoded=[];const uint=n=>{do{let b=n%128;n=Math.floor(n/128);encoded.push(b+(n?128:0));}while(n);};const sg=x=>uint(x<0?-x*2-1:x*2);
 uint(xyz.length/3);uint(1);uint(faces.length);let prior=[0,0,0];for(let i=0;i<xyz.length;i++){const v=Math.round(xyz[i]*1e4);sg(v-prior[i%3]);prior[i%3]=v;}for(const n of bounds)sg(Math.round(n*1e4));uint(1);uint(0);uint(faces.length);let last=0;for(const f of faces){for(const t of f.slice(0,3)){sg(t-last);last=t;}uint(f[3]);}
 return {bounds,triangles:faces.length,payload:Buffer.from(encoded).toString('base64')};
}
export function createNeutralScene(dir){
 mkdirSync(dir,{recursive:true,mode:0o700});const add=(stem,ext,mime,bytes)=>{const sha256=createHash('sha256').update(bytes).digest('hex'),name=stem+'.'+sha256.slice(0,16)+ext;writeFileSync(join(dir,name),bytes);return {url:'/assets/'+name,sha256,bytes:bytes.length,mime}};
 const insideSpec={...add('interior','.glb','model/gltf-binary',glb(interior)),embeddedImages:0};
 const outsideSpec={...add('window','.glb','model/gltf-binary',glb(outer)),embeddedImages:0,enabled:true,placement:{position:[0,0,0],rotationY:0}};
 const surroundSpec={...add('surround','.glb','model/gltf-binary',glb(surround)),embeddedImages:0,includeInFit:false,pickable:false};
 const viewer=add('hq-viewer','.js','text/javascript;charset=utf-8',readFileSync(join(base,'viewer/portable-controller.js')));
 const lite={...add('neutral-lite','.webp','image/webp',readFileSync(join(base,'viewer/neutral-lite.webp'))),width:1200,height:780,anchors:liteAnchors};
 const cameras={office:{position:[0,2.55,3.45],target:[0,1.2,-.85],fov:65,min_safe_aspect:1.32,orbit:{min_distance:1.5,max_distance:6,min_polar:.25,max_polar:1.48}},top:{position:[0,12,0],target:[0,0,0],up:[0,0,-1],ortho_scale:12},window:{position:[0,1.8,6],target:[0,1.2,0],fov:55,near:.12,far:100},window_orbit:{target:[0,1.5,3],orbit:{min_distance:1.2,max_distance:3.6,min_polar:1.25,max_polar:1.70}},window_left:{position:[-1,1.8,6],target:[0,1.2,0],fov:55},window_right:{position:[1,1.8,6],target:[0,1.2,0],fov:55},overview_fit:{position:[8,7,8],target:[0,0,0],fov:55}};
 const door={spec:{id:'door',world:[-5,0,4]},localBounds:{min:[0,0,-.045],max:[1.2,2.2,.045]},hardwareLocalBounds:[],closedMatrix:[[1,0,0,-5],[0,1,0,0],[0,0,1,4],[0,0,0,1]],portalWidth:1.2,portalTolerance:.1};
 const m={contractVersion:3,units:'meters',up:'Y',scope:'neutral-original-example',interior:insideSpec,window:outsideSpec,surround:surroundSpec,viewer,lite,liteDay:lite,liteVariants:{},anchors:{roles:roleAnchors},cameras,doors:[{id:'door',node:'door_main',axis:[0,1,0],openAngle:1.2}],lighting:{poolReflection:[0,0,0],exterior:[]},cameraCollision:{key:{interior:insideSpec.sha256,window:outsideSpec.sha256,surround:surroundSpec.sha256},settings:{sweepSkin:.006,minRadius:.22,clearanceBeyondNearFrustumCorners:.05},interior:collision(walls),exterior:collision(outer),door,anchors:cameras},roleFocus,roof:{interiorSHA256:insideSpec.sha256,node:'roof',indexCount:36},ambientNodes};
 const file=join(dir,'scene-manifest.json');writeFileSync(file,JSON.stringify(m,null,2)+'\n');return file;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const dir=resolve(process.argv[2]||join(base,'assets/custom'));
 console.log('Original neutral scene generated: '+createNeutralScene(dir));
 console.log('Set assetDirectory and sceneManifest in your existing local config to this directory and its scene-manifest.json; restart. No config was modified.');
}
