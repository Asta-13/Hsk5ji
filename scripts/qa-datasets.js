#!/usr/bin/env node
// Lightweight structural checks for the HSK learning datasets (no dependencies).
const fs = require('node:fs');
const path = require('node:path');
const root = process.cwd();
function read(p){return fs.readFileSync(path.join(root,p),'utf8')}
const grammarText = JSON.parse(read('data/grammar.json'));
const grammar = grammarText.replace(/^\uFEFF/,'').split(/\r?\n/).filter(Boolean);
let grammarCount=0, grammarDuplicates=0; const grammarKeys=new Set();
for (const [i,line] of grammar.entries()){
  const fields=line.split('|');
  if(fields.length!==5 || !/^\d+$/.test(fields[0]) || +fields[0]<1 || +fields[0]>6 || fields.slice(1).some(x=>!x.trim())){
    throw new Error('grammar.json line '+(i+1)+' malformed: expected level|title|explanation|example|translation');
  }
  const key=fields[0]+'|'+fields[1].trim();
  if(grammarKeys.has(key))grammarDuplicates++;
  grammarKeys.add(key);grammarCount++;
}
const words=JSON.parse(read('data/hsk-words.json'));
for(let level=1;level<=6;level++){
  if(typeof words[level]!=='string'||!words[level].trim())throw new Error('hsk-words.json missing level '+level);
  const entries=words[level].split(',').filter(Boolean);
  if(entries.length<50)throw new Error('Unexpectedly small vocabulary set for HSK '+level);
  const seenWords=new Set();
  for(const entry of entries){
    const parts=entry.split('|');
    if(parts.length!==2 || parts.some(x=>!x.trim()))throw new Error('Malformed vocabulary entry in HSK '+level+': '+entry);
    const word=parts[0].trim();
    if(seenWords.has(word))throw new Error('Duplicate vocabulary word in HSK '+level+': '+word);
    seenWords.add(word);
  }
}
const translations=JSON.parse(read('data/grammar-translations.json'));
if(!translations||typeof translations!=='object'||Array.isArray(translations))throw new Error('grammar translations must be an object');
for(const [key,value] of Object.entries(translations)){
  if(!value||typeof value!=='object'||!Array.isArray(value.m)||!Array.isArray(value.t)||value.m.length!==3||value.t.length!==3){
    throw new Error('Malformed grammar translation record: '+key+' (expected m/t arrays of 3)');
  }
}
const mongolianText=JSON.parse(read('data/hsk-mongolian.json'));
const mongolian=mongolianText.split('|').map(x=>x.trim()).filter(Boolean);
const dictionaryKeys=new Set();
for(const [i,entry] of mongolian.entries()){
  const parts=entry.split('=');
  if(parts.length!==2||!parts[0].trim()||!parts[1].trim())throw new Error('Malformed hsk-mongolian entry '+(i+1)+': '+entry);
  if(dictionaryKeys.has(parts[0].trim()))throw new Error('Duplicate Mongolian dictionary key at entry '+(i+1)+': '+parts[0].trim());
  dictionaryKeys.add(parts[0].trim());
}
const examples=JSON.parse(read('data/examples.json'));
if(!examples||typeof examples!=='object'||Array.isArray(examples))throw new Error('examples.json must be an object');
for(const [word,pair] of Object.entries(examples)){
  if(!Array.isArray(pair)||pair.length!==2||pair.some(x=>typeof x!=='string'||!x.trim()))throw new Error('Malformed example for '+word);
}
// Keep full HSK 1–6 example coverage and headword matching under regression checks.
// Reject incomplete sentence fragments and Chinese characters left in Mongolian translations.
// Run this audit on every PR so new vocabulary never silently loses its example.
// Service-worker cache version is validated separately after generated assets are synchronized.
// Build output and SW hash are verified from the same generated asset state in CI.
const allHskWords=new Set();
for(let level=1;level<=6;level++)for(const entry of words[level].split(',')){const word=entry.split('|')[0].trim();if(word)allHskWords.add(word)}
const missingWordExamples=[...allHskWords].filter(word=>!examples[word]||!Array.isArray(examples[word])||examples[word].length!==2||examples[word].some(x=>typeof x!=='string'||!x.trim()));
const examplesMissingHeadword=[...allHskWords].filter(word=>examples[word]&&!examples[word][0].includes(word));
if(examplesMissingHeadword.length)throw new Error('HSK example sentence does not contain its headword ('+examplesMissingHeadword.length+'): '+examplesMissingHeadword.slice(0,20).join(', '));
if(missingWordExamples.length)throw new Error('HSK vocabulary missing example sentences ('+missingWordExamples.length+'): '+missingWordExamples.slice(0,20).join(', '));
console.log('HSK example coverage: '+(allHskWords.size-missingWordExamples.length)+'/'+allHskWords.size+', missing '+missingWordExamples.length);

