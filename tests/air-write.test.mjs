import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('Air Write is discoverable from the main navigation and cached offline', () => {
  assert.match(read('index.html'), /href="air-write\.html"/);
  const sw = read('sw.js');
  for (const asset of ['air-write.html','js/air-write.js','js/air-write-search.mjs','js/air-write-3d.mjs','js/air-write-3d-sentence.mjs','data/hsk5-official-vocab-batch1.json','css/air-write.css']) assert.ok(sw.includes(asset), asset);
});

test('Air Write keeps a no-camera drawing mode and camera hand tracking', () => {
  const html = read('air-write.html');
  const js = read('js/air-write.js');
  for (const id of ['drawCanvas','cameraBtn','recognizeBtn','searchBtn','candidates','dictionary']) assert.match(html, new RegExp('id="' + id + '"'));
  assert.match(js, /getUserMedia/);
  assert.match(js, /HandLandmarker/);
  assert.match(js, /pointerdown/);
  assert.match(js, /itc=zh-t-i0-handwrit/);
  assert.match(js, /data\/hsk-words\.json/);
  for (const id of ['sentenceInput','sentenceSearchBtn','noteTarget','noteText','saveNoteBtn','savedNotes','liveRecognizeToggle','penCursor']) assert.match(html, new RegExp('id="' + id + '"'));
  assert.match(js, /air-write-search\.mjs/);
  assert.match(js, /getCoalescedEvents/);
  assert.match(js, /scheduleLiveRecognition/);
  assert.match(js, /LIVE_RECOGNITION_DELAY = 260/);
  assert.match(js, /recognitionCache/);
  assert.match(js, /recognitionRevision/);
  assert.match(js, /function invalidateRecognition\(\)/);
  assert.match(js, /recognitionRevision \+= 1/);
  assert.match(js, /recognitionController\.abort\(\)/);
  assert.match(js, /clearTimeout\(liveTimer\); invalidateRecognition\(\)/);
  assert.match(js, /setTimeout\(searchSentence,220\)/);
  assert.match(js, /searchVocabulary/);
  assert.match(js, /beginNewInk/);
  assert.match(js, /searchDictionary\(\);/);
  assert.match(js, /AbortController/);
  assert.match(js,/const targetFps=landmarkerDelegate==='CPU'\?24:\(actualFps>=50\?40:30\)/);
  assert.match(js,/const INFERENCE_MAX_WIDTH = 720/);
  assert.match(js,/detectForVideo\(inferenceCanvas,timestamp\)/);
  assert.match(js, /minTrackingConfidence: \.35/);
  assert.match(js, /now-lastHandSeenAt<350/);
  assert.match(js, /gap<700/);
  assert.match(js, /width: \{ ideal: 1920, max: 2560 \}/);
});

test('Air Write keeps HD preview while using a lightweight inference frame and bounded recognition requests',()=>{
 const js=read('js/air-write.js');
 assert.match(js,/INFERENCE_MAX_WIDTH = 720/);
 assert.match(js,/inferenceContext\.drawImage\(video,0,0,inferenceWidth,inferenceHeight\)/);
 assert.match(js,/detectForVideo\(inferenceCanvas,timestamp\)/);
 assert.match(js,/setTimeout\(\(\) => \{/);
 assert.match(js,/recognitionTimedOut = true/);
 assert.match(js,/}, 9000\)/);
 assert.match(js,/Танилт удаж байна/);
});

test('Air Write camera permission is user initiated and camera stream stops on page exit', () => {
  const js = read('js/air-write.js');
  assert.match(js, /cameraBtn.*startCamera/);
  assert.match(js, /pagehide.*stopCamera/);
  assert.ok(js.includes('getTracks')); assert.ok(js.includes('track.stop()'));
});

test('Air Write Content Security Policy permits the hand tracking module but not arbitrary origins', () => {
  const html = read('air-write.html');
  assert.match(html, /script-src 'self' 'wasm-unsafe-eval' https:\/\/cdn\.jsdelivr\.net/);
  assert.doesNotMatch(html, /'unsafe-eval'/);
  assert.match(html, /connect-src 'self' https:\/\/inputtools\.google\.com https:\/\/cdn\.jsdelivr\.net https:\/\/storage\.googleapis\.com/);
  assert.match(html, /object-src 'none'/);
});

