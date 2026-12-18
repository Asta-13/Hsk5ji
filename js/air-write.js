import { FilesetResolver, HandLandmarker } from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm';

(() => {
  const $ = id => document.getElementById(id);
  const canvas = $('drawCanvas'), ctx = canvas.getContext('2d'), video = $('camera');
  const stage = $('stage');
  let mode = 'draw', stream = null, landmarker = null, raf = 0;
  let painting = false, strokes = [], stroke = [], airStroke = null;
  let results = [], active = '', lastPoint = null, pinchActive = false;
  const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
  const WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
  const status = message => { $('awStatus').textContent = message; };

  function fit() {
    const rect = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redraw();
  }
  function redraw() {
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.strokeStyle = '#182b40'; ctx.lineWidth = 7;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    strokes.forEach(points => {
      if (!points.length) return;
      ctx.beginPath();
      points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
      ctx.stroke();
    });
  }
  function appendPoint(points, p) {
    const prev = points[points.length - 1];
    if (!prev || Math.hypot(p.x - prev.x, p.y - prev.y) > 1.5) points.push(p);
    if (points.length > 1600) points.shift();
  }
  function pointerPoint(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  canvas.addEventListener('pointerdown', e => {
    if (mode !== 'draw') return;
    canvas.setPointerCapture(e.pointerId);
    painting = true; stroke = []; strokes.push(stroke); appendPoint(stroke, pointerPoint(e)); redraw();
  });
  canvas.addEventListener('pointermove', e => {
    if (!painting) return;
    appendPoint(stroke, pointerPoint(e)); redraw();
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(name =>
    canvas.addEventListener(name, () => { painting = false; stroke = []; })
  );

  function normalizedStrokes() {
    const w = canvas.clientWidth || 900, h = canvas.clientHeight || 520;
    return strokes.filter(s => s.length > 1).map(s => [
      s.map(p => Math.max(0, Math.min(1000, Math.round(p.x / w * 1000)))),
      s.map(p => Math.max(0, Math.min(1000, Math.round(p.y / h * 1000))))
    ]);
  }
  function clear() {
    strokes = []; painting = false; stroke = []; airStroke = null; lastPoint = null; pinchActive = false;
    redraw(); results = []; active = '';
    $('candidates').innerHTML = '<span class="aw-empty">Самбар цэвэрлэгдлээ.</span>';
    $('searchBtn').disabled = true; $('dictionary').hidden = true;
    $('resultStatus').textContent = 'Зураад “Ханз таних” дээр дараарай.';
  }
  async function recognize() {
    const ink = normalizedStrokes();
    if (!ink.length) { $('resultStatus').textContent = 'Эхлээд ханз зурна уу.'; return; }
    $('recognizeBtn').disabled = true; $('resultStatus').textContent = 'Таних гэж байна…';
    try {
      const response = await fetch('https://inputtools.google.com/request?itc=zh-t-i0-handwrit&app=demopage', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input_type: 0, requests: [{ writing_guide: { width: 1000, height: 1000 }, ink, language: 'zh', pre_context: '', max_num_results: 8 }] })
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const data = await response.json();
      if (data[0] !== 'SUCCESS') throw new Error('Recognition service rejected the request');
      results = (data[1]?.[0]?.[1] || []).map(item => item[0]).filter(Boolean);
      renderCandidates();
    } catch (error) {
      $('resultStatus').textContent = 'Ханз таних үйлчилгээ холбогдсонгүй. Интернэт эсвэл VPN-ээ шалгаад дахин оролдоно уу.';
      $('candidates').innerHTML = '<span class="aw-empty">Таних сервер түр боломжгүй байна. Дэлгэцээр зурсан мөр устахгүй.</span>';
    } finally { $('recognizeBtn').disabled = false; }
  }
  function renderCandidates() {
    $('resultStatus').textContent = results.length ? 'Тохирох ханзнаас сонгоно уу.' : 'Ханз танигдсангүй. Илүү тод, том зурж дахин оролдоорой.';
    $('candidates').innerHTML = results.map((c, i) => '<button type="button" data-candidate="' + i + '" lang="zh">' + c + '</button>').join('') || '<span class="aw-empty">Ханз танигдсангүй.</span>';
    $('searchBtn').disabled = !results.length;
    $('candidates').querySelectorAll('button').forEach(button =>
      button.addEventListener('click', () => select(results[Number(button.dataset.candidate)]))
    );
  }
  function select(character) {
    active = character;
    $('candidates').querySelectorAll('button').forEach(button => button.classList.toggle('selected', button.textContent === character));
    $('searchBtn').disabled = false;
  }
  async function searchDictionary() {
    if (!active) return;
    const box = $('dictionary'); box.hidden = false; box.innerHTML = '<p>HSK үгийн сангаас хайж байна…</p>';
    try {
      const urls = ['data/hsk-words.json', 'data/hsk-mongolian.json', 'data/hanzi.json'];
      const responses = await Promise.all(urls.map(url => fetch(url)));
      if (responses.some(response => !response.ok)) throw new Error('Dictionary request failed');
      const [words, mn, hanzi] = await Promise.all(responses.map(response => response.json()));
      const found = [];
      Object.keys(words).forEach(level => String(words[level] || '').split(',').forEach(row => {
        const [word, pinyin] = row.split('|');
        if (word && word.includes(active)) found.push({ word, pinyin, level });
      }));
      const translations = {};
      if (typeof mn === 'string') mn.split('|').forEach(entry => {
        const i = entry.indexOf('='); if (i > 0) translations[entry.slice(0, i)] = entry.slice(i + 1);
      });
      box.innerHTML = '<h3>' + active + ' <small>' + ((hanzi[active] || [])[0] || '') + '</small></h3>' +
        (found.length ? found.slice(0, 60).map(item =>
          '<article><b lang="zh">' + item.word + '</b><span>' + (item.pinyin || '') + '</span><small>HSK ' + item.level + ' · ' + (translations[item.word] || 'Монгол орчуулга байхгүй') + '</small></article>'
        ).join('') : '<p>Энэ ханз орсон үг HSK сангаас олдсонгүй.</p>');
    } catch (error) { box.textContent = 'Үгийн санг ачаалж чадсангүй. Интернэтээ шалгана уу.'; }
  }

  async function createLandmarker() {
    if (landmarker) return landmarker;
    status('Гар таних загвар татаж байна…');
    const vision = await FilesetResolver.forVisionTasks(WASM_URL);
    const options = { baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' }, runningMode: 'VIDEO', numHands: 1 };
    try {
      landmarker = await HandLandmarker.createFromOptions(vision, options);
    } catch (gpuError) {
      status('GPU дэмжлэггүй байна. CPU горимд шилжүүлж байна…');
      landmarker = await HandLandmarker.createFromOptions(vision, {
        ...options, baseOptions: { modelAssetPath: MODEL_URL, delegate: 'CPU' }
      });
    }
    return landmarker;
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
    const preferred = { audio: false, video: { facingMode: { ideal: 'user' }, width: { ideal: 640 }, height: { ideal: 480 } } };
    try { return await navigator.mediaDevices.getUserMedia(preferred); }
    catch (firstError) {
      if (firstError.name === 'OverconstrainedError' || firstError.name === 'NotFoundError') {
        return navigator.mediaDevices.getUserMedia({ audio: false, video: true });
      }
      throw firstError;
    }
  }
  async function startCamera() {
    if (stream) return;
    if (!window.isSecureContext) { status('Камер ашиглахын тулд HTTPS хаягаар нээнэ үү.'); return; }
    if (!navigator.mediaDevices?.getUserMedia) { status('Энэ browser getUserMedia дэмжихгүй байна. Chrome эсвэл Safari-ийн шинэ хувилбараар нээнэ үү.'); return; }
    try {
      status('Камерын зөвшөөрөл хүсэж байна…');
      stream = await openCameraStream();
      video.srcObject = stream;
      await video.play();
      stage.classList.add('camera-on'); $('liveDot').hidden = false; $('awHint').hidden = true;
      mode = 'air'; $('airMode').classList.add('active'); $('drawMode').classList.remove('active');
      await createLandmarker();
      status('Гараа камер луу харуул. Эрхий ба долоовор хуруугаа нийлүүлж бичиж, салгаж дараагийн зураасыг эхлүүлээрэй.');
      track();
    } catch (error) {
      stopCamera();
      status(cameraErrorMessage(error));
    }
  }
  function track() {
    cancelAnimationFrame(raf);
    const loop = () => {
      if (!stream) return;
      if (landmarker && video.readyState >= 2) {
        try {
          const output = landmarker.detectForVideo(video, performance.now());
          const landmarks = output.landmarks?.[0];
          if (landmarks) {
            const indexTip = landmarks[8], thumbTip = landmarks[4];
            const distance = Math.hypot(indexTip.x - thumbTip.x, indexTip.y - thumbTip.y);
            const rect = canvas.getBoundingClientRect();
            const raw = { x: (1 - indexTip.x) * rect.width, y: indexTip.y * rect.height };
            const point = lastPoint ? { x: lastPoint.x * .55 + raw.x * .45, y: lastPoint.y * .55 + raw.y * .45 } : raw;
            const writing = pinchActive ? distance < .075 : distance < .045;
            if (writing) {
              if (!pinchActive) { airStroke = []; strokes.push(airStroke); }
              appendPoint(airStroke, point); redraw();
            } else { airStroke = null; }
            pinchActive = writing; lastPoint = point;
          } else { airStroke = null; pinchActive = false; lastPoint = null; }
        } catch (error) {
          cancelAnimationFrame(raf); status('Гар таних явцад алдаа гарлаа. Камерыг унтрааж дахин асаана уу.'); return;
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }
  function stopCamera() {
    cancelAnimationFrame(raf); raf = 0;
    if (stream) stream.getTracks().forEach(track => track.stop());
    stream = null; video.pause(); video.srcObject = null;
    stage.classList.remove('camera-on'); $('liveDot').hidden = true;
    airStroke = null; pinchActive = false; lastPoint = null;
    if (mode === 'air') mode = 'draw';
    $('cameraBtn').textContent = '📷 Камер асаах';
  }
  function setDrawMode() {
    mode = 'draw'; stopCamera();
    $('drawMode').classList.add('active'); $('airMode').classList.remove('active'); $('awHint').hidden = false;
    status('Камергүйгээр шууд зурж болно.');
  }

  $('clearBtn').addEventListener('click', clear);
  $('recognizeBtn').addEventListener('click', recognize);
  $('searchBtn').addEventListener('click', searchDictionary);
  $('cameraBtn').addEventListener('click', () => stream ? setDrawMode() : startCamera());
  $('drawMode').addEventListener('click', setDrawMode);
  $('airMode').addEventListener('click', startCamera);
  window.addEventListener('resize', fit);
  window.addEventListener('pagehide', stopCamera);
  fit();
})();
