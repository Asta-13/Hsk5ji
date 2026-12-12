(function () {
  'use strict';

  var API = 'http://127.0.0.1:8787';
  var $ = function (id) { return document.getElementById(id); };
  var history = [];
  var busy = false;
  var cache = Object.create(null);
  var wordIndex = null;

  var FILES = {
    hsk: 'data/hsk-words.json',
    mn: 'data/hsk-mongolian.json',
    bookWords: 'data/book-words.json',
    cedict: 'data/cedict-mn.json',
    hskTranslations: 'data/hsk-translations.json',
    hanzi: 'data/hanzi.json',
    hanziMn: 'data/hanzi-mn.json',
    decomp: 'data/decomp.json',
    radicals: 'data/radicals.json',
    examples: 'data/examples.json',
    grammar: 'data/grammar.json',
    grammarTranslations: 'data/grammar-translations.json',
    lessons: 'data/course-lessons.json',
    courseTranslations: 'data/course-translations.json',
    confusables: 'data/confusables.json',
    measureWords: 'data/measure-words.json',
    library: 'data/books/library.json',
    bookOcr: 'data/books/zhongji-zonghe-2/ocr.json',
    gradedStories: 'data/graded-stories.json',
    scenarios: 'data/scenarios.json',
    stories: 'data/stories.json',
    talk: 'data/talk.json',
    worldDict: 'data/world-dict.json',
    world: 'data/world.json',
    news: 'data/news.json'
  };

  function setStatus(cls, value) {
    $('status').className = 'status ' + cls;
    $('status').textContent = value;
  }

  function add(role, value, context) {
    var article = document.createElement('article');
    var avatar = document.createElement('b');
    var bubble = document.createElement('div');
    var meta = document.createElement('small');
    var p = document.createElement('p');
    article.className = 'msg ' + role;
    avatar.className = 'avatar';
    avatar.textContent = role === 'user' ? '我' : '文';
    bubble.className = 'bubble';
    meta.textContent = role === 'user' ? 'YOU' : 'MIKU LAOSHI · 老师';
    p.textContent = value;
    bubble.append(meta, p);
    if (context) {
      var source = document.createElement('div');
      source.className = 'context';
      source.textContent = context;
      bubble.appendChild(source);
    }
    article.append(avatar, bubble);
    $('messages').appendChild(article);
    $('messages').scrollTop = $('messages').scrollHeight;
    return article;
  }

  function load(key) {
    if (!FILES[key]) return Promise.resolve(null);
    if (!cache[key]) {
      cache[key] = fetch(FILES[key], { cache: 'force-cache' })
        .then(function (response) {
          if (!response.ok) throw new Error('HTTP ' + response.status + ' · ' + FILES[key]);
          return response.json();
        })
        .catch(function (error) {
          delete cache[key];
          console.warn('[Miku knowledge]', key, error);
          return null;
        });
    }
    return cache[key];
  }

  function parseMnMap(raw) {
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) return raw;
    if (typeof raw !== 'string') return {};
    var result = {};
    raw.split('|').forEach(function (part) {
      var at = part.indexOf('=');
      if (at > 0) result[part.slice(0, at).trim()] = part.slice(at + 1).trim();
    });
    return result;
  }

  function buildWordIndex(data) {
    if (wordIndex) return wordIndex;
    wordIndex = [];
    var hsk = data.hsk || {};
    Object.keys(hsk).forEach(function (level) {
      if (typeof hsk[level] !== 'string') return;
      hsk[level].split(',').forEach(function (entry) {
        var pair = entry.split('|');
        if (pair[0]) wordIndex.push({
          word: pair[0].trim(), pinyin: (pair[1] || '').trim(),
          level: level, source: 'HSK ' + level
        });
      });
    });
    var bookWords = data.bookWords && data.bookWords.w;
    if (Array.isArray(bookWords)) {
      bookWords.forEach(function (entry) {
        if (!Array.isArray(entry) || !entry[0]) return;
        wordIndex.push({
          word: String(entry[0]), pinyin: String(entry[1] || ''),
          pos: String(entry[2] || ''), mn: String(entry[3] || ''),
          en: String(entry[4] || ''), book: String(entry[6] || ''),
          level: String(entry[7] || ''), source: 'Номын үгийн сан'
        });
      });
    }
    return wordIndex;
  }

  function extractChinese(text) {
    var runs = text.match(/[\u3400-\u4dbf\u4e00-\u9fff]+/g) || [];
    var result = [];
    runs.forEach(function (run) {
      if (run.length === 1) result.push(run);
      if (run.length > 1) {
        result.push(run);
        for (var size = 2; size <= Math.min(4, run.length); size++) {
          for (var i = 0; i <= run.length - size; i++) {
            result.push(run.slice(i, i + size));
          }
        }
      }
    });
    return result.filter(function (v, i, a) { return a.indexOf(v) === i; });
  }

  function scoreText(text, query, terms) {
    if (!text) return 0;
    var score = 0;
    if (text.indexOf(query) >= 0) score += 12;
    terms.forEach(function (term) {
      if (term.length > 1 && text.indexOf(term) >= 0) score += term.length > 2 ? 4 : 2;
    });
    return score;
  }

  function collectKnowledge(query, data) {
    var lines = [];
    var seen = Object.create(null);
    var terms = extractChinese(query);
    var mn = parseMnMap(data.mn);
    var cedict = data.cedict || {};
    var hanzi = data.hanzi || {};
    var hanziMn = data.hanziMn || {};
    var examples = data.examples || {};
    var index = buildWordIndex(data);

    function push(source, value) {
      value = String(value || '').trim();
      if (!value) return;
      var key = source + '|' + value;
      if (!seen[key]) {
        seen[key] = true;
        lines.push('[' + source + '] ' + value);
      }
    }

    // HSK болон номын үгийн сан: exact word / phrase matches.
    var wordHits = [];
    index.forEach(function (item) {
      var hit = item.word && query.indexOf(item.word) >= 0;
      if (hit) {
        var translation = item.mn || mn[item.word] || cedict[item.word] || '';
        wordHits.push({
          score: terms.indexOf(item.word) >= 0 ? 20 : item.word.length,
          text: item.word + ' · ' + item.pinyin +
            (translation ? ' · Монгол: ' + translation : '') +
            (item.pos ? ' · ' + item.pos : '') +
            (item.level ? ' · түвшин: ' + item.level : '') +
            (item.book ? ' · ном: ' + item.book : '') +
            ' · эх сурвалж: ' + item.source
        });
      }
    });
    wordHits.sort(function (a, b) { return b.score - a.score; });
    wordHits.slice(0, 12).forEach(function (hit) { push('Үгийн сан', hit.text); });

    terms.forEach(function (term) {
      if (mn[term]) push('HSK5ji Монгол орчуулга', term + ' = ' + mn[term]);
      if (cedict[term]) push('Хятад-Монгол толь', term + ' = ' + cedict[term]);
      if (hanziMn[term]) push('Ханзны Монгол тайлбар', term + ' = ' + hanziMn[term]);
      if (hanzi[term]) {
        var h = hanzi[term];
        push('Ханзны лавлах', term + ' · ' + (h[0] || '') + ' · ' + (h[1] || ''));
      }
      if (data.decomp && data.decomp[term]) {
        push('Ханзны бүтэц', term + ' = ' + data.decomp[term].join(' + '));
      }
      if (data.radicals) {
        var radicalParts = Array.isArray(data.radicals) ?
          (data.radicals.find(function (entry) { return entry && entry[0] === term; }) || [])[1] :
          data.radicals[term];
        if (radicalParts) push('Ханзны бүрэлдэхүүн', term + ' = ' + radicalParts.join(' + '));
      }
      if (examples[term]) {
        var ex = examples[term];
        if (Array.isArray(ex)) push('Сайтын жишээ', term + ': ' + ex[0] + (ex[1] ? ' — ' + ex[1] : ''));
      }
    });

    // Дүрмийн үндсэн сан: level|pattern|meaning|example|translation.
    if (typeof data.grammar === 'string') {
      var grammarHits = [];
      data.grammar.split(/\r?\n/).forEach(function (line) {
        var p = line.split('|');
        if (p.length < 3) return;
        var text = p.slice(0, 5).join(' | ');
        var score = scoreText(text, query, terms);
        if (score) grammarHits.push({ score: score, text: text });
      });
      grammarHits.sort(function (a, b) { return b.score - a.score; });
      grammarHits.slice(0, 6).forEach(function (x) { push('Дүрмийн сан', x.text); });
    }

    if (data.grammarTranslations && typeof data.grammarTranslations === 'object') {
      Object.keys(data.grammarTranslations).forEach(function (pattern) {
        var item = data.grammarTranslations[pattern];
        if (terms.some(function (t) { return pattern.indexOf(t) >= 0 || t.indexOf(pattern) >= 0; })) {
          push('Дүрмийн орчуулга', pattern + ' · ' +
            (item.m || []).join(' / ') + ' · жишээ: ' + (item.t || []).join(' / '));
        }
      });
    }

    // Буруу андуурагддаг ханз, хэмжих үг, хичээлийн агуулга.
    if (data.confusables && data.confusables.groups) {
      Object.keys(data.confusables.groups).forEach(function (key) {
        var item = data.confusables.groups[key];
        if (terms.some(function (t) { return (item.t || '').indexOf(t) >= 0; })) {
          push('Андуурагддаг хэлбэрийн тайлбар', item.t + ' — ' + item.mn);
        }
      });
    }
    if (data.measureWords && data.measureWords.measures) {
      Object.keys(data.measureWords.measures).forEach(function (word) {
        if (terms.indexOf(word) >= 0) {
          var item = data.measureWords.measures[word];
          push('Хэмжих үг', word + ' · ' + item.p + ' · ' + item.mn);
        }
      });
    }
    if (Array.isArray(data.lessons)) {
      data.lessons.forEach(function (lesson, i) {
        var text = [lesson.t, lesson.n].concat((lesson.i || []).map(function (x) { return x.join(' '); })).join(' ');
        var score = scoreText(text, query, terms);
        if (score) push('Сайтын хичээл ' + (i + 1), lesson.t + ' — ' + lesson.n.slice(0, 420));
      });
    }

    // Номын OCR-ийг зөвхөн лавлах байдлаар ашиглана; OCR алдаатай байж болно.
    if (data.bookOcr && data.bookOcr.pages) {
      var pageHits = [];
      Object.keys(data.bookOcr.pages).forEach(function (pageNo) {
        var blocks = data.bookOcr.pages[pageNo] || [];
        var matches = blocks.map(function (block) { return block[4] || ''; })
          .filter(function (text) {
            return terms.some(function (term) { return term.length > 1 && text.indexOf(term) >= 0; });
          });
        if (matches.length) pageHits.push({ page: pageNo, matches: matches.slice(0, 5) });
      });
      pageHits.slice(0, 3).forEach(function (page) {
        push('Номын OCR · хуудас ' + page.page + ' (алдаатай байж болно)', page.matches.join(' / '));
      });
    }

    // Жишээ өгүүлбэр, яриа, унших материал.
    if (data.gradedStories && data.gradedStories.stories) {
      data.gradedStories.stories.forEach(function (story) {
        var text = JSON.stringify(story);
        if (terms.some(function (t) { return text.indexOf(t) >= 0; })) {
          var match = (story.lines || []).filter(function (line) {
            return terms.some(function (t) { return (line.z || '').indexOf(t) >= 0; });
          }).slice(0, 3);
          if (match.length) push('Түвшинчилсэн унших материал', story.title[0] + ': ' +
            match.map(function (x) { return x.z + ' — ' + x.m; }).join(' / '));
        }
      });
    }
    if (Array.isArray(data.scenarios)) {
      data.scenarios.forEach(function (item) {
        var z = item.z || [];
        var m = item.m || [];
        var hits = z.map(function (sentence, i) {
          return terms.some(function (t) { return sentence.indexOf(t) >= 0; }) ?
            sentence + (m[i] ? ' — ' + m[i] : '') : '';
        }).filter(Boolean).slice(0, 3);
        if (hits.length) push('Харилцан ярианы жишээ', (item.t || '') + ': ' + hits.join(' / '));
      });
    }
    if (data.talk && Array.isArray(data.talk.sc)) {
      data.talk.sc.forEach(function (scene) {
        (scene.turns || []).forEach(function (turn) {
          if (terms.some(function (t) { return (turn.z || '').indexOf(t) >= 0; })) {
            push('Ярианы дасгал', turn.z + ' — ' + turn.m);
          }
        });
      });
    }
    if (data.stories && Array.isArray(data.stories.items)) {
      data.stories.items.forEach(function (story) {
        var hits = (story.lines || []).filter(function (line) {
          return terms.some(function (t) { return (line.zh || '').indexOf(t) >= 0; });
        }).slice(0, 2);
        if (hits.length) push('Видео/өгүүллэгийн текст', story.title + ': ' +
          hits.map(function (line) { return line.zh + ' — ' + line.mn; }).join(' / '));
      });
    }

    // Хичээлийн орчуулгууд (англи, орос, япон) — эх өгүүлбэртэй нь тулгана.
    if (data.courseTranslations && Array.isArray(data.lessons)) {
      data.lessons.forEach(function (lesson) {
        var translatedTitle = data.courseTranslations[lesson.t];
        var translatedBody = data.courseTranslations[lesson.n];
        if (translatedTitle || translatedBody) {
          var match = scoreText(lesson.t + ' ' + lesson.n, query, terms);
          if (match) push('Хичээлийн олон хэлний орчуулга',
            lesson.t + ' · ' + (translatedTitle || []).join(' / ') +
            (translatedBody ? ' · ' + translatedBody.join(' / ') : ''));
        }
      });
    }

    // Номын сангийн бүртгэл: байгаа ном, түвшин, чадварын мэдээллийг л хэлнэ.
    if (data.library && Array.isArray(data.library.books) && wantsBook(query)) {
      data.library.books.forEach(function (book) {
        var label = book.title + ' · ' + book.level + ' · ' + book.skill;
        if (scoreText(label, query, terms) || /ном|book|课本|中级综合/i.test(query)) {
          push('HSK5ji номын сан', label + ' · ' +
            (book.parts || []).map(function (part) {
              return 'хэсэг ' + part.p + ' (' + part.a + '-' + part.b + ' хуудас)';
            }).join(', '));
        }
      });
    }

    // Дэлхийн лавлах болон хятад тайлбартай танин мэдэхүйн картууд.
    if (data.worldDict && wantsWorld(query)) {
      Object.keys(data.worldDict).forEach(function (word) {
        if (terms.indexOf(word) >= 0) {
          var item = data.worldDict[word];
          push('Дэлхийн нэр томьёо', word + ' · ' + item.join(' · '));
        }
      });
    }
    if (data.world && Array.isArray(data.world.items) && wantsWorld(query)) {
      data.world.items.forEach(function (item) {
        if (terms.some(function (term) { return (item.zh || '').indexOf(term) >= 0; }) ||
            query.indexOf(item.t || '') >= 0) {
          push('Дэлхийн сэдэвчилсэн хичээл',
            (item.t || '') + ' · ' + (item.zh || '') + ' · ' + (item.mn || ''));
        }
      });
    }

    // Сайтын мэдээ: гарчиг, эх хятад текст, огноо. Орчуулга байхгүй бол зохиож байгаа мэт бүү үзүүл.
    if (data.news && Array.isArray(data.news.items) && wantsNews(query)) {
      data.news.items.forEach(function (item) {
        if (terms.some(function (term) {
          return (item.t || '').indexOf(term) >= 0 || (item.zh || '').indexOf(term) >= 0;
        })) {
          push('HSK5ji мэдээ · ' + (item.nd || ''),
            (item.t || '') + ' · ' + (item.zh || '') +
            (item.mn ? ' · Монгол: ' + item.mn : ' · Монгол орчуулга сайтад байхгүй'));
        }
      });
    }

    // Толь бичгийн олон хэлний орчуулга зөвхөн тухайн хэлээр хүссэн үед.
    if (data.hskTranslations) {
      var requestedLanguages = [];
      if (/english|англи|英語|英文/i.test(query)) requestedLanguages.push('en');
      if (/япон|japanese|日本語/i.test(query)) requestedLanguages.push('ja');
      if (/орос|russian|русский/i.test(query)) requestedLanguages.push('ru');
      requestedLanguages.forEach(function (language) {
        var map = parseMnMap(data.hskTranslations[language]);
        terms.forEach(function (term) {
          if (map[term]) push('HSK ' + language.toUpperCase(), term + ' = ' + map[term]);
        });
      });
    }

    return lines.slice(0, 36).join('\n').slice(0, 7600) ||
      'Сайтын сангаас энэ асуултад шууд таарах бичлэг олдсонгүй. Үг, дүрмийн түвшинг зохиож болохгүй.';
  }

  function wantsCharacter(q) {
    return /汉字|ханз|бүтэц|радикал|字形|character|部首|задал/i.test(q);
  }
  function wantsGrammar(q) {
    return /语法|дүрэм|grammar|алдаа|зөв үү|заса|шалга|检查|修改|改正|自然吗|өгүүлбэр|句子|sentence|例句|жишээ|зохио|造句/i.test(q);
  }
  function wantsBook(q) {
    return /ном|课文|课本|阅读|уншлага|textbook|book|中级综合/i.test(q);
  }
  function wantsConversation(q) {
    return /яриа|диалог|диалог|харилцан яриа|dialogue|conversation|сценари|scenario|story|өгүүллэг/i.test(q);
  }
  function wantsWorld(q) {
    return /улс|нийслэл|газарзүй|дэлхий|world|country|世界|地理/i.test(q);
  }
  function wantsNews(q) {
    return /мэдээ|news|新闻/i.test(q);
  }

  async function getContext(q) {
    var keys = ['hsk', 'mn', 'bookWords', 'cedict', 'examples', 'grammar',
      'grammarTranslations', 'confusables', 'measureWords', 'decomp', 'radicals',
      'hanzi', 'hanziMn'];
    if (wantsGrammar(q)) keys = keys.concat(['lessons', 'courseTranslations']);
    if (wantsCharacter(q)) keys = keys.concat(['hanzi', 'hanziMn', 'decomp', 'radicals']);
    if (wantsBook(q)) keys = keys.concat(['library', 'bookOcr']);
    if (wantsConversation(q)) keys = keys.concat(['gradedStories', 'scenarios', 'talk', 'stories']);
    if (wantsWorld(q)) keys = keys.concat(['worldDict', 'world']);
    if (wantsNews(q)) keys = keys.concat(['news']);
    if (/english|англи|英語|英文/i.test(q)) keys.push('hskTranslations');

    keys = keys.filter(function (key, i, all) { return all.indexOf(key) === i; });
    var loaded = await Promise.all(keys.map(function (key) { return load(key); }));
    var data = {};
    keys.forEach(function (key, i) { data[key] = loaded[i]; });
    return { text: collectKnowledge(q, data), count: keys.filter(function (key) { return !!data[key]; }).length };
  }

  function systemPrompt(q, knowledge) {
    return [
      'You are Miku Laoshi, a careful Chinese-language tutor integrated into HSK5ji.',
      'Explain in natural, clear Mongolian by default. Understand Mongolian Cyrillic and Latin transliteration, plus Chinese, English and Japanese code-switching.',
      'The HSK5ji reference material below is retrieved from the site data. Treat it as the primary source for HSK levels, Mongolian translations, grammar descriptions and textbook examples.',
      'Never invent a dictionary entry, HSK level, textbook citation, pinyin, tone or source translation. If no matching source exists, clearly say that the site has no direct entry; you may then give a cautious general explanation and label it as your own explanation.',
      'When explaining a word, provide simplified Chinese, pinyin with tones, natural Mongolian meaning, part of speech or usage when known, common collocations, and at least two natural examples when useful. Do not confuse words with similar pronunciation or characters.',
      'When comparing words, explain their shared meaning first, then differences in focus, grammar, collocations and context. Do not claim a rigid distinction if usage overlaps.',
      'When correcting a learner sentence, first say whether it is correct and natural. Preserve the intended meaning. Show the original, corrected version, pinyin if useful, Mongolian translation, exact error type and a short reason. If the original is already correct, do not invent an error; offer a more natural alternative separately.',
      'When asked to create sentences, create new natural Chinese sentences at the requested HSK level. Prefer vocabulary and grammar present in the retrieved HSK5ji data. Give pinyin and Mongolian translation. Do not pretend generated sentences are quotations from the site.',
      'When explaining characters, distinguish verified components from memory aids. Do not invent historical etymology.',
      'For OCR textbook text, warn that OCR can contain recognition errors and do not treat it as authoritative dictionary data.',
      'Use short, structured explanations. Accuracy is more important than speed or sounding confident.',
      '',
      'User question: ' + q,
      '',
      'HSK5ji reference material:',
      knowledge.text
    ].join('\n');
  }

  async function health() {
    try {
      var response = await fetch(API + '/health');
      if (!response.ok) throw new Error();
      var data = await response.json();
      setStatus('ok', '● Local AI · ' + data.default_model);
    } catch (error) {
      setStatus('bad', '● API offline · 127.0.0.1:8787');
    }
  }

  async function send(value) {
    var q = (value || $('input').value).trim();
    if (!q || busy) return;
    busy = true;
    $('send').disabled = true;
    $('input').value = '';
    add('user', q);
    history.push({ role: 'user', content: q });
    var pending = add('assistant', 'Сайтын мэдлэгийн сангаас хайж байна…');
    pending.querySelector('p').className = 'typing';

    try {
      var knowledge = await getContext(q);
      pending.querySelector('p').textContent = 'Miku хариултаа боловсруулж байна…';
      var messages = [{ role: 'system', content: systemPrompt(q, knowledge) }]
        .concat(history.slice(-12));
      var response = await fetch(API + '/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: messages })
      });
      var data = await response.json();
      if (!response.ok) throw new Error(data.detail || ('HTTP ' + response.status));
      var answer = data.message && data.message.content;
      if (!answer) throw new Error('Empty response');
      pending.remove();
      add('assistant', answer, 'HSK5ji мэдлэгийн сан: ' + knowledge.count +
        ' төрлийн эх сурвалж шалгав. ' +
        (knowledge.text.indexOf('шууд таарах бичлэг олдсонгүй') >= 0 ?
          'Шууд таарах бичлэг олдсонгүй.' : 'Холбогдох бичлэгүүдийг ашиглав.'));
      history.push({ role: 'assistant', content: answer });
      setStatus('ok', '● Local AI · ' + data.model);
    } catch (error) {
      pending.remove();
      add('assistant', 'Miku API эсвэл мэдлэгийн сантай холбогдоход алдаа гарлаа: ' +
        error.message + '\n\nProject-Miku API (127.0.0.1:8787) болон HSK5ji local server ажиллаж байгаа эсэхийг шалгаарай.');
      setStatus('bad', '● Холболтын алдаа');
    } finally {
      busy = false;
      $('send').disabled = false;
      $('input').focus();
    }
  }

  $('send').addEventListener('click', function () { send(); });
  $('input').addEventListener('keydown', function (event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  });
  $('clear').addEventListener('click', function () {
    history = [];
    $('messages').textContent = '';
    add('assistant', 'Шинэ хичээлээ эхэлье. Хятад үг, дүрэм эсвэл өгүүлбэрээ бичээрэй.');
  });
  document.addEventListener('click', function (event) {
    var example = event.target.closest('[data-example]');
    if (example) { send(example.dataset.example); return; }
    var mode = event.target.closest('.mode');
    if (mode) {
      document.querySelectorAll('.mode').forEach(function (item) {
        item.classList.remove('active');
      });
      mode.classList.add('active');
      $('input').value = mode.dataset.prompt;
      $('input').focus();
    }
  });

  health();
  setInterval(health, 25000);
})();