test('Air Write falls back to CPU and provides actionable camera diagnostics', () => {
  const js = read('js/air-write.js');
  assert.match(js, /delegate: forceCPU \? 'CPU' : 'GPU'/);
  assert.match(js, /delegate: 'CPU'/);
  assert.match(js, /NotAllowedError/);
  assert.match(js, /isSecureContext/);
  assert.match(js, /requestAnimationFrame\(loop\)/);
  assert.match(js, /recoverTrackingOnCpu/);
  assert.match(js, /lastFrameTimestamp \+ 1/);
  assert.match(js, /video\.videoWidth > 0/);
  assert.match(js, /video\.currentTime !== lastVideoTime/);
  assert.match(js, /dictionarySearchRevision/);
  assert.match(js, /if \(!vocabularyPromise\) vocabularyPromise =/);
  assert.match(js, /clearSearchBtn/);
  assert.match(js, /data-search-query/);
});

test('Air Write places recognition candidates at the camera bottom and supports one-tap sentence building', () => {
  const html = read('air-write.html');
  const js = read('js/air-write.js');
  const css = read('css/air-write.css');
  assert.match(html, /class="aw-camera-results"/);
  assert.match(html, /id="resultStatus"/);
  assert.match(js, /function appendToSentence\(value\)/);
  assert.match(js, /className='aw-candidate-add'/);
  assert.match(js, /className='aw-inline-add'/);
  assert.match(css, /\.aw-camera-results/);
  assert.match(css, /\.aw-camera-results\{pointer-events:none;/);
  assert.match(js, /LIVE_RECOGNITION_DELAY = 260/);
  assert.match(js, /Math\.min\(window\.devicePixelRatio \|\| 1, 2\)/);
});

test('Air Write sentence search exposes phrase matches and clickable segmented word chips',()=>{
 const js=read('js/air-write.js');
 const module=read('js/air-write-search.mjs');
 assert.match(js,/searchPhraseMatches/);
 assert.match(js,/Өгүүлбэр доторх холбоо үгс/);
 assert.match(js,/aw-segment-chip/);
 assert.match(module,/export function searchPhraseMatches/);
});


test('Air Write supports stable hand gestures and continuous fast stroke interpolation',()=>{const js=read('js/air-write.js');const html=read('air-write.html');assert.match(js,/function handGesture\(landmarks\)/);assert.match(js,/gesture === 'undo'/);assert.match(js,/gesture === 'clear'/);assert.match(js,/gesture === 'lock'/);assert.match(js,/function appendInterpolated\(/);assert.match(js,/Math\.ceil\(gap \/ 7\)/);assert.match(js,/const targetFps=landmarkerDelegate==='CPU'\?24:\(actualFps>=50\?40:30\)/);
 assert.match(js,/detectForVideo\(inferenceCanvas,timestamp\)/);assert.match(html,/id="undoBtn"/);assert.match(html,/id="gestureLock"/);assert.match(html,/эрхий \+ дунд: Undo/);});


test('Air Write finger gestures use smoothed nearest-finger classification with ambiguity guard',()=>{const js=read('js/air-write.js');assert.match(js,/smoothedGestureRatios = null/);assert.match(js,/v\*\.62\+rawRatios\[i\]\*\.38/);assert.match(js,/second\.ratio-nearest\.ratio < \.09/);assert.match(js,/now - gestureSince >= 240/);assert.match(js,/now - lastGestureAt < 850/);});


test('Air Write combines median filtering, stronger adaptive smoothing and rounded strokes',()=>{
 const js=read('js/air-write.js'); const html=read('air-write.html');
 assert.match(js,/function median3\(a,b,c\)/);
 assert.match(js,/rawPointHistory\.push/);
 assert.match(js,/minCutoff=1\.45-stabilization\*\.055/);
 assert.match(js,/beta=\.012/);
 assert.match(js,/filteredVelocity\.x\*\.018/);
 assert.match(js,/quadraticCurveTo/);
 assert.match(js,/lineWidth = 10\.5/);
 assert.match(html,/value="6"/);
});

// Camera smoothing regression: median filtering, adaptive damping and quadratic ink rendering are covered above.


test('Air Write recognizes partial ink during short pauses and cancels stale candidates when drawing resumes',()=>{
 const js=read('js/air-write.js');
 assert.match(js,/LIVE_RECOGNITION_DELAY = 260/);
 assert.match(js,/A short pause now produces a partial-character candidate/);
 assert.match(js,/if \(recognitionController\) invalidateRecognition\(\)/);
 assert.match(js,/Хэсэгчилсэн \/ Live танилт/);
});

test('Air Write uses thicker ink with a more responsive adaptive hand filter',()=>{
 const js=read('js/air-write.js'); const html=read('air-write.html');
 assert.match(js,/lineWidth = 10\.5/);
 assert.match(js,/minCutoff=1\.45-stabilization\*\.055/);
 assert.match(js,/beta=\.012/);
 assert.match(js,/filteredVelocity\.x\*\.018/);
 assert.match(html,/id="stabilizationControl"[^>]*value="6"/);
});


test('Air Write offers a 3D stroke assembler that treats each drawn stroke as a separate movable piece',()=>{
 const html=read('air-write.html'); const js=read('js/air-write.js'); const module=read('js/air-write-3d.mjs'); const css=read('css/air-write.css');
 assert.match(html,/id="stroke3dBtn"/);
 assert.match(js,/import \{ openStrokeAssembler \} from '\.\/air-write-3d\.mjs'/);
 assert.match(js,/strokes\.filter\(points => points\.length > 1\)/);
 assert.match(js,/openStrokeAssembler\(ink/);
 assert.match(module,/TubeGeometry/);
 assert.match(module,/Raycaster/);
 assert.match(module,/function resetPieces/);
 assert.match(module,/snapDistance/);
 assert.match(css,/\.aw3d-overlay/);
});


test('Air Write camera uses a centered two-hand 3D Hanzi sentence layer',()=>{
 const js=read('js/air-write.js'); const html=read('air-write.html'); const css=read('css/air-write.css'); const module=read('js/air-write-3d-sentence.mjs'); const sw=read('sw.js');
 assert.match(js,/createHanziSentenceLayer/);
 assert.match(js,/numHands: 2/);
 assert.match(js,/live3d\.setSentenceMode\(enabled\)/);
 assert.match(js,/live3d\.handControl\(/);
 assert.match(js,/live3d\.addCharacter\(character,recognizedInkCount\)/);
 assert.match(js,/cameraPointToStage/);
 assert.match(js,/function optimizeCameraTrack/);
 assert.match(html,/id="cameraQuality"/);
 assert.match(html,/Хоёр гарын 3D горим/);
 assert.match(css,/\.aw-live3d-canvas/);
 assert.match(css,/\.aw-stage\.aw-live3d-sentence/);
 assert.match(module,/export function createHanziSentenceLayer/);
 assert.match(module,/function addCharacter\(character,strokeCount=1\)/);
 assert.match(module,/function handControl\(x,y,pinch,active=true\)/);
 assert.match(module,/function startDrag\(x,y\)/);
 assert.match(module,/function removeCharacter\(\)/);
 assert.match(module,/MeshPhysicalMaterial/);
 assert.match(module,/createRoundedTileGeometry/);
 assert.match(module,/ExtrudeGeometry/);
 assert.match(module,/CanvasTexture/);
 assert.match(module,/ctx\.fillText\(character/);
 assert.doesNotMatch(module,/TubeGeometry|CatmullRomCurve3/);
 assert.match(js,/live3d\.addCharacter\(character,recognizedInkCount\)/);
 assert.match(sw,/air-write-3d-sentence\.mjs/);
});


test('Air Write 3D assembler centers the full Hanzi and supports finger touch dragging',()=>{
 const module=read('js/air-write-3d.mjs');
 const live=read('js/air-write-live3d.mjs');
 const css=read('css/air-write.css');
 assert.match(module,/const allPoints = cleanStrokes\.flat\(\)/);
 assert.match(module,/const fitScale = Math\.min\(8, \(width \* 0\.72\) \/ rangeX, \(height \* 0\.68\) \/ rangeY\)/);
 assert.match(module,/scale\.centerX/);
 assert.match(module,/scale\.centerY/);
 assert.match(module,/pointerType !== 'touch'/);
 assert.match(module,/Хуруугаараа өнгөт зураасыг барьж чир/);
 assert.match(live,/function centerPieces\(\)/);
 assert.match(live,/piece\.scale\.setScalar\(scale\)/);
 assert.match(live,/function restoreOriginalPieces\(\)/);
 assert.match(live,/pointerType!=='touch'/);
 assert.match(css,/\.aw3d-viewport canvas[\s\S]*?touch-action:none/);
});

test('Air Write keeps drawing available when only one hand is detected',()=>{
 const js=read('js/air-write.js');
 assert.match(js,/let leftHand=hands\.left,rightHand=hands\.right/);
 assert.match(js,/const detectedHandCount=\(output\.landmarks\|\|\[\]\)\.length/);
 assert.match(js,/if\(detectedHandCount===1\)/);
 assert.match(js,/if\(!leftHand&&rightHand\)leftHand=rightHand/);
 assert.match(js,/rightHand=null/);
 assert.match(js,/if\(rightHand&&live3d\?\.isSentenceMode\(\)\)/);
 assert.match(js,/if\(leftHand\)/);
});

test('recognized Hanzi becomes a clean 3D glyph instead of a traced ink mesh',()=>{
 const js=read('js/air-write.js');
 const scene=read('js/air-write-3d-sentence.mjs');
 assert.match(js,/const recognizedInkCount=strokes\.length-currentCharacterStart/);
 assert.match(js,/live3d\.addCharacter\(character,recognizedInkCount\)/);
 assert.match(scene,/function createGlyphTexture\(character\)/);
 assert.match(scene,/ctx\.fillText\(character/);
 assert.match(scene,/new THREE\.CanvasTexture\(canvas\)/);
 assert.match(scene,/createRoundedTileGeometry\(124,124,22,12\)/);
 assert.doesNotMatch(scene,/TubeGeometry|CatmullRomCurve3/);
});

test('Air Write supports a two-hand 3D Hanzi sentence workspace',()=>{
 const html=read('air-write.html');
 const js=read('js/air-write.js');
 const scene=read('js/air-write-3d-sentence.mjs');
 const css=read('css/air-write.css');
 assert.match(js,/numHands: 2/);
 assert.match(js,/resolveHands\(output,rect\)/);
 assert.match(js,/hands\.left/);
 assert.match(js,/hands\.right/);
 assert.match(js,/live3d\.handControl\(/);
 assert.match(js,/live3d\.addCharacter\(character,recognizedInkCount\)/);
 assert.match(js,/currentCharacterStart/);
 assert.match(scene,/export function createHanziSentenceLayer/);
 assert.match(scene,/function addCharacter\(character,strokeCount=1\)/);
 assert.match(scene,/function handControl\(x,y,pinch,active=true\)/);
 assert.match(scene,/function startDrag\(x,y\)/);
 assert.match(scene,/function removeCharacter\(\)/);
 assert.match(css,/\.aw-stage\.aw-live3d-sentence/);
 assert.match(html,/Хоёр гарын 3D горим/);
});


test('Air Write candidate selection survives 3D rendering errors and WebGL context loss',()=>{
 const js=read('js/air-write.js'),layer=read('js/air-write-3d-sentence.mjs');
 assert.match(js,/Candidate selection must never depend on WebGL succeeding/);
 assert.match(js,/live3d\.setSentenceMode\(false\)/);
 assert.match(js,/stage\.classList\.remove\('aw-live3d-active', 'aw-live3d-sentence'\)/);
 assert.match(layer,/webglcontextlost/);
 assert.match(layer,/inkCanvas\.style\.opacity = '1'/);
});
