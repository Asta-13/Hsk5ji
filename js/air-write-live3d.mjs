import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const COLORS = [0x2b83d5,0x12a17b,0xe18b2d,0x9462d0,0x0c91a8,0xd15a72,0x668f36,0xb07b32];
const INK_RADIUS = 5.4;

function buildStroke(points) {
  const valid = (Array.isArray(points) ? points : []).filter(p => Number.isFinite(p.x) && Number.isFinite(p.y));
  if (!valid.length) return null;
  const center = valid.reduce((sum,p)=>({x:sum.x+p.x/valid.length,y:sum.y+p.y/valid.length}),{x:0,y:0});
  if (valid.length < 2 || valid.every(p=>Math.hypot(p.x-valid[0].x,p.y-valid[0].y)<1)) {
    return {center,geometry:new THREE.SphereGeometry(INK_RADIUS,20,16)};
  }
  const sampled = valid.filter((p,i)=>i===0||i===valid.length-1||i%2===0);
  const curve = new THREE.CatmullRomCurve3(sampled.map(p=>new THREE.Vector3(p.x-center.x,center.y-p.y,0)));
  const geometry = new THREE.TubeGeometry(curve,Math.max(12,Math.min(220,sampled.length*3)),INK_RADIUS,16,false);
  return {center,geometry};
}