function loadJson(p){return JSON.parse(read(p))}
function requireText(value,label){if(typeof value!=='string'||!value.trim())throw new Error(label+': missing Mongolian text')}
function requireNoCjk(value,label){if(Array.from(value).some(ch=>ch.codePointAt(0)>=0x3400&&ch.codePointAt(0)<=0x9fff))throw new Error(label+': Chinese text remains in Mongolian field')}
const hskDict=new Map(mongolian.map(entry=>{const i=entry.indexOf('=');return [entry.slice(0,i),entry.slice(i+1)]}));
for(const [word,value] of hskDict){requireText(value,'hsk-mongolian '+word);if(/[“”]$/.test(value))throw new Error('Unclosed quote in Mongolian dictionary: '+word)}
if(hskDict.get('床')!=='ор')throw new Error('HSK dictionary regression: 床 must be translated as ор');

const hsk1=loadJson('data/hsk-words.json')['1'].split(',').map(x=>x.split('|'));
if(hsk1.length!==516)throw new Error('HSK1 vocabulary expected 516 entries');
for(const [word,pinyin] of hsk1){if(!word||!pinyin||!hskDict.has(word))throw new Error('HSK1 vocabulary missing pinyin/translation: '+word);if(/^[A-Z]/.test(pinyin))throw new Error('HSK1 pinyin must use lowercase: '+word);if(/\\s+r$/.test(pinyin))throw new Error('HSK1 erhua must attach r to the syllable: '+word)}
for(const [word,pattern] of [['包子',/мантуу/],['唱',/дуулах/],['歌',/^дуу$/],['你们',/^та нар$/],['常',/байнга/],['子',/дагавар/]])if(!pattern.test(hskDict.get(word)||''))throw new Error('HSK1 vocabulary meaning regression: '+word);
for(let level=1;level<=6;level++){
  const rows=words[level].split(',').map(x=>x.split('|'));
  for(const [word,pinyin] of rows)if(!word||!pinyin||!hskDict.has(word))throw new Error('HSK'+level+' vocabulary missing Mongolian translation: '+word);
}
for(const word of ['南','零','里','唱','歌','二','新'])if(!examples[word]||examples[word].length!==2)throw new Error('HSK1 example regression: '+word);
if(!/学校的南边/.test(examples['南'][0])||!/урд талд/.test(examples['南'][1]))throw new Error('南 example must express south, not west');
if(!/零度/.test(examples['零'][0])||!/тэг хэм/.test(examples['零'][1]))throw new Error('零 example must express zero degrees');

