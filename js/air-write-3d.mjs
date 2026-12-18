import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const snapDistance = 0.82;
let activeCleanup = null;

function makeStrokeGeometry(points, scale, height) {
  const mapped = points.map(point => new THREE.Vector3(
    (point.x - scale.centerX) * scale.fitScale * scale.unit,
    (scale.centerY - point.y) * scale.fitScale * scale.unit,
    0
  ));
  const center = mapped.reduce((sum, point) => sum.add(point), new THREE.Vector3()).multiplyScalar(1 / mapped.length);
  const local = mapped.map(point => point.sub(center));
  if (local.length === 1 || local.every(point => point.distanceTo(local[0]) < 0.015)) {
    const geometry = new THREE.SphereGeometry(0.13, 14, 10);
    return { geometry, center };
  }
  const curve = new THREE.CatmullRomCurve3(local);
  const segments = Math.max(12, Math.min(160, local.length * 3));
  return { geometry: new THREE.TubeGeometry(curve, segments, 0.115, 10, false), center };
}

export function openStrokeAssembler(strokes, dimensions = {}) {
  activeCleanup?.();
  const cleanStrokes = (Array.isArray(strokes) ? strokes : []).filter(points => Array.isArray(points) && points.length > 1);
  if (!cleanStrokes.length) return;
  const width = Math.max(1, Number(dimensions.width) || 900);
  const height = Math.max(1, Number(dimensions.height) || 520);
  const allPoints = cleanStrokes.flat();
  const minX = Math.min(...allPoints.map(point => point.x));
  const maxX = Math.max(...allPoints.map(point => point.x));
  const minY = Math.min(...allPoints.map(point => point.y));
  const maxY = Math.max(...allPoints.map(point => point.y));
  const rangeX = Math.max(1, maxX - minX);
  const rangeY = Math.max(1, maxY - minY);
  const fitScale = Math.min(8, (width * 0.72) / rangeX, (height * 0.68) / rangeY);
  const geometryScale = { width, unit: 9 / height, centerX: (minX + maxX) / 2, centerY: (minY + maxY) / 2, fitScale };
  const overlay = document.createElement('div');
  overlay.className = 'aw3d-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'aw3dTitle');
  overlay.innerHTML = `
    <section class="aw3d-panel">
      <header class="aw3d-head">
        <div><h2 id="aw3dTitle">3D зураас угсрах лаборатори</h2><p>Ханз голдоо томоор харагдана. Хуруугаараа өнгөт зураасыг чирж байрлуулаарай.</p></div>
        <button class="aw3d-close" type="button" aria-label="Хаах">✕</button>
      </header>
      <div class="aw3d-viewport" aria-label="3D ханз угсрах талбар"><p class="aw3d-hint">☝️ Хуруугаараа өнгөт зураасыг барьж чирээд бүдэг дүрстэй тааруул. Хоосон хэсгийг чирвэл 3D өнцөг эргэнэ.</p></div>
      <footer class="aw3d-foot"><p class="aw3d-status" aria-live="polite">Зураасуудыг анхны байрлалд нь эвлүүлээрэй.</p><div class="aw3d-actions"><button class="aw3d-reset" type="button">↺ Дахин тараах</button><button class="aw3d-show" type="button">Бүгдийг харуулах</button><button class="aw3d-primary aw3d-close" type="button">Дуусгах</button></div></footer>
    </section>`;
  document.body.append(overlay);
  const viewport = overlay.querySelector('.aw3d-viewport');
  const status = overlay.querySelector('.aw3d-status');
  const resetButton = overlay.querySelector('.aw3d-reset');
  const showButton = overlay.querySelector('.aw3d-show');
  const closeButtons = overlay.querySelectorAll('.aw3d-close');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xeaf1f9);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 20);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.domElement.style.touchAction = 'none';
  renderer.domElement.style.userSelect = 'none';
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  viewport.prepend(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8ba1b9, 2.0));
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
  keyLight.position.set(-4, 7, 10);
  scene.add(keyLight);
  const root = new THREE.Group();
  scene.add(root);
  const pieces = [];
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hitPoint = new THREE.Vector3();
  const dragOffset = new THREE.Vector3();
  const palette = [0x2563a6,0x16856b,0xd17a24,0x8055b7,0x0e7490,0xb64d64,0x587a35,0x9a682c];
  let dragging = null, rotating = false, pointerStart = null, animationFrame = 0, disposed = false;
  let solved = 0;

  cleanStrokes.forEach((points, index) => {
    const built = makeStrokeGeometry(points, geometryScale, height);
    const home = built.center.clone();
    const material = new THREE.MeshStandardMaterial({ color: palette[index % palette.length], roughness: 0.34, metalness: 0.12 });
    const ghost = new THREE.Mesh(built.geometry.clone(), new THREE.MeshStandardMaterial({ color: 0x7890aa, transparent: true, opacity: 0.16, roughness: 0.9 }));
    ghost.position.copy(home);
    root.add(ghost);
    const mesh = new THREE.Mesh(built.geometry, material);
    const angle = index * 2.399;
    const distance = 1.7 + (index % 4) * 0.62;
    mesh.position.copy(home).add(new THREE.Vector3(Math.cos(angle) * distance, Math.sin(angle) * distance, 0.35 + (index % 3) * 0.12));
    mesh.userData.home = home.clone();
    mesh.userData.solved = false;
    mesh.userData.index = index;
    root.add(mesh);
    pieces.push(mesh);
  });

  function updateStatus() {
    solved = pieces.filter(piece => piece.userData.solved).length;
    status.textContent = solved === pieces.length
      ? '🎉 Бүх зураас зөв байрлалдаа орлоо! Ханз бүрэн угсрагдлаа.'
      : `Угсарсан: ${solved} / ${pieces.length} зураас · Бүдэг дүрсийг чиглүүлэг болгоорой.`;
    showButton.disabled = solved === pieces.length;
  }
  function resetPieces() {
    pieces.forEach((piece, index) => {
      const angle = index * 2.399;
      const distance = 1.7 + (index % 4) * 0.62;
      piece.position.copy(piece.userData.home).add(new THREE.Vector3(Math.cos(angle) * distance, Math.sin(angle) * distance, 0.35 + (index % 3) * 0.12));
      piece.userData.solved = false;
      piece.material.emissive.setHex(0x000000);
    });
    root.rotation.set(0, 0, 0);
    updateStatus();
  }
  function resize() {
    const rect = viewport.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
    renderer.setSize(rect.width, rect.height, false);
  }
  function setPointer(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
  }
  function onPointerDown(event) {
    if (event.button !== 0 && event.pointerType !== 'touch') return;
    setPointer(event);
    const hits = raycaster.intersectObjects(pieces.filter(piece => !piece.userData.solved), false);
    pointerStart = { x: event.clientX, y: event.clientY, rotationX: root.rotation.x, rotationY: root.rotation.y };
    if (hits.length) {
      dragging = hits[0].object;
      const worldNormal = new THREE.Vector3(0, 0, 1).applyQuaternion(root.quaternion).normalize();
      const worldOrigin = root.localToWorld(new THREE.Vector3(0, 0, 0));
      dragPlane.setFromNormalAndCoplanarPoint(worldNormal, worldOrigin);
      if (raycaster.ray.intersectPlane(dragPlane, hitPoint)) {
        const localHit = root.worldToLocal(hitPoint.clone());
        dragOffset.copy(dragging.position).sub(localHit);
      }
      dragging.material.emissive.setHex(0x183b62);
      renderer.domElement.setPointerCapture(event.pointerId);
    } else {
      rotating = true;
      renderer.domElement.setPointerCapture(event.pointerId);
    }
    event.preventDefault();
  }
  function onPointerMove(event) {
    if (!pointerStart || (!dragging && !rotating)) return;
    if (dragging) {
      setPointer(event);
      if (raycaster.ray.intersectPlane(dragPlane, hitPoint)) {
        const localHit = root.worldToLocal(hitPoint.clone());
        dragging.position.copy(localHit).add(dragOffset);
        dragging.position.z = Math.max(0.28, dragging.position.z);
      }
    } else {
      root.rotation.y = pointerStart.rotationY + (event.clientX - pointerStart.x) * 0.006;
      root.rotation.x = pointerStart.rotationX + (event.clientY - pointerStart.y) * 0.006;
    }
  }
  function onPointerUp() {
    if (dragging) {
      const home = dragging.userData.home;
      const dx = dragging.position.x - home.x, dy = dragging.position.y - home.y;
      if (Math.hypot(dx, dy) <= snapDistance) {
        dragging.position.copy(home);
        dragging.userData.solved = true;
      }
      dragging.material.emissive.setHex(0x000000);
      dragging = null;
      updateStatus();
    }
    rotating = false;
    pointerStart = null;
  }
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('pointercancel', onPointerUp);
  resetButton.addEventListener('click', resetPieces);
  showButton.addEventListener('click', () => {
    pieces.forEach(piece => { piece.position.copy(piece.userData.home); piece.userData.solved = true; });
    root.rotation.set(0, 0, 0);
    updateStatus();
  });
  const close = () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(animationFrame);
    resizeObserver.disconnect();
    renderer.domElement.removeEventListener('pointerdown', onPointerDown);
    renderer.domElement.removeEventListener('pointermove', onPointerMove);
    renderer.domElement.removeEventListener('pointerup', onPointerUp);
    renderer.domElement.removeEventListener('pointercancel', onPointerUp);
    renderer.dispose();
    pieces.forEach(piece => { piece.geometry.dispose(); piece.material.dispose(); });
    root.children.forEach(child => { if (child.geometry) child.geometry.dispose(); if (child.material) child.material.dispose(); });
    overlay.remove();
    activeCleanup = null;
    window.removeEventListener('keydown', onKeyDown);
  };
  function onKeyDown(event) { if (event.key === 'Escape') close(); }
  closeButtons.forEach(button => button.addEventListener('click', close));
  window.addEventListener('keydown', onKeyDown);
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(viewport);
  resize();
  const render = () => {
    if (disposed) return;
    renderer.render(scene, camera);
    animationFrame = requestAnimationFrame(render);
  };
  render();
  updateStatus();
  activeCleanup = close;
}