export function createLiveStrokeLayer(stage) {
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0,1,1,0,0.1,3000);
  const renderer = new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.domElement.className='aw-live3d-canvas';
  renderer.domElement.setAttribute('aria-label','Live 3D ханз зураас угсрах талбар');
  stage.append(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xeaf5ff,0x263b56,2.25));
  const keyLight=new THREE.DirectionalLight(0xffffff,3.0);keyLight.position.set(-.35,.8,1.2);scene.add(keyLight);
  const fillLight=new THREE.DirectionalLight(0x9bcfff,1.15);fillLight.position.set(.8,-.35,.65);scene.add(fillLight);
  const rimLight=new THREE.DirectionalLight(0xffdfb0,1.0);rimLight.position.set(0,.25,-1);scene.add(rimLight);

  const group=new THREE.Group();scene.add(group);
  const pieces=[];
  const raycaster=new THREE.Raycaster(), pointer=new THREE.Vector2();
  const dragPlane=new THREE.Plane(new THREE.Vector3(0,0,1),0);
  const hit=new THREE.Vector3(), offset=new THREE.Vector3();
  let width=1,height=1,enabled=false,assembly=false,disposed=false,dragging=null,rotating=false,pointerStart=null,frame=0,resizeObserver=null;
  let viewYaw=0,viewPitch=0,viewZoom=1;
  const guides=[];
  const progress=document.createElement('div');
  progress.className='aw-live3d-progress';progress.hidden=true;progress.setAttribute('aria-live','polite');stage.append(progress);
  const controls=document.createElement('div');
  controls.className='aw-live3d-controls';controls.hidden=true;
  controls.innerHTML='<button type="button" data-view="zoom-out" aria-label="3D дүрсийг холдуулах" title="Холдуулах">−</button><button type="button" data-view="zoom-in" aria-label="3D дүрсийг ойртуулах" title="Ойртуулах">+</button><button type="button" data-view="reset" aria-label="3D харах өнцгийг тэглэх" title="Өнцгийг тэглэх">⟲</button>';
  stage.append(controls);

  function updateCamera(){
    const cx=width/2,cy=height/2,distance=Math.max(width,height)*1.65;
    const cp=Math.cos(viewPitch);
    camera.left=0;camera.right=width;camera.top=height;camera.bottom=0;
    camera.position.set(cx+Math.sin(viewYaw)*cp*distance,cy+Math.sin(viewPitch)*distance,Math.cos(viewYaw)*cp*distance);
    camera.up.set(0,1,0);camera.lookAt(cx,cy,0);camera.zoom=viewZoom;camera.updateProjectionMatrix();
  }
  function render(){if(disposed||!enabled){frame=0;return;}renderer.render(scene,camera);frame=requestAnimationFrame(render);}
  function clearGuides(){for(const guide of guides){if(!guide)continue;group.remove(guide);guide.geometry?.dispose();guide.material?.dispose();}guides.length=0;}
  function createGuides(){
    clearGuides();
    pieces.forEach((piece,index)=>{if(!piece)return;const guide=new THREE.Mesh(piece.geometry.clone(),new THREE.MeshBasicMaterial({color:0x8bb7e2,transparent:true,opacity:.24,depthWrite:false}));guide.position.copy(piece.userData.home);guide.scale.copy(piece.scale);guide.position.z=-4;group.add(guide);guides[index]=guide;});
  }
  function setSize(w,h){
    width=Math.max(1,w||stage.clientWidth||1);height=Math.max(1,h||stage.clientHeight||1);
    updateCamera();renderer.setSize(width,height,false);
  }
  function setPointer(event){
    const rect=renderer.domElement.getBoundingClientRect();
    pointer.x=((event.clientX-rect.left)/rect.width)*2-1;
    pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;
    raycaster.setFromCamera(pointer,camera);
  }
  function setPieceGeometry(piece,built){
    piece.geometry?.dispose();piece.geometry=built.geometry;
    const shadow=piece.userData.shadow;
    shadow.geometry?.dispose();shadow.geometry=built.geometry.clone();shadow.geometry.scale(1.24,1.24,1.24);
  }
  function updatePiece(piece,points){
    const built=buildStroke(points);if(!built)return;
    setPieceGeometry(piece,built);
    piece.position.set(built.center.x,height-built.center.y,assembly?2:0);
    piece.userData.shadow.position.copy(piece.position);piece.userData.shadow.position.z-=3.2;
    piece.userData.home.set(piece.position.x,piece.position.y,0);
    piece.userData.originalHome ||= new THREE.Vector3();
    piece.userData.originalHome.set(piece.position.x,piece.position.y,0);
    piece.userData.sourcePoints = points.map(point => ({x:point.x,y:point.y}));
    piece.visible=true;
  }
  function addPiece(index,points){
    const built=buildStroke(points);if(!built){pieces[index]=null;return null;}
    const shadow=new THREE.Mesh(built.geometry.clone().scale(1.24,1.24,1.24),new THREE.MeshBasicMaterial({color:0x06172b,transparent:true,opacity:.3,depthWrite:false}));
    const material=new THREE.MeshPhysicalMaterial({color:COLORS[index%COLORS.length],roughness:.24,metalness:.16,clearcoat:.9,clearcoatRoughness:.2,emissive:0x071321,emissiveIntensity:.12});
    const mesh=new THREE.Mesh(built.geometry,material);
    mesh.position.set(built.center.x,height-built.center.y,0);
    shadow.position.copy(mesh.position);shadow.position.z-=3.2;
    mesh.userData.shadow=shadow;
    mesh.userData.home=new THREE.Vector3(mesh.position.x,mesh.position.y,0);
    mesh.userData.originalHome=mesh.userData.home.clone();
    mesh.userData.sourcePoints=points.map(point=>({x:point.x,y:point.y}));
    mesh.userData.solved=false;mesh.userData.index=index;
    group.add(shadow,mesh);pieces[index]=mesh;
    return mesh;
  }
  function removeAfter(length){
    while(pieces.length>length){
      const p=pieces.pop();if(!p)continue;
      group.remove(p);group.remove(p.userData.shadow);
      p.geometry?.dispose();p.material?.dispose();p.userData.shadow?.geometry?.dispose();p.userData.shadow?.material?.dispose();
    }
  }
  function syncStrokes(strokes){
    if(disposed)return;
    removeAfter(strokes.length);
    strokes.forEach((points,index)=>{
      if(points.length<2)return;
      const existing=pieces[index];
      if(existing){if(!assembly)updatePiece(existing,points);}
      else addPiece(index,points);
    });
    if(assembly){createGuides();scatter();}
  }
  function beginStroke(index,points=[]){if(!enabled||assembly)return;removeAfter(index);addPiece(index,points);}
  function updateStroke(index,points){if(!enabled||assembly)return;const piece=pieces[index];if(!piece)addPiece(index,points);else updatePiece(piece,points);}
  function finishStroke(index,points){if(points?.length)updateStroke(index,points);}
  function centerPieces(){
    const valid=pieces.filter(piece=>piece?.userData.sourcePoints?.length);
    if(!valid.length)return;
    const all=valid.flatMap(piece=>piece.userData.sourcePoints);
    const minX=Math.min(...all.map(point=>point.x)),maxX=Math.max(...all.map(point=>point.x));
    const minY=Math.min(...all.map(point=>point.y)),maxY=Math.max(...all.map(point=>point.y));
    const rangeX=Math.max(1,maxX-minX),rangeY=Math.max(1,maxY-minY);
    const scale=THREE.MathUtils.clamp(Math.min(width*.68/rangeX,height*.68/rangeY),.55,3.8);
    const centerX=(minX+maxX)/2,centerY=(minY+maxY)/2;
    pieces.forEach(piece=>{
      if(!piece)return;
      const original=piece.userData.originalHome;
      piece.scale.setScalar(scale);
      piece.userData.shadow.scale.setScalar(scale);
      piece.position.set(width/2+(original.x-centerX)*scale,height/2+(original.y-(height-centerY))*scale,2);
      piece.userData.home.copy(piece.position);piece.userData.home.z=0;
    });
  }
  function restoreOriginalPieces(){
    pieces.forEach(piece=>{
      if(!piece)return;
      piece.scale.setScalar(1);piece.userData.shadow.scale.setScalar(1);
      piece.position.copy(piece.userData.originalHome);piece.userData.home.copy(piece.userData.originalHome);
      piece.userData.solved=false;piece.material.emissive.setHex(0x000000);
      piece.userData.shadow.position.copy(piece.position);piece.userData.shadow.position.z-=3.2;
    });
  }
  function scatter(){
    pieces.forEach((piece,index)=>{
      if(!piece)return;
      const angle=index*2.399,distance=Math.min(150,Math.max(62,Math.min(width,height)*.19));
      const dx=Math.cos(angle)*distance,dy=Math.sin(angle)*distance;
      piece.position.set(THREE.MathUtils.clamp(piece.userData.home.x+dx,22,width-22),THREE.MathUtils.clamp(piece.userData.home.y+dy,22,height-22),8+(index%4)*2);
      piece.userData.shadow.position.copy(piece.position);piece.userData.shadow.position.z-=3.2;
      piece.userData.solved=false;piece.material.emissive.setHex(0x10263a);
    });
  }
  function setAssemblyMode(value){
    assembly=Boolean(value);stage.classList.toggle('aw-live3d-assembling',assembly);
    renderer.domElement.style.pointerEvents=assembly?'auto':'none';
    progress.hidden=!assembly;controls.hidden=!assembly;
    if(assembly){centerPieces();createGuides();scatter();updateProgress();resetView();}
    else{clearGuides();restoreOriginalPieces();rotating=false;dragging=null;}
  }
  function updateProgress(){
    const solved=pieces.filter(p=>p?.userData.solved).length,total=pieces.filter(Boolean).length;
    progress.textContent=solved===total&&total?'🎉 Бүгд угсрагдлаа!':`🧩 ${solved} / ${total} зураас угсарсан · Хоосон хэсгийг чирж өнцгийг эргүүл`;
    stage.dataset.aw3dProgress=solved+'/'+total;
    if(total&&solved===total)stage.dataset.aw3dComplete='true';else delete stage.dataset.aw3dComplete;
  }
  function resetView(){viewYaw=0;viewPitch=0;viewZoom=1;updateCamera();}
  function onDown(event){
    if(!assembly||(event.button!==0&&event.pointerType!=='touch'))return;
    setPointer(event);
    const hits=raycaster.intersectObjects(pieces.filter(p=>p&&!p.userData.solved),false);
    pointerStart={x:event.clientX,y:event.clientY,yaw:viewYaw,pitch:viewPitch};
    if(hits.length){
      dragging=hits[0].object;
      dragPlane.constant=-dragging.position.z;
      if(raycaster.ray.intersectPlane(dragPlane,hit))offset.copy(dragging.position).sub(hit);
      dragging.material.emissive.setHex(0x245b8d);
    }else rotating=true;
    renderer.domElement.setPointerCapture(event.pointerId);event.preventDefault();
  }
  function onMove(event){
    if(!assembly||!pointerStart)return;
    if(dragging){
      setPointer(event);
      if(raycaster.ray.intersectPlane(dragPlane,hit)){
        dragging.position.copy(hit).add(offset);
        dragging.userData.shadow.position.copy(dragging.position);dragging.userData.shadow.position.z-=3.2;
      }
    }else if(rotating){
      viewYaw=pointerStart.yaw+(event.clientX-pointerStart.x)*.007;
      viewPitch=THREE.MathUtils.clamp(pointerStart.pitch+(event.clientY-pointerStart.y)*.006,-.72,.72);
      updateCamera();
    }
  }
  function onUp(){
    if(dragging){
      const home=dragging.userData.home,distance=Math.hypot(dragging.position.x-home.x,dragging.position.y-home.y);
      const snap=Math.max(38,Math.min(width,height)*.065);
      if(distance<=snap){dragging.position.copy(home);dragging.userData.solved=true;}
      dragging.userData.shadow.position.copy(dragging.position);dragging.userData.shadow.position.z-=3.2;
      dragging.material.emissive.setHex(0x000000);dragging=null;updateProgress();
    }
    rotating=false;pointerStart=null;
  }
  function onWheel(event){if(!assembly)return;event.preventDefault();viewZoom=THREE.MathUtils.clamp(viewZoom*(event.deltaY<0?1.12:.89),.65,2.8);updateCamera();}
  function onControl(event){
    const action=event.target.closest('[data-view]')?.dataset.view;if(!action)return;
    if(action==='zoom-in')viewZoom=Math.min(2.8,viewZoom*1.25);
    if(action==='zoom-out')viewZoom=Math.max(.65,viewZoom/1.25);
    if(action==='reset')resetView();else updateCamera();
  }
  renderer.domElement.addEventListener('pointerdown',onDown);
  renderer.domElement.addEventListener('pointermove',onMove);
  renderer.domElement.addEventListener('pointerup',onUp);
  renderer.domElement.addEventListener('pointercancel',onUp);
  renderer.domElement.addEventListener('wheel',onWheel,{passive:false});
  controls.addEventListener('click',onControl);
  resizeObserver=new ResizeObserver(()=>setSize(stage.clientWidth,stage.clientHeight));
  resizeObserver.observe(stage);setSize(stage.clientWidth,stage.clientHeight);
  return {
    setEnabled(value){enabled=Boolean(value);renderer.domElement.style.display=enabled?'block':'none';if(!enabled){setAssemblyMode(false);cancelAnimationFrame(frame);frame=0;}else if(!frame)render();},
    setAssemblyMode,
    isAssemblyMode(){return assembly;},
    beginStroke,updateStroke,finishStroke,syncStrokes,
    clear(){removeAfter(0);clearGuides();progress.hidden=true;controls.hidden=true;delete stage.dataset.aw3dProgress;delete stage.dataset.aw3dComplete;},
    resize:setSize,
    dispose(){
      if(disposed)return;disposed=true;cancelAnimationFrame(frame);resizeObserver?.disconnect();
      renderer.domElement.removeEventListener('pointerdown',onDown);renderer.domElement.removeEventListener('pointermove',onMove);renderer.domElement.removeEventListener('pointerup',onUp);renderer.domElement.removeEventListener('pointercancel',onUp);renderer.domElement.removeEventListener('wheel',onWheel);
      controls.removeEventListener('click',onControl);pieces.forEach(p=>{p?.geometry?.dispose();p?.material?.dispose();p?.userData.shadow?.geometry?.dispose();p?.userData.shadow?.material?.dispose();});
      clearGuides();progress.remove();controls.remove();renderer.dispose();renderer.domElement.remove();stage.classList.remove('aw-live3d-assembling');
    }
  };
}
