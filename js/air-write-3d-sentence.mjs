import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

function createRoundedTileGeometry(width,height,depth,radius) {
  const x=width/2,y=height/2,r=Math.min(radius,x,y);
  const shape=new THREE.Shape();
  shape.moveTo(-x+r,-y);
  shape.lineTo(x-r,-y);shape.quadraticCurveTo(x,-y,x,-y+r);
  shape.lineTo(x,y-r);shape.quadraticCurveTo(x,y,x-r,y);
  shape.lineTo(-x+r,y);shape.quadraticCurveTo(-x,y,-x,y-r);
  shape.lineTo(-x,-y+r);shape.quadraticCurveTo(-x,-y,-x+r,-y);
  const geometry=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:4,steps:1,bevelSize:2.5,bevelThickness:2.5,curveSegments:8});
  geometry.center();
  return geometry;
}

function createGlyphTexture(character) {
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=512;
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,512,512);
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='600 344px "Noto Sans CJK SC","Microsoft YaHei","PingFang SC","SimHei",sans-serif';
  ctx.lineJoin='round';ctx.lineCap='round';
  ctx.shadowColor='#071a31';ctx.shadowBlur=15;ctx.shadowOffsetX=8;ctx.shadowOffsetY=12;
  ctx.lineWidth=18;ctx.strokeStyle='#102c4a';ctx.strokeText(character,256,260,430);
  ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetX=0;ctx.shadowOffsetY=0;
  const gradient=ctx.createLinearGradient(130,95,390,420);
  gradient.addColorStop(0,'#fff8d9');gradient.addColorStop(.42,'#ffe08a');gradient.addColorStop(1,'#e9a83c');
  ctx.fillStyle=gradient;ctx.fillText(character,256,260,430);
  ctx.lineWidth=3;ctx.strokeStyle='#fff4ce';ctx.strokeText(character,256,260,430);
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=8;
  return texture;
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
  renderer.domElement.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    enabled = false;
    cancelAnimationFrame(frame);
    frame = 0;
    sentenceMode = false;
    stage.classList.remove('aw-live3d-active', 'aw-live3d-sentence');
    renderer.domElement.style.display = 'none';
    cursor.hidden = true;
    hud.hidden = true;
    const inkCanvas = stage.querySelector('#drawCanvas');
    if (inkCanvas) inkCanvas.style.opacity = '1';
  }, { once: true });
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
  function addCharacter(character,strokeCount=1){
    if(disposed||typeof character!=='string'||!character.trim())return false;
    const group=new THREE.Group();
    group.userData.character=character;
    group.userData.strokeCount=Math.max(1,Number(strokeCount)||1);
    group.userData.selected=false;
    const tile=new THREE.Mesh(
      createRoundedTileGeometry(124,124,22,12),
      new THREE.MeshPhysicalMaterial({color:0x17436a,roughness:.24,metalness:.34,clearcoat:1,clearcoatRoughness:.12})
    );
    tile.position.z=0;
    group.add(tile);
    const texture=createGlyphTexture(character);
    const glyph=new THREE.Mesh(
      new THREE.PlaneGeometry(108,108),
      new THREE.MeshBasicMaterial({map:texture,transparent:true,toneMapped:false,depthWrite:false})
    );
    glyph.position.z=14.2;
    glyph.renderOrder=2;
    group.add(glyph);
    const index=characters.length;
    const cell=142,columns=Math.max(1,Math.floor((width-32)/cell));
    const row=Math.floor(index/columns),column=index%columns;
    const rowCount=Math.min(columns,index-row*columns);
    const rowWidth=rowCount*cell-18;
    const x=(width-rowWidth)/2+column*cell+62;
    const totalRows=Math.ceil((index+1)/columns);
    const y=height*.52+(row-(totalRows-1)/2)*cell;
    scene.add(group);
    group.position.set(x,y,0);
    characters.push({group,width:124,height:124,character,strokeCount:group.userData.strokeCount});
    updateHud();return true;
  }
  function removeCharacter(){
    const item=characters.pop();if(!item)return 0;
    scene.remove(item.group);
    item.group.traverse(object=>{
      if(object.geometry)object.geometry.dispose();
      if(object.material){if(Array.isArray(object.material))object.material.forEach(m=>{m.map?.dispose();m.dispose();});else{object.material.map?.dispose();object.material.dispose();}}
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
