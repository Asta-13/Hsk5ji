import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const PALETTE = [0x3b9cff,0x21c99a,0xffad55,0xb18aff,0x43d8e8,0xff7896,0xa7cf5b,0xe0b56b];

function buildStroke(points, centerX, centerY) {
  const valid=(Array.isArray(points)?points:[]).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y));
  if(!valid.length)return null;
  const local=valid.map(p=>new THREE.Vector3(p.x-centerX,centerY-p.y,0));
  if(local.length<2||local.every(p=>p.distanceTo(local[0])<1))return new THREE.SphereGeometry(5.5,18,14);
  const sampled=local.filter((p,i)=>i===0||i===local.length-1||i%2===0);
  const curve=new THREE.CatmullRomCurve3(sampled);
  return new THREE.TubeGeometry(curve,Math.max(16,Math.min(240,sampled.length*3)),5.5,14,false);
}

export function createHanziSentenceLayer(stage) {
  const scene=new THREE.Scene();
  const camera=new THREE.OrthographicCamera(0,1,1,0,1,3000);
  camera.position.set(0,0,1600);
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.15;
  renderer.domElement.className='aw-live3d-canvas aw-hanzi-sentence-canvas';
  renderer.domElement.setAttribute('aria-label','Хуруугаар удирдах 3D ханзны өгүүлбэрийн талбар');
  renderer.domElement.style.pointerEvents='none';
  stage.append(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xeaf5ff,0x263b56,2.2));
  const key=new THREE.DirectionalLight(0xffffff,3.1);key.position.set(-.3,.7,1.2);scene.add(key);
  const fill=new THREE.DirectionalLight(0x9bcfff,1.25);fill.position.set(.8,-.4,.8);scene.add(fill);
  const rim=new THREE.DirectionalLight(0xffdfb0,1.1);rim.position.set(0,.2,-1);scene.add(rim);

  const characters=[];
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
  const dragPlane=new THREE.Plane(new THREE.Vector3(0,0,1),0);
  const hit=new THREE.Vector3(),offset=new THREE.Vector3();
  const cursor=document.createElement('div');
  cursor.className='aw-right-hand-cursor';cursor.hidden=true;cursor.innerHTML='<span>3D</span>';stage.append(cursor);
  const hud=document.createElement('div');
  hud.className='aw-hanzi-sentence-hud';hud.hidden=true;hud.innerHTML='<b>3D ӨГҮҮЛБЭР</b><span data-count>0 ханз</span><small>Баруун гарын эрхий + долоовороор ханзыг барьж зөөнө</small>';stage.append(hud);
  let width=1,height=1,enabled=false,sentenceMode=false,disposed=false,frame=0,resizeObserver=null;
  let rightPinching=false,dragging=null,mouseDragging=null,mouseStart=null;

  function resize(w=stage.clientWidth,h=stage.clientHeight){
    width=Math.max(1,w||1);height=Math.max(1,h||1);
    camera.left=0;camera.right=width;camera.top=0;camera.bottom=height;
    camera.position.set(0,0,1600);camera.lookAt(0,0,0);camera.updateProjectionMatrix();
    renderer.setSize(width,height,false);
  }
  function render(){
    if(disposed||!enabled){frame=0;return;}
    renderer.render(scene,camera);frame=requestAnimationFrame(render);
  }
  function updateHud(){
    hud.querySelector('[data-count]').textContent=characters.length+' ханз';
  }
  function pointRay(x,y){
    const rect=renderer.domElement.getBoundingClientRect();
    pointer.set(((x-rect.left)/rect.width)*2-1,1-((y-rect.top)/rect.height)*2);
    raycaster.setFromCamera(pointer,camera);
  }
  function setCursor(x,y,pinch,active){
    cursor.hidden=!active;
    if(!active)return;
    const rect=stage.getBoundingClientRect();
    cursor.style.left=(x-rect.left)+'px';cursor.style.top=(y-rect.top)+'px';
    cursor.classList.toggle('is-pinching',Boolean(pinch));
  }
  function pickCharacter(x,y){
    pointRay(x,y);
    const meshes=characters.flatMap(item=>item.group.children.filter(child=>child.isMesh));
    const hits=raycaster.intersectObjects(meshes,false);
    if(hits.length)return hits[0].object.userData.characterRoot||hits[0].object.parent;
    const localX=x-stage.getBoundingClientRect().left,localY=y-stage.getBoundingClientRect().top;
    let nearest=null,best=Infinity;
    for(const item of characters){
      const distance=Math.hypot(item.group.position.x-localX,item.group.position.y-localY);
      if(distance<best){best=distance;nearest=item.group;}
    }
    return best<Math.max(90,Math.min(width,height)*.22)?nearest:null;
  }
  function startDrag(x,y){
    const group=pickCharacter(x,y);if(!group)return false;
    dragging=group;pointRay(x,y);
    dragPlane.constant=0;
    if(raycaster.ray.intersectPlane(dragPlane,hit))offset.copy(group.position).sub(hit);
    group.userData.selected=true;
    group.children.forEach(mesh=>{if(mesh.material?.emissive)mesh.material.emissive.setHex(0x173c61);});
    return true;
  }
  function moveDrag(x,y){
    if(!dragging)return;
    pointRay(x,y);
    if(raycaster.ray.intersectPlane(dragPlane,hit)){
      dragging.position.copy(hit).add(offset);
      dragging.position.x=THREE.MathUtils.clamp(dragging.position.x,40,width-40);
      dragging.position.y=THREE.MathUtils.clamp(dragging.position.y,40,height-40);
    }
  }
  function endDrag(){
    if(!dragging)return;
    dragging.userData.selected=false;
    dragging.children.forEach(mesh=>{if(mesh.material?.emissive)mesh.material.emissive.setHex(0x000000);});
    dragging=null;
  }
  function reflow(){
    if(!characters.length)return;
    const gap=24;
    const total=characters.reduce((sum,item)=>sum+item.width,0)+gap*(characters.length-1);
    let x=(width-total)/2;
    characters.forEach(item=>{
      item.group.position.set(x+item.width/2,height*.53,0);
      x+=item.width+gap;
    });
  }
  function addCharacter(character,strokes){
    if(disposed||!character||!Array.isArray(strokes)||!strokes.length)return false;
    const points=strokes.flat().filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y));
    if(!points.length)return false;
    const minX=Math.min(...points.map(p=>p.x)),maxX=Math.max(...points.map(p=>p.x));
    const minY=Math.min(...points.map(p=>p.y)),maxY=Math.max(...points.map(p=>p.y));
    const centerX=(minX+maxX)/2,centerY=(minY+maxY)/2;
    const rawW=Math.max(1,maxX-minX),rawH=Math.max(1,maxY-minY);
    const fit=Math.min(1,112/rawW,112/rawH);
    const group=new THREE.Group();
    group.scale.setScalar(fit);
    group.userData.character=character;
    group.userData.strokeCount=strokes.length;
    group.userData.selected=false;
    strokes.forEach((points,index)=>{
      const geometry=buildStroke(points,centerX,centerY);if(!geometry)return;
      const material=new THREE.MeshPhysicalMaterial({color:PALETTE[characters.length%PALETTE.length],roughness:.2,metalness:.18,clearcoat:1,clearcoatRoughness:.16,emissive:0x071321,emissiveIntensity:.1});
      const mesh=new THREE.Mesh(geometry,material);
      mesh.userData.characterRoot=group;
      mesh.position.z=5+index*.18;
      group.add(mesh);
      const shadow=new THREE.Mesh(geometry.clone(),new THREE.MeshBasicMaterial({color:0x06172b,transparent:true,opacity:.2,depthWrite:false}));
      shadow.scale.setScalar(1.3);shadow.position.z=-3;group.add(shadow);
    });
    const widthPx=Math.max(76,rawW*fit+24);
    const heightPx=Math.max(76,rawH*fit+24);
    const halo=new THREE.Mesh(new THREE.PlaneGeometry(widthPx,heightPx),new THREE.MeshBasicMaterial({color:0x8fc8ff,transparent:true,opacity:.055,depthWrite:false}));
    halo.position.z=-5;group.add(halo);
    scene.add(group);
    characters.push({group,width:widthPx,height:heightPx,character,strokeCount:strokes.length});
    const last=characters[characters.length-2];\n    let x=last?last.group.position.x+last.width/2+24+widthPx/2:width/2;\n    let y=last?last.group.position.y:height*.53;\n    if(x+widthPx/2>width-18){x=Math.max(widthPx/2+18,width*.24);y=Math.min(height-70,y+height*.2);}\n    group.position.set(x,y,0);updateHud();return true;
  }
  function removeCharacter(){
    const item=characters.pop();if(!item)return 0;
    scene.remove(item.group);
    item.group.traverse(object=>{
      if(object.geometry)object.geometry.dispose();
      if(object.material){if(Array.isArray(object.material))object.material.forEach(m=>m.dispose());else object.material.dispose();}
    });
    updateHud();return item.strokeCount;
  }
  function clearCharacters(){
    while(characters.length)removeCharacter();
    endDrag();rightPinching=false;updateHud();
  }
  function setSentenceMode(value){
    sentenceMode=Boolean(value);stage.classList.toggle('aw-live3d-sentence',sentenceMode);
    renderer.domElement.style.pointerEvents=sentenceMode?'auto':'none';
    hud.hidden=!sentenceMode;
    characters.forEach(item=>item.group.visible=sentenceMode);
    if(!sentenceMode){endDrag();rightPinching=false;cursor.hidden=true;}
    else characters.forEach(item=>item.group.visible=true);
  }
  function handControl(x,y,pinch,active=true){
    if(!sentenceMode||!active){setCursor(0,0,false,false);if(rightPinching)endDrag();rightPinching=false;return;}
    setCursor(x,y,pinch,true);
    if(pinch&&!rightPinching)startDrag(x,y);
    if(pinch&&rightPinching)moveDrag(x,y);
    if(!pinch&&rightPinching)endDrag();
    rightPinching=Boolean(pinch);
  }
  function onPointerDown(event){
    if(!sentenceMode||(event.button!==0&&event.pointerType!=='touch'))return;
    if(startDrag(event.clientX,event.clientY)){mouseDragging=true;renderer.domElement.setPointerCapture(event.pointerId);}
    else mouseStart={x:event.clientX,y:event.clientY};
    event.preventDefault();
  }
  function onPointerMove(event){
    if(mouseDragging)moveDrag(event.clientX,event.clientY);
    else if(mouseStart){
      const dx=event.clientX-mouseStart.x,dy=event.clientY-mouseStart.y;
      if(Math.hypot(dx,dy)>2)mouseStart.moved=true;
    }
  }
  function onPointerUp(){
    if(mouseDragging){endDrag();mouseDragging=false;}
    mouseStart=null;
  }
  function onWheel(event){
    if(!sentenceMode)return;
    const delta=event.deltaY<0?1.08:.92;
    characters.forEach(item=>item.group.scale.multiplyScalar(delta));
  }
  renderer.domElement.addEventListener('pointerdown',onPointerDown);
  renderer.domElement.addEventListener('pointermove',onPointerMove);
  renderer.domElement.addEventListener('pointerup',onPointerUp);
  renderer.domElement.addEventListener('pointercancel',onPointerUp);
  renderer.domElement.addEventListener('wheel',onWheel,{passive:true});
  resizeObserver=new ResizeObserver(()=>resize());
  resizeObserver.observe(stage);resize();
  return {
    setEnabled(value){enabled=Boolean(value);renderer.domElement.style.display=enabled?'block':'none';if(!enabled){setSentenceMode(false);cancelAnimationFrame(frame);frame=0;}else if(!frame)render();},
    setSentenceMode,
    isSentenceMode(){return sentenceMode;},
    addCharacter,
    handControl,
    undoCharacter:removeCharacter,
    clearCharacters,
    syncStrokes(){},
    beginStroke(){},
    updateStroke(){},
    finishStroke(){},
    resize,
    clear(){clearCharacters();},
    dispose(){
      if(disposed)return;disposed=true;cancelAnimationFrame(frame);resizeObserver?.disconnect();
      renderer.domElement.removeEventListener('pointerdown',onPointerDown);renderer.domElement.removeEventListener('pointermove',onPointerMove);renderer.domElement.removeEventListener('pointerup',onPointerUp);renderer.domElement.removeEventListener('pointercancel',onPointerUp);renderer.domElement.removeEventListener('wheel',onWheel);
      clearCharacters();renderer.dispose();renderer.domElement.remove();cursor.remove();hud.remove();stage.classList.remove('aw-live3d-sentence');
    }
  };
}