if(/аянга/.test(hskDict.get('电')||''))throw new Error('HSK dictionary regression: 电 must not be translated as lightning');
if(!/утсаар ярих/.test(hskDict.get('打')||''))throw new Error('HSK dictionary regression: 打 must include the phone-call sense');
const hanziMn=loadJson('data/hanzi-mn.json');
const cnJp=loadJson('data/cn-jp.json');
for(const row of cnJp){requireText(row.m,'cn-jp '+row.c);if(hanziMn[row.c]!==row.m)throw new Error('Mongolian character dictionaries differ for '+row.c)}
const cedict=loadJson('data/cedict-mn.json');
for(const [word,value] of Object.entries(cedict))requireText(value,'cedict-mn '+word);
for(const [word,pair] of Object.entries(examples)){requireText(pair[1],'example translation '+word);requireNoCjk(pair[1],'example translation '+word);if(!/[。！？!?]$/.test(pair[0]))throw new Error('Example must be a complete punctuated sentence: '+word);if(/[“”]$/.test(pair[1]))throw new Error('Malformed quote in example translation: '+word)}
const grammarRows=JSON.parse(read('data/grammar.json')).split(String.fromCharCode(10)).filter(Boolean);
const jiRow=grammarRows.map(x=>x.split('|')).find(x=>x[0]==='1'&&x[1]==='几');
if(!jiRow||!/ихэвчлэн/i.test(jiRow[2]))throw new Error('几 must not be described as an absolute under-10 rule');
const heKuRow=grammarRows.map(x=>x.split('|')).find(x=>x[0]==='6'&&x[1]==='何苦');
if(!heKuRow||/үнэ цэнэгүй/.test(heKuRow[2])||!/яах гэж/.test(heKuRow[2]))throw new Error('何苦 Mongolian explanation regression');
for(const [i,line] of grammarRows.entries()){const f=line.split('|');requireText(f[4],'grammar translation row '+(i+1));if(/мөн гадна гадил|япониар ярьдаг|нэг талаас .* зэрэг/iu.test(f[4]))throw new Error('Known grammar translation regression at row '+(i+1))}
const official=loadJson('data/hsk4-5-official-grammar.json');
for(const row of official.items){requireText(row.mnCategory,'official grammar category '+row.no);requireText(row.mnDetail,'official grammar detail '+row.no);requireText(row.mnHint,'official grammar hint '+row.no);requireNoCjk(row.mnCategory+' '+row.mnDetail+' '+row.mnHint,'official grammar Mongolian fields '+row.no)}
const hsk4v=loadJson('data/hsk4-official-vocab.json');
function hsk4Translation(word,pinyin){const row=hsk4v.find(x=>x.word===word&&x.pinyin===pinyin);if(!row)throw new Error('Missing HSK4 homograph '+word+' '+pinyin);return row.translation}
const chong=hsk4Translation('重','chóng'),zhong=hsk4Translation('重','zhòng');
if(!/дахин|давтан/.test(chong)||/хүнд/.test(chong))throw new Error('HSK4 重 chóng must carry the repeat sense only');
if(!/хүнд/.test(zhong)||/дахин|давтан/.test(zhong))throw new Error('HSK4 重 zhòng must carry the heavy/important sense only');
const kong=hsk4Translation('空','kōng'),kong4=hsk4Translation('空','kòng');
if(!/хоосон/.test(kong)||!/завтай|сул/.test(kong4))throw new Error('HSK4 空 readings need distinct Mongolian senses');
const shengVerb=hsk4v.find(x=>x.word==='生'&&x.partOfSpeech==='动')?.translation||'';
const shengAdj=hsk4v.find(x=>x.word==='生'&&x.partOfSpeech==='形、（副）')?.translation||'';
if(!/төрөх|бий болох/.test(shengVerb)||!/түүхий|боловсруулаагүй/.test(shengAdj))throw new Error('HSK4 生 verb/adjective senses must be separated');
if(hsk4v.length!==1000)throw new Error('HSK4 official vocabulary expected 1000 entries');
for(const row of hsk4v)requireText(row.translation,'HSK4 vocabulary '+row.word);
const hsk5v=loadJson('data/hsk5-official-vocab-batch1.json');
const hsk5legacy=JSON.parse(read('data/hsk5-words30.json')).split(',').filter(Boolean);
for(const [i,entry] of hsk5legacy.entries()){const p=entry.split('|');if(p.length!==2||!p[0].trim()||!p[1].trim())throw new Error('Malformed HSK5 legacy vocabulary row '+(i+1));if(/^[A-ZĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙǕǗǙǛ]/.test(p[1]))throw new Error('Unexpected uppercase pinyin in HSK5 legacy vocabulary: '+entry);if(/\d/.test(p[1]))throw new Error('Tone number should not remain in HSK5 pinyin: '+entry)}
if(hsk5v.entries.length!==320)throw new Error('HSK5 audited vocabulary batch expected 320 entries');
for(const row of hsk5v.entries)requireText(row.mn,'HSK5 vocabulary '+row.word);
const hsk6v=loadJson('data/hsk6-extension-verified.json');
for(const row of hsk6v.entries){requireText(row.mn,'HSK6 extension vocabulary '+row.word);if(!hskDict.has(row.word))throw new Error('HSK6 extension missing dictionary link: '+row.word)}
const hsk5ByWord=Object.fromEntries(hsk5v.entries.map(row=>[row.word,row]));
if(!/авьяас|чадвар/.test(hsk5ByWord['才']?.mn||'')||!/дөнгөж|зөвхөн/.test(hsk5ByWord['才']?.mn||''))throw new Error('HSK5 才 meanings must cover talent and adverbial senses');
if(hsk5ByWord['当']?.pinyin!=='dāng'||!examples['当']?.[0]?.includes('当老师'))throw new Error('HSK5 当 pronunciation and example must match the become/act-as sense');
if(hsk5ByWord['倒']?.pinyin!=='dǎo'||!hsk5ByWord['倒']?.example?.includes('树倒了')||!examples['倒']?.[0]?.includes('倒杯水'))throw new Error('HSK5 倒 example must match dǎo while the shared dictionary example remains dào');
if(!/dǎo: унах, хөмрөх/.test(hskDict.get('倒')||'')||!/dào: асгах, юүлэх/.test(hskDict.get('倒')||'')||!/градус; хэмжээ, зэрэг/.test(hskDict.get('度')||'')||/амралтаа өнгөрүүлэх/.test(hskDict.get('度')||'')||!/chǔ: байрлуулах/.test(hskDict.get('处')||'')||!/chù: газар, байр/.test(hskDict.get('处')||''))throw new Error('Polysemous meanings must be separated by pronunciation and word sense');
if(!/битгий/.test(hsk5ByWord['别']?.mn||''))throw new Error('HSK5 别 must include the prohibitive sense');
const book=loadJson('data/book-words.json');
for(const row of book.w)requireText(row[3],'book vocabulary '+row[0]);
const measures=loadJson('data/measure-words.json');
for(const [word,row] of Object.entries(measures.measures))requireText(row.mn,'measure word '+word);
const courses=loadJson('data/course-lessons.json');
for(const [i,row] of courses.entries()){requireText(row.t,'course lesson title '+i);requireText(row.n,'course lesson explanation '+i);for(const [j,item] of (row.i||[]).entries()){if(!Array.isArray(item)||item.length<3)throw new Error('Malformed course item '+i+':'+j);requireText(item[2],'course item translation '+i+':'+j)}}
const scenarios=loadJson('data/scenarios.json');
for(const [i,row] of scenarios.entries()){if(!Array.isArray(row.z)||!Array.isArray(row.m)||row.z.length!==row.m.length)throw new Error('Scenario translation count mismatch '+i);for(const [j,m] of row.m.entries())requireText(m,'scenario translation '+i+':'+j)}
const talks=loadJson('data/talk.json');
for(const scene of talks.sc)for(const [i,turn] of scene.turns.entries()){requireText(turn.m,'talk '+scene.id+' turn '+i);for(const [j,option] of (turn.o||[]).entries())requireText(option.m,'talk '+scene.id+' option '+i+':'+j)}
const graded=loadJson('data/graded-stories.json');
for(const story of graded.stories){for(const [i,line] of story.lines.entries())requireText(line.m,'graded story '+story.id+' line '+i);for(const [i,v] of story.vocab.entries())requireText(v.m,'graded story '+story.id+' vocab '+i)}
const stories=loadJson('data/stories.json');
for(const story of stories.items)for(const [i,line] of story.lines.entries())requireText(line.mn,'story '+story.id+' line '+i);
const world=loadJson('data/world.json');
for(const row of world.items)requireText(row.mn,'world fact '+row.id);
const worldDict=loadJson('data/world-dict.json');
for(const [word,row] of Object.entries(worldDict))requireText(row[1],'world dictionary '+word);
const falseFriends=loadJson('data/cn-jp-words.json');
for(const row of falseFriends){requireText(row[2],'Chinese false friend '+row[0]);requireText(row[5],'Japanese false friend '+row[3])}

