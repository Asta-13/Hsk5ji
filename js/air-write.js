import { FilesetResolver, HandLandmarker } from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm';
import { openStrokeAssembler } from './air-write-3d.mjs';
import { createHanziSentenceLayer } from './air-write-3d-sentence.mjs';
import { buildVocabulary, matchSentence, searchVocabulary, searchPhraseMatches, loadNotes, storeNote, removeNote } from './air-write-search.mjs';

(() => {
  const $ = id => document.getElementById(id);
  const canvas = $('drawCanvas'), ctx = canvas.getContext('2d'), video = $('camera');
  const stage = $('stage');
  let mode = 'draw', stream = null, landmarker = null, raf = 0, live3d = null;
  let painting = false, strokes = [], stroke = [], airStroke = null, currentCharacterStart = 0, characterStrokeCounts = [];
  let results = [], active = '', lastPoint = null, pinchActive = false, vocabulary = [], savedNotes = loadNotes();
  let lastDetectionAt = 0, liveTimer = 0, recognitionController = null, liveRecognitionEnabled = true, lastHandSeenAt = 0, lastPointAt = 0;
  let stabilization = 8, filteredPoint = null, lastFilterRaw = null, filteredVelocity = {x:0,y:0}, lastFilterAt = 0, rawPointHistory = [];
  let recognitionRevision = 0, vocabularyPromise = null, sentenceSearchTimer = 0, sentenceSearchRevision = 0, dictionarySearchRevision = 0;
  let landmarkerDelegate = 'GPU', cameraRecovering = false, lastVideoTime = -1, lastFrameTimestamp = 0, visionTasks = null;
  // Run MediaPipe on a lightweight frame while keeping the displayed camera feed HD.
  const inferenceCanvas = document.createElement('canvas');
  const inferenceContext = inferenceCanvas.getContext('2d', { alpha: false, desynchronized: true });
  const INFERENCE_MAX_WIDTH = 720;
  const recognitionCache = new Map(), LIVE_RECOGNITION_DELAY = 260;
  let rightPinchActive = false;
  const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
  const WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
  const status = message => { $('awStatus').textContent = message; };

  function fit() {
    const rect = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    live3d?.resize(rect.width, rect.height);
    redraw();
  }
  function redraw() {
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.strokeStyle = '#182b40'; ctx.lineWidth = 10.5;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const visibleStrokes = live3d?.isSentenceMode() ? strokes.slice(currentCharacterStart) : strokes;
    visibleStrokes.forEach(points => {
      if (!points.length) return;
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      if (points.length === 2) ctx.lineTo(points[1].x, points[1].y);
      else for (let i=1;i<points.length-1;i++) {
        const current=points[i], next=points[i+1];
        ctx.quadraticCurveTo(current.x,current.y,(current.x+next.x)/2,(current.y+next.y)/2);
      }
      const last=points[points.length-1]; ctx.lineTo(last.x,last.y);
      ctx.stroke();
    });
  }
  function appendPoint(points, p) {
    const prev = points[points.length - 1];
    if (prev && Math.hypot(p.x - prev.x, p.y - prev.y) <= .9) return false;
    points.push(p);
    if (points.length > 1800) points.splice(0, points.length - 1600);
    return true;
  }
  function drawLatestPoint(points) {
    if (points.length < 2) {
      const p = points[0]; if (!p) return;
      ctx.beginPath(); ctx.arc(p.x, p.y, 5.25, 0, Math.PI * 2); ctx.fillStyle = '#182b40'; ctx.fill(); return;
    }
    ctx.strokeStyle = '#182b40'; ctx.lineWidth = 10.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    if (points.length === 2) {
      const a=points[0], b=points[1]; ctx.moveTo(a.x,a.y); ctx.lineTo((a.x+b.x)/2,(a.y+b.y)/2);
    } else {
      const a=points[points.length-3], b=points[points.length-2], c=points[points.length-1];
      ctx.moveTo((a.x+b.x)/2,(a.y+b.y)/2);
      ctx.quadraticCurveTo(b.x,b.y,(b.x+c.x)/2,(b.y+c.y)/2);
    }
    ctx.stroke();
  }
  function scheduleLiveRecognition() {
    if (!liveRecognitionEnabled || !strokes.slice(currentCharacterStart).some(points => points.length >= 3)) return;
    clearTimeout(liveTimer);
    liveTimer = setTimeout(() => recognize({ live: true }), LIVE_RECOGNITION_DELAY);
  }
  function invalidateRecognition() {
    recognitionRevision += 1;
    if (recognitionController) {
      recognitionController.abort();
      recognitionController = null;
    }
  }
  function beginNewInk() {
    clearTimeout(liveTimer); invalidateRecognition(); results=[]; active='';
    $('searchBtn').disabled=true; $('dictionary').hidden=true;
    const list=$('candidates'); list.replaceChildren();
    const hint=document.createElement('span'); hint.className='aw-empty'; hint.textContent='Шинэ зурлагыг танихад бэлэн.'; list.append(hint);
  }
  function pointerPoint(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  canvas.addEventListener('pointerdown', e => {
    if (mode !== 'draw') return;
    canvas.setPointerCapture(e.pointerId);
    painting = true; stroke = []; strokes.push(stroke); appendPoint(stroke, pointerPoint(e)); drawLatestPoint(stroke);
  });
  canvas.addEventListener('pointermove', e => {
    if (!painting) return;
    const events = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [e];
    events.forEach(event => { if (appendPoint(stroke, pointerPoint(event))) drawLatestPoint(stroke); });
    scheduleLiveRecognition();
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(name =>
    canvas.addEventListener(name, () => { const hadInk = painting && stroke.length >= 3; painting = false; stroke = []; if (hadInk) scheduleLiveRecognition(); })
  );

  function normalizedStrokes(fromIndex = currentCharacterStart) {
    const w = canvas.clientWidth || 900, h = canvas.clientHeight || 520;
    return strokes.slice(fromIndex).filter(s => s.length > 1).map(s => [
      s.map(p => Math.max(0, Math.min(1000, Math.round(p.x / w * 1000)))),
      s.map(p => Math.max(0, Math.min(1000, Math.round(p.y / h * 1000))))
    ]);
  }
  function undoLast() {
    if (strokes.length > currentCharacterStart) strokes.pop();
    else if (live3d?.isSentenceMode() && characterStrokeCounts.length) {
      const count = characterStrokeCounts.pop();
      currentCharacterStart = Math.max(0,currentCharacterStart-count);
      strokes.splice(currentCharacterStart,count);
      live3d.undoCharacter?.();
    } else return false;
    airStroke=null;pinchActive=false;lastPoint=null;lastPointAt=0;
    clearTimeout(liveTimer);invalidateRecognition();live3d?.syncStrokes(strokes);redraw();
    $('resultStatus').textContent='↶ Сүүлийн зурлага эсвэл 3D ханз буцаагдлаа.';status('↶ Буцаалаа.');return true;
  }
  function clear() {
    strokes = []; currentCharacterStart = 0; characterStrokeCounts = []; live3d?.setSentenceMode(false); live3d?.clear(); $('stroke3dBtn').textContent = '🧱 3D өгүүлбэр бүтээх'; painting = false; stroke = []; airStroke = null; lastPoint = null; lastRawPoint = null; lastPointAt = 0; pinchActive = false;
    clearTimeout(liveTimer); invalidateRecognition(); $('penCursor').hidden = true;
    redraw(); results = []; active = '';
    $('candidates').innerHTML = '<span class="aw-empty">Самбар цэвэрлэгдлээ.</span>';
    $('searchBtn').disabled = true; $('dictionary').hidden = true;
    $('resultStatus').textContent = 'Зураад “Ханз таних” дээр дараарай.';
  }
  function inkSignature(ink) {
    return ink.map(([xs, ys]) => xs.map((x, i) => x + ',' + ys[i]).join(';')).join('|');
  }
  async function recognize({ live = false } = {}) {
    clearTimeout(liveTimer);
    const ink = normalizedStrokes(currentCharacterStart);
    if (!ink.length) { if (!live) $('resultStatus').textContent = 'Эхлээд ханз зурна уу.'; return; }
    const revision = recognitionRevision, signature = inkSignature(ink);
    const cached = recognitionCache.get(signature);
    if (cached) {
      results = cached.slice(); active = '';
      renderCandidates(live);
      $('resultStatus').textContent = '⚡ Хадгалсан танилтын үр дүн · Шууд гаргалаа.';
      return;
    }
    if (recognitionController) recognitionController.abort();
    const controller = new AbortController(); recognitionController = controller;
    let recognitionTimedOut = false;
    const requestTimeout = setTimeout(() => {
      recognitionTimedOut = true;
      controller.abort();
      if (revision === recognitionRevision) $('resultStatus').textContent = 'Танилт удаж байна. Сүлжээгээ шалгах эсвэл дахин оролдоно уу.';
    }, 9000);
    if (!live) $('recognizeBtn').disabled = true;
    $('resultStatus').textContent = live ? '⚡ Ханз таньж байна…' : 'Таних гэж байна…';
    try {
      const response = await fetch('https://inputtools.google.com/request?itc=zh-t-i0-handwrit&app=demopage', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal,
        body: JSON.stringify({ input_type: 0, requests: [{ writing_guide: { width: 1000, height: 1000 }, ink, language: 'zh', pre_context: '', max_num_results: 6 }] })
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const data = await response.json();
      if (data[0] !== 'SUCCESS') throw new Error('Recognition service rejected the request');
      if (controller.signal.aborted || revision !== recognitionRevision || recognitionController !== controller) return;
      results = (data[1]?.[0]?.[1] || []).map(item => item[0]).filter(Boolean);
      recognitionCache.set(signature, results.slice());
      if (recognitionCache.size > 24) recognitionCache.delete(recognitionCache.keys().next().value);
      active = '';
      renderCandidates(live);
      $('resultStatus').textContent = results.length
        ? (live ? '⚡ Хэсэгчилсэн / Live танилт · Таарсан ханзаа сонгоно уу.' : 'Тохирох ханзнаас сонгоно уу.')
        : 'Ханз танигдсангүй. Илүү тод, том зурж дахин оролдоорой.';
    } catch (error) {
      if (error.name === 'AbortError') {
        if (recognitionTimedOut && revision === recognitionRevision) $('candidates').innerHTML = '<span class="aw-empty">Таних үйлчилгээ 9 секундэд хариу өгсөнгүй. Дахин оролдоно уу.</span>';
        return;
      }
      if (revision !== recognitionRevision) return;
      $('resultStatus').textContent = 'Ханз таних үйлчилгээ холбогдсонгүй. Интернэт эсвэл VPN-ээ шалгаад дахин оролдоно уу.';
      $('candidates').innerHTML = '<span class="aw-empty">Google Input Tools түр боломжгүй байна. Зурсан мөр хадгалагдсан.</span>';
    } finally {
      clearTimeout(requestTimeout);
      if (recognitionController === controller) recognitionController = null;
      if (!live) $('recognizeBtn').disabled = false;
    }
  }
  function renderCandidates(isLive = false) {
    $('resultStatus').textContent = results.length ? (isLive ? '⚡ Хэсэгчилсэн / Live танилт · Таарсан ханзаа сонгоно уу.' : 'Тохирох ханзнаас сонгоно уу.') : 'Ханз танигдсангүй. Илүү тод, том зурж дахин оролдоорой.';
    const list=$('candidates'); list.replaceChildren();
    if(!results.length){const empty=document.createElement('span');empty.className='aw-empty';empty.textContent='Ханз танигдсангүй.';list.append(empty);}
    results.forEach((character,index)=>{const group=document.createElement('span');group.className='aw-candidate-item';const button=document.createElement('button');button.type='button';button.lang='zh';button.dataset.candidate=String(index);button.textContent=character;button.setAttribute('aria-label',character+' сонгох');button.addEventListener('click',()=>select(results[index]));const add=document.createElement('button');add.type='button';add.className='aw-candidate-add';add.textContent='＋';add.title='Өгүүлбэрт нэмэх';add.setAttribute('aria-label',character+' өгүүлбэрт нэмэх');add.addEventListener('click',()=>appendToSentence(character));group.append(button,add);list.append(group);});
    $('searchBtn').disabled = !results.length;
  }
  function appendToSentence(value) {
    const input = $('sentenceInput');
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    input.value = input.value.slice(0, start) + value + input.value.slice(end);
    input.focus();
    const caret = start + value.length;
    input.setSelectionRange(caret, caret);
    clearTimeout(sentenceSearchTimer);
    ++sentenceSearchRevision;
    searchSentence();
  }
  function select(character) {
    active = character;
    // Candidate selection must never depend on WebGL succeeding.
    if (live3d?.isSentenceMode()) {
      const recognizedInkCount = strokes.length - currentCharacterStart;
      if (recognizedInkCount > 0) {
        try {
          if (live3d.addCharacter(character, recognizedInkCount)) {
            characterStrokeCounts.push(recognizedInkCount);
            currentCharacterStart = strokes.length;
            $('resultStatus').textContent = '✓ ' + character + ' ханз 3D өгүүлбэрт нэмэгдлээ.';
            status('3D ханз нэмэгдлээ. Баруун гараараа зөөж болно.');
            redraw();
          }
        } catch (error) {
          live3d.setSentenceMode(false);
          live3d.setEnabled(false);
          stage.classList.remove('aw-live3d-active', 'aw-live3d-sentence');
          const inkCanvas = $('drawCanvas');
          inkCanvas.style.opacity = '1';
          inkCanvas.style.zIndex = '3';
          status('3D давхаргын алдаа гарлаа. 2D горимд үргэлжлүүлж байна.');
          $('resultStatus').textContent = 'Ханз сонгогдлоо. 3D түр ажиллахгүй тул 2D горимоор үргэлжлүүлнэ.';
        }
      }
    }
    $('candidates').querySelectorAll('button').forEach(button => button.classList.toggle('selected', button.textContent === character));
    $('searchBtn').disabled = false;
    searchDictionary();
  }
  async function loadVocabulary() {
    if (vocabulary.length) return vocabulary;
    if (!vocabularyPromise) vocabularyPromise = (async () => {
      const urls=['data/hsk-words.json','data/hsk-mongolian.json','data/hsk4-official-vocab.json','data/hsk5-official-vocab-batch1.json'];
      const responses=await Promise.all(urls.map(url=>fetch(url)));
      const failed=responses.findIndex(response=>!response.ok);
      if(failed>=0) throw new Error('Vocabulary data unavailable: '+urls[failed]);
      const [legacy,mn,hsk4,hsk5]=await Promise.all(responses.map(response=>response.json()));
      vocabulary=buildVocabulary({legacy,translations:mn,hsk4,hsk5});
      return vocabulary;
    })().catch(error=>{vocabularyPromise=null;throw error;});
    return vocabularyPromise;
  }
  function renderWordCards(container, items) {
    container.replaceChildren();
    if (!items.length) { const p=document.createElement('p'); p.className='aw-empty'; p.textContent='HSK үгийн сангаас тохирох үг олдсонгүй.'; container.append(p); return; }
    items.forEach(item=>{
      const card=document.createElement('article'); card.className='aw-word-card';
      const line=document.createElement('div'); line.className='aw-word-line';
      const word=document.createElement('b'); word.lang='zh'; word.textContent=item.word;
      const level=document.createElement('span'); level.textContent='HSK '+item.level; line.append(word,level);
      const py=document.createElement('small'); py.textContent=item.pinyin||'';
      const mn=document.createElement('p'); mn.textContent=item.translation||'Монгол орчуулга одоогоор алга.';
      const actions=document.createElement('div'); actions.className='aw-word-actions';
      const add=document.createElement('button'); add.type='button'; add.className='aw-inline-add'; add.textContent='＋ Өгүүлбэрт нэмэх'; add.addEventListener('click',()=>appendToSentence(item.word));
      const save=document.createElement('button'); save.type='button'; save.className='aw-inline-save'; save.textContent='✎ Тэмдэглэл';
      save.addEventListener('click',()=>{$('noteTarget').value=item.word;$('noteText').focus();$('notesPanel').scrollIntoView({behavior:'smooth',block:'center'});});
      actions.append(add,save); card.append(line,py,mn,actions); container.append(card);
    });
  }
  async function searchDictionary() {
    if(!active)return;
    const query=active, requestId=++dictionarySearchRevision, box=$('dictionary');
    box.hidden=false; box.textContent='HSK сангаас хайж байна…';
    try {
      const vocab=await loadVocabulary();
      if(requestId!==dictionarySearchRevision||query!==active)return;
      const found=searchVocabulary(vocab,query,24);
      box.replaceChildren();
      const head=document.createElement('div');head.className='aw-dictionary-head';
      const title=document.createElement('h3');title.lang='zh';title.textContent=query;
      const meta=document.createElement('small');meta.textContent=found.length+' тохирох үг · HSK4/5 болон үндсэн сан';
      head.append(title,meta);box.append(head);
      renderWordCards(box,found);
    } catch(error) {
      if(requestId===dictionarySearchRevision)box.textContent='Үгийн сан ачаалж чадсангүй. Сүлжээгээ шалгаад дахин оролдоно уу.';
    }
  }
  async function searchSentence() {
    const raw=$('sentenceInput').value.trim(), output=$('sentenceResults'), requestId=++sentenceSearchRevision;
    const query=raw.normalize('NFC').replace(/[\s，。！？、；：,.!?;:'"“”‘’（）()\[\]【】《》]/gu,'')
    if(!query){output.replaceChildren();return;}
    output.textContent='Холбоо үг, өгүүлбэрийн бүтцийг хайж байна…';
    try {
      const vocab=await loadVocabulary();
      if(requestId!==sentenceSearchRevision)return;
      output.replaceChildren();
      const original=document.createElement('p');original.className='aw-query-preview';original.lang='zh';original.textContent=raw;output.append(original);
      const exact=searchVocabulary(vocab,query,18);
      if(exact.length) {
        const section=document.createElement('div');section.className='aw-search-section';
        const heading=document.createElement('b');heading.textContent='Бүтэн холбоо үгийн хайлт';
        const summary=document.createElement('span');summary.className='aw-match-summary';summary.textContent=exact.length+' ойролцоо / яг таарах үг';
        section.append(heading,summary);output.append(section);const cards=document.createElement('div');cards.className='aw-word-list';output.append(cards);renderWordCards(cards,exact);
      }
      const phrases=searchPhraseMatches(vocab,query,32);
      if(phrases.length) {
        const section=document.createElement('div');section.className='aw-search-section aw-phrase-section';
        const heading=document.createElement('b');heading.textContent='Өгүүлбэр доторх холбоо үгс';
        const summary=document.createElement('span');summary.className='aw-match-summary';summary.textContent=phrases.length+' үг, хэлц олдлоо · урт холбоо үгийг түрүүлж харуулав';
        section.append(heading,summary);output.append(section);const cards=document.createElement('div');cards.className='aw-word-list';output.append(cards);renderWordCards(cards,phrases);
      }
      const segmented=matchSentence(query,vocab);
      const section=document.createElement('div');section.className='aw-search-section';
      const heading=document.createElement('b');heading.textContent='Өгүүлбэрийн дараалсан задлал';
      const summary=document.createElement('span');summary.className='aw-match-summary';summary.textContent=segmented.matches.length+' дараалсан тааралт · '+segmented.unmatched.length+' танигдаагүй ханз';
      section.append(heading,summary);output.append(section);
      if(segmented.matches.length) {
        const flow=document.createElement('div');flow.className='aw-segment-flow';
        segmented.matches.forEach(item=>{
          const chip=document.createElement('button');chip.type='button';chip.lang='zh';chip.className='aw-segment-chip';
          const word=document.createElement('b');word.textContent=item.word;
          const pinyin=document.createElement('small');pinyin.textContent=item.pinyin||'';
          const meaning=document.createElement('span');meaning.textContent=item.translation||'Орчуулга алга';
          chip.append(word,pinyin,meaning);chip.addEventListener('click',()=>appendToSentence(item.word));flow.append(chip);
        });
        output.append(flow);
      }
      if(segmented.unmatched.length) {
        const unknown=document.createElement('p');unknown.className='aw-unmatched';
        unknown.textContent='Санд олдоогүй хэсэг: '+[...new Set(segmented.unmatched)].join('、')+' · Эдгээрийг дангаар нь эсвэл урт хэлцтэй нь хайж үзээрэй.';output.append(unknown);
      }
      if(!exact.length&&!phrases.length&&!segmented.matches.length) {
        const empty=document.createElement('p');empty.className='aw-empty';empty.textContent='Одоогийн HSK санд таарах холбоо үг олдсонгүй. Өөр бичлэг эсвэл богино хэлцээр хайгаарай.';output.append(empty);
      }
      $('noteTarget').value=raw;
    } catch(error){if(requestId===sentenceSearchRevision)output.textContent='Үгийн сан ачаалж чадсангүй. Дахин оролдоно уу.';}
  }
  function renderNotes() {
    const list=$('savedNotes');list.replaceChildren();
    if(!savedNotes.length){const p=document.createElement('p');p.className='aw-empty';p.textContent='Одоогоор хадгалсан тэмдэглэл алга.';list.append(p);return;}
    savedNotes.slice().reverse().forEach(note=>{
      const card=document.createElement('article');card.className='aw-saved-note';
      const target=document.createElement('b');target.lang='zh';target.textContent=note.target;
      const body=document.createElement('p');body.textContent=note.text;
      const date=document.createElement('small');date.textContent=new Date(note.updatedAt).toLocaleString();
      const actions=document.createElement('div');actions.className='aw-note-actions';
      const edit=document.createElement('button');edit.type='button';edit.textContent='Засах';edit.addEventListener('click',()=>{$('noteTarget').value=note.target;$('noteText').value=note.text;$('noteText').focus();});
      const del=document.createElement('button');del.type='button';del.textContent='Устгах';del.addEventListener('click',()=>{savedNotes=removeNote(savedNotes,note.id);localStorage.setItem('hsk5ji-airwrite-notes',JSON.stringify(savedNotes));renderNotes();});
      actions.append(edit,del);card.append(target,body,date,actions);list.append(card);
    });
  }
  function saveCurrentNote() {
    const target=$('noteTarget').value.trim(), textValue=$('noteText').value.trim();
    if(!target||!textValue){$('noteStatus').textContent='Үг/өгүүлбэр болон тэмдэглэлээ хоёуланг нь оруулна уу.';return;}
    try{savedNotes=storeNote(savedNotes,{target,text:textValue});localStorage.setItem('hsk5ji-airwrite-notes',JSON.stringify(savedNotes));$('noteText').value='';$('noteStatus').textContent='Тэмдэглэл энэ төхөөрөмжид хадгалагдлаа.';renderNotes();}
    catch(error){$('noteStatus').textContent='Хадгалах боломжгүй байна. Storage тохиргоог шалгана уу.';}
  }

  async function createLandmarker(forceCPU = false) {
    if (landmarker) return landmarker;
    status('Гар таних загвар татаж байна…');
    visionTasks ||= FilesetResolver.forVisionTasks(WASM_URL);
    const vision = await visionTasks;
    const base = { modelAssetPath: MODEL_URL };
    const options = { baseOptions: { ...base, delegate: forceCPU ? 'CPU' : 'GPU' }, runningMode: 'VIDEO', numHands: 2, minHandDetectionConfidence: .5, minHandPresenceConfidence: .4, minTrackingConfidence: .35 };
    try {
      landmarker = await HandLandmarker.createFromOptions(vision, options);
      landmarkerDelegate = forceCPU ? 'CPU' : 'GPU';
    } catch (gpuError) {
      if (forceCPU) throw gpuError;
      status('GPU тохирохгүй байна. CPU горимд шилжүүлж байна…');
      landmarker = await HandLandmarker.createFromOptions(vision, { ...options, baseOptions: { ...base, delegate: 'CPU' } });
      landmarkerDelegate = 'CPU';
    }
    return landmarker;
  }
  async function recoverTrackingOnCpu(cause) {
    if (cameraRecovering || landmarkerDelegate === 'CPU') return false;
    cameraRecovering = true;
    status('Гар танилтын GPU горимд алдаа гарлаа. CPU горимд автоматаар сэргээж байна…');
    try {
      landmarker?.close?.(); landmarker = null; landmarkerDelegate = 'CPU';
      await createLandmarker(true);
      lastVideoTime = -1; lastFrameTimestamp = 0; lastDetectionAt = 0;
      status('CPU горимд сэргэлээ. Гараа камер луу харуулж үргэлжлүүлээрэй.');
      return true;
    } catch (error) {
      status('Гар таних алдаа: '+(error?.message||cause?.message||'Тодорхойгүй алдаа')+'. Камерын permission болон интернэтээ шалгаад дахин асаана уу.');
      return false;
    } finally { cameraRecovering = false; }
  }
  function cameraErrorMessage(error) {
    if (!window.isSecureContext) return 'Камер ашиглахын тулд HTTPS хаягаар нээнэ үү.';
    if (error?.name === 'NotAllowedError' || error?.name === 'PermissionDeniedError') return 'Browser-ийн Camera permission Block байна. Site settings-ээс Allow болгоод дахин оролдоно уу.';
    if (error?.name === 'NotFoundError' || error?.name === 'DevicesNotFoundError') return 'Төхөөрөмжөөс камер олдсонгүй.';
    if (error?.name === 'NotReadableError' || error?.name === 'TrackStartError') return 'Камер өөр апп-д ашиглагдаж байна. Бусад camera апп-аа хаагаад дахин оролдоно уу.';
    if (error?.name === 'OverconstrainedError') return 'Камерын тохиргоо дэмжигдсэнгүй. Энгийн тохиргоогоор дахин оролдоно уу.';
    if (error?.name === 'SecurityError') return 'Browser эсвэл төхөөрөмжийн security тохиргоо камераас татгалзлаа.';
    return 'Камер/гар таних эхлүүлэлт амжилтгүй боллоо: ' + (error?.message || error?.name || 'тодорхойгүй алдаа');
  }
  async function openCameraStream() {
    const preferred = { audio: false, video: { facingMode: { ideal: 'user' }, width: { ideal: 1920, max: 2560 }, height: { ideal: 1080, max: 1440 }, frameRate: { ideal: 30, max: 60 } } };
    try { return await navigator.mediaDevices.getUserMedia(preferred); }
    catch (firstError) {
      if (['OverconstrainedError','NotFoundError','ConstraintNotSatisfiedError'].includes(firstError.name)) {
        try { return await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'user' }, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } } }); }
        catch { return navigator.mediaDevices.getUserMedia({ audio: false, video: true }); }
      }
      throw firstError;
    }
  }
  async function optimizeCameraTrack(mediaStream) {
    const track = mediaStream.getVideoTracks?.()[0];
    if (!track) return;
    try {
      const caps = track.getCapabilities?.() || {};
      const advanced = {};
      if (Array.isArray(caps.focusMode) && caps.focusMode.includes('continuous')) advanced.focusMode = 'continuous';
      if (Array.isArray(caps.exposureMode) && caps.exposureMode.includes('continuous')) advanced.exposureMode = 'continuous';
      if (Array.isArray(caps.whiteBalanceMode) && caps.whiteBalanceMode.includes('continuous')) advanced.whiteBalanceMode = 'continuous';
      if (Object.keys(advanced).length) await track.applyConstraints({ advanced: [advanced] });
    } catch { /* Optional camera controls differ by browser/device. */ }
    const settings = track.getSettings?.() || {};
    const width = Number(settings.width) || video.videoWidth || 0;
    const height = Number(settings.height) || video.videoHeight || 0;
    const quality = width >= 1920 ? '1080p' : width >= 1280 ? '720p' : width ? `${width}×${height}` : 'Auto';
    $('cameraQuality').textContent = `📷 ${quality}`;
    $('cameraQuality').title = `Камерын бодит нягтаршил: ${width}×${height}`;
  }
  function cameraPointToStage(landmark, rect) {
    const sourceWidth = video.videoWidth || rect.width;
    const sourceHeight = video.videoHeight || rect.height;
    const scale = Math.max(rect.width / sourceWidth, rect.height / sourceHeight);
    const renderedWidth = sourceWidth * scale, renderedHeight = sourceHeight * scale;
    const offsetX = (rect.width - renderedWidth) / 2, offsetY = (rect.height - renderedHeight) / 2;
    return { x: (1 - landmark.x) * renderedWidth + offsetX, y: landmark.y * renderedHeight + offsetY };
  }
  function resolveHands(output,rect) {
    const hands={left:null,right:null};
    (output.landmarks||[]).forEach((hand,index)=>{
      const label=output.handedness?.[index]?.[0]?.categoryName||output.handednesses?.[index]?.[0]?.categoryName||'';
      let side=label?(label.toLowerCase()==='left'?'right':'left'):'';
      if(!side)side=cameraPointToStage(hand[0],rect).x<rect.width/2?'left':'right';
      if(!hands[side])hands[side]=hand;
    });
    return hands;
  }
  async function startCamera() {
    if (stream) return;
    if (!window.isSecureContext) { status('Камер ашиглахын тулд HTTPS хаягаар нээнэ үү.'); return; }
    if (!navigator.mediaDevices?.getUserMedia) { status('Энэ browser getUserMedia дэмжихгүй байна. Chrome эсвэл Safari-ийн шинэ хувилбараар нээнэ үү.'); return; }
    try {
      status('Камерын зөвшөөрөл хүсэж байна…');
      stream = await openCameraStream();
      await optimizeCameraTrack(stream);
      video.srcObject = stream;
      video.setAttribute('playsinline',''); video.muted = true;
      await video.play();
      try {
        live3d ||= createHanziSentenceLayer(stage);
        live3d.setEnabled(true);
        live3d.syncStrokes(strokes);
        stage.classList.add('aw-live3d-active');
      } catch (error) { live3d = null; stage.classList.remove('aw-live3d-active'); status('3D давхарга энэ төхөөрөмж дээр ажиллахгүй байна. Камерын 2D горимоор үргэлжлүүлнэ.'); }
      stage.classList.add('camera-on'); $('liveDot').hidden = false; $('cameraQuality').hidden = false; $('awHint').hidden = true;
      mode = 'air'; $('airMode').classList.add('active'); $('drawMode').classList.remove('active');
      await createLandmarker(landmarkerDelegate === 'CPU');
      status('Зүүн гар: бичих / Undo / Clear / түгжээ · Баруун гар: 3D ханз барьж зөөх.');
      track();
    } catch (error) {
      stopCamera();
      status(cameraErrorMessage(error));
    }
  }
  let drawingLocked = false, gestureCandidate = '', gestureSince = 0, gestureLatched = false, lastGestureAt = 0;
  let lastRawPoint = null, lastVelocity = { x: 0, y: 0 };
  const distance2D = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
  let smoothedGestureRatios = null;
  const smoothedGestureRatiosByHand = new Map();
  function handGesture(landmarks) {
    const side = 'left';
    const palm = Math.max(.08, distance2D(landmarks[0], landmarks[9]));
    const thumb = landmarks[4], tips = [landmarks[8],landmarks[12],landmarks[16],landmarks[20]];
    const rawRatios = tips.map(tip => distance2D(thumb,tip)/palm);
    // Smooth noisy fingertip landmarks so one shaky camera frame cannot change the gesture.
    const previous = smoothedGestureRatiosByHand.get(side);
    const smoothed = previous ? previous.map((v,i)=>v*.62+rawRatios[i]*.38) : rawRatios;
    smoothedGestureRatiosByHand.set(side,smoothed);
    const ranked = smoothed.map((ratio,index)=>({ratio,index})).sort((a,b)=>a.ratio-b.ratio);
    const [nearest,second] = ranked;
    if (!nearest || nearest.ratio > .48) return '';
    // Drawing uses thumb-index. Other actions require that finger to be clearly
    // closer to the thumb than the other fingertips, reducing accidental triggers.
    if (nearest.index === 0) return 'draw';
    if (second && second.ratio-nearest.ratio < .09) return '';
    return ['draw','undo','clear','lock'][nearest.index];
  }
  function runGestureAction(gesture) {
    const now = performance.now();
    if (now - lastGestureAt < 850) return;
    lastGestureAt = now;
    if (gesture === 'undo') {
      undoLast();
    } else if (gesture === 'clear') {
      clear();
      status('⌫ Бүх зурлага ариллаа.');
    } else if (gesture === 'lock') {
      drawingLocked = !drawingLocked;
      airStroke = null; pinchActive = false; lastPoint = null; lastPointAt = 0;
      status(drawingLocked ? '🔒 Зурах түгжээтэй. Эрхий + чигчийг дахин нийлүүлж тайлна.' : '🔓 Зурах түгжээ тайлагдлаа.');
      $('gestureLock').textContent = drawingLocked ? '🔒 Түгжээтэй' : '🔓 Түгжээгүй';
    }
  }
  function processGesture(gesture, now) {
    if (!gesture || gesture === 'draw') {
      if (gesture === 'draw' || !gesture) { gestureCandidate = ''; gestureSince = 0; gestureLatched = false; }
      return false;
    }
    if (gesture !== gestureCandidate) {
      gestureCandidate = gesture; gestureSince = now; gestureLatched = false;
      return true;
    }
    if (!gestureLatched && now - gestureSince >= 240) {
      gestureLatched = true; runGestureAction(gesture);
    }
    return true;
  }
  const clamp = (value,min,max) => Math.max(min,Math.min(max,value));
  function median3(a,b,c) { return [a,b,c].sort((x,y)=>x-y)[1]; }
  function stabilizePoint(raw, now) {
    rawPointHistory.push({...raw});
    if (rawPointHistory.length>3) rawPointHistory.shift();
    const sample=rawPointHistory.length===3
      ? {x:median3(...rawPointHistory.map(p=>p.x)),y:median3(...rawPointHistory.map(p=>p.y))}
      : {...raw};
    if (!filteredPoint || !lastFilterAt) {
      filteredPoint={...sample}; lastFilterRaw={...sample}; filteredVelocity={x:0,y:0}; lastFilterAt=now;
      return {...sample};
    }
    const dt=clamp((now-lastFilterAt)/1000,.001,.08);
    const dx=(sample.x-lastFilterRaw.x)/dt, dy=(sample.y-lastFilterRaw.y)/dt;
    // Stronger One-Euro filter: median removes single-frame jumps; lower
    // minimum cutoff damps hand tremor, velocity adapts for faster strokes.
    const minCutoff=1.45-stabilization*.055;
    const beta=.012;
    const derivativeCutoff=1.05;
    const derivativeAlpha=1/(1+(1/(2*Math.PI*derivativeCutoff))/dt);
    filteredVelocity.x+=(dx-filteredVelocity.x)*derivativeAlpha;
    filteredVelocity.y+=(dy-filteredVelocity.y)*derivativeAlpha;
    const cutoffX=minCutoff+beta*Math.abs(filteredVelocity.x);
    const cutoffY=minCutoff+beta*Math.abs(filteredVelocity.y);
    const alphaX=1/(1+(1/(2*Math.PI*cutoffX))/dt);
    const alphaY=1/(1+(1/(2*Math.PI*cutoffY))/dt);
    filteredPoint.x+=(sample.x-filteredPoint.x)*alphaX;
    filteredPoint.y+=(sample.y-filteredPoint.y)*alphaY;
    lastFilterRaw={...sample}; lastFilterAt=now;
    // Tiny prediction compensates smoothing latency without reintroducing jitter.
    return {x:filteredPoint.x+filteredVelocity.x*.018,y:filteredPoint.y+filteredVelocity.y*.018};
  }
  function resetStabilizer() {
    filteredPoint=null; lastFilterRaw=null; filteredVelocity={x:0,y:0}; lastFilterAt=0; rawPointHistory=[];
  }
  function appendInterpolated(points, next) {
    const previous = points[points.length - 1];
    if (!previous) { appendPoint(points,next); return; }
    const gap = distance2D(previous,next);
    const steps = Math.min(36, Math.max(1, Math.ceil(gap / 7)));
    for (let step=1; step<=steps; step++) {
      const ratio=step/steps;
      if (appendPoint(points,{x:previous.x+(next.x-previous.x)*ratio,y:previous.y+(next.y-previous.y)*ratio})) drawLatestPoint(points);
    }
  }
  function track() {
    cancelAnimationFrame(raf);
    const loop = () => {
      if (!stream) return;
      const now=performance.now();
      const actualFps=Number(stream?.getVideoTracks?.()[0]?.getSettings?.().frameRate)||30;
      const targetFps=landmarkerDelegate==='CPU'?24:(actualFps>=50?40:30);
      const frameInterval = 1000 / Math.min(targetFps, Math.max(20, actualFps));
      if(landmarker&&video.readyState>=2&&video.videoWidth > 0 && video.currentTime !== lastVideoTime&&now-lastDetectionAt>=frameInterval){
        lastDetectionAt=now;lastVideoTime=video.currentTime;
        try{
          const sourceWidth=video.videoWidth,sourceHeight=video.videoHeight;
          const inferenceWidth=Math.min(INFERENCE_MAX_WIDTH,sourceWidth);
          const inferenceHeight=Math.max(1,Math.round(inferenceWidth*sourceHeight/sourceWidth));
          if(inferenceCanvas.width!==inferenceWidth||inferenceCanvas.height!==inferenceHeight){inferenceCanvas.width=inferenceWidth;inferenceCanvas.height=inferenceHeight;}
          inferenceContext.drawImage(video,0,0,inferenceWidth,inferenceHeight);
          const timestamp = Math.max(now, lastFrameTimestamp + 1); lastFrameTimestamp = timestamp;
          const output=landmarker.detectForVideo(inferenceCanvas,timestamp);
          const rect=canvas.getBoundingClientRect(),hands=resolveHands(output,rect);
          let leftHand=hands.left,rightHand=hands.right;
          // Keep writing available if only one hand is in frame. Reserve the right hand
          // for 3D dragging only when both hands are tracked simultaneously.
          const detectedHandCount=(output.landmarks||[]).length;
          if(detectedHandCount===1){
            if(!leftHand&&rightHand)leftHand=rightHand;
            rightHand=null;
          }
          if(rightHand&&live3d?.isSentenceMode()){
            const thumb=rightHand[4],index=rightHand[8],palm=Math.max(.08,distance2D(rightHand[0],rightHand[9]));
            const ratio=distance2D(index,thumb)/palm;
            const pinching=rightPinchActive?ratio<.48:ratio<.34;
            const point=cameraPointToStage(index,rect);
            live3d.handControl(rect.left+point.x,rect.top+point.y,pinching,true);
            rightPinchActive=pinching;
          }else{live3d?.handControl?.(0,0,false,false);rightPinchActive=false;}
          if(leftHand){
            lastHandSeenAt=now;
            const gesture=handGesture(leftHand),handledGesture=processGesture(gesture,now);
            const thumbTip=leftHand[4],indexTip=leftHand[8],palm=Math.max(.08,distance2D(leftHand[0],leftHand[9]));
            const pinchRatio=distance2D(indexTip,thumbTip)/palm;
            const writing=!drawingLocked&&!handledGesture&&(pinchActive?pinchRatio<.48:pinchRatio<.34);
            const raw=cameraPointToStage(indexTip,rect),point=stabilizePoint(raw,now);
            const cursor=$('penCursor');cursor.hidden=false;cursor.style.left=point.x+'px';cursor.style.top=point.y+'px';cursor.classList.toggle('active',writing);
            if(writing){
              if (recognitionController) invalidateRecognition();
              if(!pinchActive){beginNewInk();airStroke=[];strokes.push(airStroke);live3d?.beginStroke(strokes.length-1,airStroke);}
              if(airStroke?.length&&lastPointAt&&now-lastPointAt>45){
                const gap=distance2D(airStroke[airStroke.length-1],point);
                if(now-lastPointAt<400&&gap<700)appendInterpolated(airStroke,point);
                else{airStroke=[];strokes.push(airStroke);appendInterpolated(airStroke,point);}
              }else if(airStroke)appendInterpolated(airStroke,point);
              live3d?.updateStroke(strokes.length-1,airStroke);
              // A short pause now produces a partial-character candidate without forcing every stroke to finish.
              scheduleLiveRecognition();
            }else{
              if(pinchActive){if(!live3d?.isSentenceMode())live3d?.finishStroke(strokes.length-1);scheduleLiveRecognition();redraw();}
              airStroke=null;cursor.classList.remove('active');
            }
            pinchActive=writing;lastPoint=writing?point:null;lastRawPoint=raw;lastPointAt=writing?now:0;
          }else{
            if(pinchActive&&lastHandSeenAt&&now-lastHandSeenAt<350&&!drawingLocked){
              $('penCursor').hidden=false;$('penCursor').classList.add('active');
            }else{
              if(pinchActive){scheduleLiveRecognition();redraw();}
              airStroke=null;pinchActive=false;lastPoint=null;lastRawPoint=null;lastPointAt=0;
              $('penCursor').hidden=true;gestureCandidate='';gestureSince=0;gestureLatched=false;
            }
          }
        }catch(error){
          cancelAnimationFrame(raf);raf=0;
          if(landmarkerDelegate!=='CPU')recoverTrackingOnCpu(error).then(ok=>{if(ok&&stream)track();});
          else status('Гар таних системийн алдаа: '+(error?.message||'Тодорхойгүй алдаа')+'. Камерыг дахин асааж үзнэ үү.');
          return;
        }
      }
      raf=requestAnimationFrame(loop);
    };
    raf=requestAnimationFrame(loop);
  }
  function stopCamera() {
    cancelAnimationFrame(raf); raf = 0;
    if (stream) stream.getTracks().forEach(track => track.stop());
    stream = null; video.pause(); video.srcObject = null; lastVideoTime = -1; lastFrameTimestamp = 0;
    live3d?.setSentenceMode(false); live3d?.setEnabled(false);
    stage.classList.remove('camera-on','aw-live3d-active'); $('liveDot').hidden = true; $('cameraQuality').hidden = true;
    $('stroke3dBtn').textContent = '🧱 3D өгүүлбэр бүтээх';
    airStroke = null; pinchActive = false; lastPoint = null; lastRawPoint = null; lastPointAt = 0; resetStabilizer(); $('penCursor').hidden = true;
    if (mode === 'air') mode = 'draw';
    rightPinchActive=false;
    $('cameraBtn').textContent = '📷 Камер асаах';
  }
  function setDrawMode() {
    mode = 'draw'; stopCamera();
    $('drawMode').classList.add('active'); $('airMode').classList.remove('active'); $('awHint').hidden = false;
    status('Камергүйгээр шууд зурж болно.');
  }

  $('clearBtn').addEventListener('click', clear);
  $('stabilizationControl').addEventListener('input',e=>{stabilization=Number(e.target.value);$('stabilizationValue').textContent=stabilization<=3?'Зөөлөн':stabilization<=7?'Дунд':'Хүчтэй';});
  $('undoBtn').addEventListener('click', undoLast);
  $('recognizeBtn').addEventListener('click', () => recognize());
  $('stroke3dBtn').addEventListener('click', () => {
    if(stream&&live3d){
      const enabled=!live3d.isSentenceMode();live3d.setSentenceMode(enabled);
      $('stroke3dBtn').textContent=enabled?'✍️ 3D өгүүлбэрээс гарах':'🧱 3D өгүүлбэр бүтээх';
      status(enabled?'Хоёр гарын горим: зүүн гараар ханзаа бич. Танигдсан ханз дээр дарж 3D-д нэм. Баруун гараараа бүтэн ханзыг зөө.':'Энгийн Air Write горим идэвхтэй.');
      return;
    }
    const ink=strokes.filter(points => points.length > 1).map(points=>points.map(point=>({x:point.x,y:point.y})));
    if(!ink.length){status('Эхлээд ханзаа зурна уу.');return;}
    openStrokeAssembler(ink,{width:canvas.clientWidth||900,height:canvas.clientHeight||520});
  });
  $('liveRecognizeToggle').addEventListener('change', e => {
    liveRecognitionEnabled = e.target.checked; clearTimeout(liveTimer);
    if (!liveRecognitionEnabled) invalidateRecognition();
    if (liveRecognitionEnabled) $('resultStatus').textContent = 'Автоматик танилт асаалттай. Зураад түр завсарлахад Google Input Tools-д илгээнэ.';
    else { if (recognitionController) recognitionController.abort(); $('resultStatus').textContent = 'Автомат танилт унтарсан. “Ханз таних” товчоор гараар танина.'; }
  });
  $('searchBtn').addEventListener('click', searchDictionary);
  $('sentenceSearchBtn').addEventListener('click',searchSentence);
  $('sentenceInput').addEventListener('input',()=>{++sentenceSearchRevision;clearTimeout(sentenceSearchTimer);sentenceSearchTimer=setTimeout(searchSentence,220);});
  $('sentenceInput').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();clearTimeout(sentenceSearchTimer);searchSentence();}});
  $('clearSearchBtn').addEventListener('click',()=>{++sentenceSearchRevision;clearTimeout(sentenceSearchTimer);$('sentenceInput').value='';$('sentenceResults').replaceChildren();$('sentenceInput').focus();});
  document.querySelectorAll('[data-search-query]').forEach(button=>button.addEventListener('click',()=>{$('sentenceInput').value=button.dataset.searchQuery;searchSentence();}));
  $('saveNoteBtn').addEventListener('click',saveCurrentNote);
  renderNotes();
  $('cameraBtn').addEventListener('click', () => stream ? setDrawMode() : startCamera());
  $('drawMode').addEventListener('click', setDrawMode);
  $('airMode').addEventListener('click', startCamera);
  window.addEventListener('resize', fit);
  window.addEventListener('pagehide', stopCamera);
  fit();
})();
