import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const COLORS = [0x2b83d5,0x12a17b,0xe18b2d,0x9462d0,0x0c91a8,0xd15a72,0x668f36,0xb07b32];

function buildStroke(points) {
  const valid = (Array.isArray(points) ? points : []).filter(p => Number.isFinite(p.x) && Number.isFinite(p.y));
  if (!valid.length) return null;
  const center = valid.reduce((sum,p)=>({x:sum.x+p.x/valid.length,y:sum.y+p.y/valid.length}),{x:0,y:0});
  if (valid.length < 2 || valid.every(p=>Math.hypot(p.x-valid[0].x,p.y-valid[0].y)<1)) {
    return {center,geometry:new THREE.SphereGeometry(4.8,12,10)};
  }
  const sampled = valid.filter((p,i)=>i===0||i===valid.length-1||i%2===0);
  const curve = new THREE.CatmullRomCurve3(sampled.map(p=>new THREE.Vector3(p.x-center.x,center.y-p.y,0)));
  const geometry = new THREE.TubeGeometry(curve,Math.max(8,Math.min(180,sampled.length*2)),4.8,8,false);
  return {center,geometry};
}

export function createLiveStrokeLayer(stage) {
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0,1,1,0,0.1,2000);
  camera.position.set(.5,.5,500);
  camera.lookAt(.5,.5,0);
  const renderer = new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.setClearColor(0x000000,0);
  renderer.domElement.className='aw-live3d-canvas';
  renderer.domElement.setAttribute('aria-label','Live 3D ханз зураас угсрах талбар');
  stage.append(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xffffff,0x70859a,2.1));
  const light=new THREE.DirectionalLight(0xffffff,1.8);light.position.set(-.3,.7,1);scene.add(light);
  const group=new THREE.Group();scene.add(group);
  const pieces=[];
  const raycaster=new THREE.Raycaster(), pointer=new THREE.Vector2(), plane=new THREE.Plane(new THREE.Vector3(0,0,1),0);
  const hit=new THREE.Vector3(), offset=new THREE.Vector3();
  let width=1,height=1,enabled=false,assembly=false,disposed=false,dragging=null,frame=0,resizeObserver=null;
  const guides=[];
  const progress=document.createElement('div');progress.className='aw-live3d-progress';progress.hidden=true;progress.setAttribute('aria-live','polite');stage.append(progress);
  function render(){if(disposed||!enabled){frame=0;return;}renderer.render(scene,camera);frame=requestAnimationFrame(render);}
  function clearGuides(){for(const guide of guides){if(!guide)continue;group.remove(guide);guide.geometry?.dispose();guide.material?.dispose();}guides.length=0;}
  function createGuides(){
    clearGuides();
    pieces.forEach((piece,index)=>{if(!piece)return;const guide=new THREE.Mesh(piece.geometry.clone(),new THREE.MeshBasicMaterial({color:0x16324c,transparent:true,opacity:.3,depthWrite:false}));guide.position.copy(piece.userData.home);guide.position.z=-2;group.add(guide);guides[index]=guide;});
  }
  function setSize(w,h){
    width=Math.max(1,w||stage.clientWidth||1);height=Math.max(1,h||stage.clientHeight||1);
    camera.left=0;camera.right=width;camera.top=height;camera.bottom=0;camera.position.set(width/2,height/2,500);camera.lookAt(width/2,height/2,0);camera.updateProjectionMatrix();
    renderer.setSize(width,height,false);
  }
  function setPointer(event){
    const rect=renderer.domElement.getBoundingClientRect();
    pointer.x=((event.clientX-rect.left)/rect.width)*2-1;
    pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;
    raycaster.setFromCamera(pointer,camera);
  }
  function updatePiece(piece,points){
    const built=buildStroke(points);if(!built)return;
    if(piece.geometry)piece.geometry.dispose();
    piece.geometry=built.geometry;
    piece.position.set(built.center.x,height-built.center.y,assembly?2:0);
    piece.userData.home.set(piece.position.x,piece.position.y,0);
    piece.visible=true;
  }
  function addPiece(index,points){
    const built=buildStroke(points);if(!built){pieces[index]=null;return null;}
    const material=new THREE.MeshStandardMaterial({color:COLORS[index%COLORS.length],roughness:.32,metalness:.12});
    const mesh=new THREE.Mesh(built.geometry,material);
    mesh.position.set(built.center.x,height-built.center.y,0);
    mesh.userData.home=new THREE.Vector3(mesh.position.x,mesh.position.y,0);
    mesh.userData.solved=false;mesh.userData.index=index;
    group.add(mesh);pieces[index]=mesh;
    return mesh;
  }
  function removeAfter(length){
    while(pieces.length>length){
      const p=pieces.pop();if(!p)continue;group.remove(p);p.geometry?.dispose();p.material?.dispose();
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
  function beginStroke(index,points=[]){
    if(!enabled||assembly)return;
    removeAfter(index);
    addPiece(index,points);
  }
  function updateStroke(index,points){
    if(!enabled||assembly)return;
    let piece=pieces[index];
    if(!piece)piece=addPiece(index,points);
    else updatePiece(piece,points);
  }
  function finishStroke(index,points){
    if(points?.length)updateStroke(index,points);
  }
  function scatter(){
    pieces.forEach((piece,index)=>{
      if(!piece)return;
      const angle=index*2.399;
      const distance=Math.min(150,Math.max(62,Math.min(width,height)*.19));
      const dx=Math.cos(angle)*distance,dy=Math.sin(angle)*distance;
      piece.position.set(
        THREE.MathUtils.clamp(piece.userData.home.x+dx,22,width-22),
        THREE.MathUtils.clamp(piece.userData.home.y+dy,22,height-22),
        3+(index%4)*.6
      );
      piece.userData.solved=false;
      piece.material.emissive.setHex(0x10263a);
    });
  }
  function setAssemblyMode(value){
    assembly=Boolean(value);
    stage.classList.toggle('aw-live3d-assembling',assembly);
    renderer.domElement.style.pointerEvents=assembly?'auto':'none';
    progress.hidden=!assembly;
    if(assembly){createGuides();scatter();updateProgress();}
    else {clearGuides();pieces.forEach(piece=>{if(piece){piece.position.copy(piece.userData.home);piece.userData.solved=false;piece.material.emissive.setHex(0x000000);}});}
  }
  function updateProgress(){
    const solved=pieces.filter(p=>p?.userData.solved).length,total=pieces.filter(Boolean).length;
    progress.textContent=solved===total&&total?'🎉 Бүгд угсрагдлаа!':`🧩 ${solved} / ${total} зураас угсарсан`;
    stage.dataset.aw3dProgress=solved+'/'+total;
    if(total&&solved===total)stage.dataset.aw3dComplete='true';else delete stage.dataset.aw3dComplete;
  }
  function onDown(event){
    if(!assembly||event.button!==0)return;
    setPointer(event);
    const hits=raycaster.intersectObjects(pieces.filter(p=>p&&!p.userData.solved),false);
    if(!hits.length)return;
    dragging=hits[0].object;
    if(raycaster.ray.intersectPlane(plane,hit))offset.copy(dragging.position).sub(hit);
    dragging.material.emissive.setHex(0x1c4568);
    renderer.domElement.setPointerCapture(event.pointerId);
    event.preventDefault();
  }
  function onMove(event){
    if(!assembly||!dragging)return;
    setPointer(event);
    if(raycaster.ray.intersectPlane(plane,hit)){
      dragging.position.copy(hit).add(offset);
      dragging.position.z=3;
    }
  }
  function onUp(){
    if(!dragging)return;
    const home=dragging.userData.home;
    const distance=Math.hypot(dragging.position.x-home.x,dragging.position.y-home.y);
    const snap=Math.max(34,Math.min(width,height)*.055);
    if(distance<=snap){dragging.position.copy(home);dragging.userData.solved=true;}
    dragging.material.emissive.setHex(0x000000);
    updateProgress();
    dragging=null;
  }
  renderer.domElement.addEventListener('pointerdown',onDown);
  renderer.domElement.addEventListener('pointermove',onMove);
  renderer.domElement.addEventListener('pointerup',onUp);
  renderer.domElement.addEventListener('pointercancel',onUp);
  resizeObserver=new ResizeObserver(()=>setSize(stage.clientWidth,stage.clientHeight));
  resizeObserver.observe(stage);setSize(stage.clientWidth,stage.clientHeight);
  return {
    setEnabled(value){enabled=Boolean(value);renderer.domElement.style.display=enabled?'block':'none';if(!enabled){setAssemblyMode(false);cancelAnimationFrame(frame);frame=0;}else if(!frame)render();},
    setAssemblyMode,
    isAssemblyMode(){return assembly;},
    beginStroke,updateStroke,finishStroke,syncStrokes,
    clear(){removeAfter(0);clearGuides();progress.hidden=true;delete stage.dataset.aw3dProgress;delete stage.dataset.aw3dComplete;},
    resize:setSize,
    dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(frame);resizeObserver?.disconnect();renderer.domElement.removeEventListener('pointerdown',onDown);renderer.domElement.removeEventListener('pointermove',onMove);renderer.domElement.removeEventListener('pointerup',onUp);renderer.domElement.removeEventListener('pointercancel',onUp);pieces.forEach(p=>{p?.geometry?.dispose();p?.material?.dispose();});clearGuides();progress.remove();renderer.dispose();renderer.domElement.remove();stage.classList.remove('aw-live3d-assembling');}
  };
}