console.log('Mongolian translation QA passed: '+hskDict.size+' HSK dictionary entries, '+Object.keys(hanziMn).length+' character glosses, '+Object.keys(cedict).length+' CEDICT entries, '+Object.keys(examples).length+' example translations, '+grammarRows.length+' grammar rows, '+official.items.length+' official grammar rows, '+hsk4v.length+' HSK4 and '+hsk5v.entries.length+' HSK5 vocabulary translations, '+book.w.length+' book words, '+courses.length+' lessons, '+scenarios.length+' dialogues, '+talks.sc.length+' role-play scenarios, '+world.items.length+' world facts.');
console.log('Dataset structural QA passed: '+grammarCount+' grammar rows, '+grammarDuplicates+' duplicate grammar keys, '+Object.keys(words).length+' HSK levels, '+Object.keys(translations).length+' grammar translations, '+mongolian.length+' Mongolian dictionary rows, '+Object.keys(examples).length+' examples.');

// Editorial quality guard: reviewed examples must not regress to generic filler.
// The audit also reports the remaining obvious template debt by HSK level for follow-up batches.
const reviewedExampleWords = ["挺好","落后","大自然","角度","努力","行动","保护","采取","对待","改进","互相","集体","加强","节约","克服","快速","利用","面对","前进","深入","卫生","信任","争取","自身","避免","法","法律","节省","缩短","统一","维护","养成","原则","抓紧","道德","服从","客户","相应","珍惜","正义","尊敬","尊重","能源","本质","策略","创建","毒品","和谐","税","消灭","协调","远离","根源","是非","地方","兴趣","爱好","班","帮忙","包子","杯","半年","出租车","打电话","对不起","放学","起床","休息","学校","星期","安静","安全","报名","不好意思","差不多","出发","地铁","方便","发现","复习","关心","机会","交通","旅行","按照","办理","保持","保存","保险","保证","成绩","出现","负责","改变","感到","计划","经过","百货","比分","冰雪","茶叶","唱片","诚信","尺寸","虫子","窗台","春季","大哥","大姐","大众","电动车","冬季","多样","耳机","二手","夫妻","构造","含量","毫升","口语","括号","岸上","白酒","悲剧","餐馆","餐饮","厂长","辞典","儿女","二维码","法制","高跟鞋","高温","高原","工作日","盒饭","贺卡","胡同儿","胡子","华语","画面","回信","火腿","机制","剪子","胶带","背心","奔跑","本地","本期","本土","笔试","必将","便是","遍地","表面上","病房","波动","补助","不仅仅","不怎么","不怎么样","不值","不至于","残疾人","层面","差异","常规","厂商","场馆","场景","车牌","车展","城区","赶不上","赶忙","刚好","高科技","高手","稿子","歌词","公众","高价","好友","后头","老公","老婆","泪水","类型","疗养","轮椅","毛衣","美金","美女","名牌儿","男士","宁静","暖气","胖子","培训班","期末","期中","汽水","前头","秋季","燃料","商务","深厚","神秘","食堂","市区","刷子","帅哥","松树","酸奶","孙女","套餐","特价","体操","外汇","网址","味儿","无限","吸管","鲜花","相片","新型","型号","胸部","学分","学年","牙刷","亚运会","眼泪","眼里","一般来说","医疗","以内","优良","在于","嘴巴","高度","国民","回头","或是","加以","脚步","今日","景象","酒鬼","局长","军人","口号","宽度","脸盆","两岸","铃声","流动","买卖","明亮","男性","南北","脑子","偶像","葡萄酒","气体","签名","强度","全都","群体","热量","人力","如此","也好","一带","在内","长度","长寿","之内","之外","之下","之中","直线","中药","众多","主体","专辑","总数","总体","车号","城乡","城镇","地名","肝","高层","高等","歌星","更是","工商","孤儿","国产","国歌","国会","国旗","果酱","海报","海军","海湾","合约","宏大","户外","机动车","基督教","吉利","茄子","家电","简介","剑","教堂","教育部","节假日","金额","近日","惊人","酒水","救命","就是说","就算","绝大多数","军舰","开关","考场","考题","客车","空军","口试","快车","宽阔","蓝领","老乡","乐曲","冷气","冷水","联赛","凉鞋","两侧","两手","流感","楼道","楼房","陆军","录音机","旅店","好不容易","好容易","好似","慢车","盲人","梅花","美容","秘书长","面对面","民歌","民工","民警","民意","名义","明日","母女","母子","奶粉","奶牛","内地","内外","内衣","排行榜","皮球","平台","恰好","恰恰","前方","强盗","强势","强壮","亲属","清洁工","清明节","球拍","球星","取款机","全新","却是","热点","热水器","热线","日夜","赛场","三明治","伤员","商城","上班族","上帝","少儿","设计师","生活费","圣诞节","师生","时节","食欲","事后","试点","适当","手续费","首脑","首相","书房","薯片","薯条","双打","司长","岁数","台灯","特大","特地","特快","通道","通红","同期","铜牌","拖鞋","外币","外观","外科","外头","外衣","外资","弯曲","顽皮","王后","网吧","往年","为此","为何","文娱","无边","无关","无效","洗衣粉","戏曲","西班牙语","先锋","想不到","小费","小于","笑脸","写字楼","写字台","心愿","心脏病","新人","新兴","行程","袖珍","学员","血管","野生","一代","一路上","一齐","一同","医药","艺人","议题","意想不到","意愿","阴影","音量","音像","应急","影迷","影响力","影星","优质","游人","游戏机","有关","雨衣","园地","圆珠笔","远远","早晚","炸弹","炸药","战场","战友","长短","长假","长跑","长远","这就是说","知名","直升机","只管","指数","指头","中等","中期","中外","忠心","钟头","珠宝","主持人","主角","专用","自来水","自我","自在","总部","总监","总量","租金","祖母","最佳","罪恶","座谈会","爱国","步行","测试","抄写","抽奖","出售","促销","动摇","隔开","供应","回复","检测","降温","列入","描述","替代","挑选","引进","赞赏","做梦","猜测","返回","分类","分离","高于","搞好","更换","共享","汇款","加热","加上","加速","驾照","减轻","将要","尽可能","救灾","看成","烤肉","困扰","漏洞","煤气","农产品","拍摄","启动","起到","签约","原有","增产","增大","增多","招生","制成","中毒","转化","转换","转向","自杀","必修","编制","变更","变换","变形","补考","补习","不成","参赛","参展","测定","查出","拆迁","炒股","炒作","改装","革新","公鸡","构建","关联","管道","很难说","衡量","互动","花费","化解","回应","急救","加盟","监测","接收","节能","截止","精品","救助","捐赠","捐助","开创","开设","开头","开夜车","看得见","看得起","看管","看好","看作","科研","联手","聊天儿","领取","留言","录像","路过","绿化","没收","母鸡","派出","陪同","聘请","评选","起点","强化","清洗","求职","取款","去掉","人权","认同","融合","融入","乳制品","入学","伤亡","上市","上演","深化","升级","升学","升值","识字","收取","收养","首席","送礼","送行","算是","提升","跳水","通报","同行","透露","退票","外部","外出","往来","望见","微波炉","卧铺","吸毒","显出","晓得","修车","眼看","养老","药品","要么","隐藏","用得着","游玩","预约","援助","运作","再生","遭到","增进","增值","整治","之类","只得","治病","重建","重组","赚钱","自学","摆动","此后","作","安","尺子","方","怀疑","身材","尾巴","县","优美","鼻子","丁","汗","登机牌","目录","国籍","黄瓜","饮料","杠杆","忙碌","服气","泡","腥","油腻","智慧","正气","章","疙瘩","功效"];
const genericExamplePatterns = [
  /我对.+很感兴趣[。！？!?]?/,
  /我对.+感兴趣[。！？!?]?/,
  /这个地方(?:很)?[\u3400-\u9fff]{1,10}[。！？!?]?/,
  /这个东西很[\u4e00-\u9fff]{1,8}[。！？!?]?/,
  /我对.+很有兴趣[。！？!?]?/
];
for (const word of reviewedExampleWords) {
  const sentence = examples[word]?.[0] || '';
  if (!sentence || genericExamplePatterns.some(pattern => pattern.test(sentence))) {
    throw new Error('Reviewed HSK example regressed to generic filler: ' + word);
  }
}
const exampleLevel = new Map();
for (let level = 1; level <= 6; level++) {
  for (const entry of words[level].split(',')) {
    const word = entry.split('|')[0].trim();
    if (word && !exampleLevel.has(word)) exampleLevel.set(word, level);
  }
}
const genericDebt = Array.from(exampleLevel.entries()).filter(([word]) => {
  const sentence = examples[word]?.[0] || '';
  return genericExamplePatterns.some(pattern => pattern.test(sentence));
});
const debtByLevel = Object.fromEntries(Array.from({length:6}, (_, i) => [i + 1, 0]));
for (const [word] of genericDebt) debtByLevel[exampleLevel.get(word)]++;
console.log('Editorial quality review: ' + reviewedExampleWords.length + ' curated examples protected from generic-template regression');
console.log('Remaining obvious generic-template candidates by HSK level: ' + JSON.stringify(debtByLevel) + ' (reported for staged editorial review)');
