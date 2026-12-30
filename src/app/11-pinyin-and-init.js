  /* ---------- pinyin -> Cyrillic (Palladius-style, approximate) ---------- */
  var PY_INIT=['zh','ch','sh','b','p','m','f','d','t','n','l','g','k','h','j','q','x','r','z','c','s','y','w'];
  var PY_FIN=['iang','iong','uang','ang','eng','ing','ong','ian','iao','uai','uan','üan','ia','ie','iu','ua','uo','ui','un','üe','ün','ai','ei','ao','ou','an','en','in','er','a','o','e','i','u','ü'];
  var CY_INIT={b:'б',p:'п',m:'м',f:'ф',d:'д',t:'т',n:'н',l:'л',g:'г',k:'к',h:'х',j:'цз',q:'ц',x:'с',zh:'чж',ch:'ч',sh:'ш',r:'ж',z:'цз',c:'ц',s:'с'};
  var CY_FIN={a:'а',o:'о',e:'э',i:'и',u:'у','ü':'юй',ai:'ай',ei:'эй',ao:'ао',ou:'оу',an:'ань',en:'энь',ang:'ан',eng:'эн',ong:'ун',er:'эр',ia:'я',ie:'е',iao:'яо',iu:'ю',ian:'янь',in:'инь',iang:'ян',ing:'ин',iong:'юн',ua:'уа',uo:'о',uai:'уай',ui:'уй',uan:'уань',un:'унь',uang:'уан','üe':'юэ','üan':'юань','ün':'юнь'};
  var CY_Y={a:'я',e:'е',ao:'яо',ou:'ю',an:'янь',in:'инь',ang:'ян',ing:'ин',ong:'юн',i:'и','ü':'юй','üe':'юэ','üan':'юань','ün':'юнь',o:'ё'};
  var CY_W={a:'ва',o:'во',ai:'вай',ei:'вэй',an:'вань',en:'вэнь',ang:'ван',eng:'вэн',u:'у'};
  var PY_TONE={'ā':'a','á':'a','ǎ':'a','à':'a','ē':'e','é':'e','ě':'e','è':'e','ī':'i','í':'i','ǐ':'i','ì':'i','ō':'o','ó':'o','ǒ':'o','ò':'o','ū':'u','ú':'u','ǔ':'u','ù':'u','ǖ':'ü','ǘ':'ü','ǚ':'ü','ǜ':'ü','v':'ü'};
  function cyrSyl(i,f){
    if(i==='y')return CY_Y[f]||null;
    if(i==='w')return CY_W[f]||null;
    if(!i)return CY_FIN[f]||null;
    var b=CY_INIT[i];if(!b)return null;
    if(f==='i'){if('zh ch sh r'.split(' ').indexOf(i)>-1)return b+'и';if('z c s'.split(' ').indexOf(i)>-1)return b+'ы';return b+'и'}
    if(f==='ui')return b+(i==='h'?'уэй':'уй');
    if('jqx'.indexOf(i)>-1&&f==='u')f='ü';
    var r=CY_FIN[f];if(!r)return null;
    if(f==='ü'&&'jqx'.indexOf(i)<0)r='юй';
    return b+r;
  }
  function pySeg(s){
    var memo={};
    function go(k,first){
      var key=k+'|'+first;if(memo[key]!==undefined)return memo[key];
      if(k===s.length)return (memo[key]={c:0,a:[]});
      var best=null,rest=s.slice(k);
      PY_INIT.concat(['']).forEach(function(ini){
        if(ini&&rest.indexOf(ini)!==0)return;
        var r2=rest.slice(ini.length);
        PY_FIN.forEach(function(fin){
          if(r2.indexOf(fin)!==0)return;
          var sub=go(k+ini.length+fin.length,false);if(!sub)return;
          var c=1+sub.c+((!ini&&!first)?10:0);
          if(!best||c<best.c)best={c:c,a:[[ini,fin]].concat(sub.a)};
        });
      });
      return (memo[key]=best||null);
    }
    return go(0,true);
  }
  function pyCyr(py){
    var out=[],ok=true;
    String(py||'').toLowerCase().split(/[\s,，、.。?？!！…·]+/).forEach(function(tok){
      if(!tok)return;
      var parts=tok.split(/['’-]/),res=[];
      parts.forEach(function(p){
        if(!p)return;
        var pl=Array.from(p).map(function(c){return PY_TONE[c]||c}).join('').replace(/([jqxy])u(?=e|an|n|$)/g,'$1ü');
        if(!/^[a-zü]+$/.test(pl)){ok=false;return}
        var sg=pySeg(pl);if(!sg){ok=false;return}
        sg.a.forEach(function(x){var c=cyrSyl(x[0],x[1]);if(c==null)ok=false;else res.push(c)});
      });
      if(res.length)out.push(res.join('-'));
    });
    return ok&&out.length?out.join(' '):'';
  }

  var lrnOpen=-1,LQ=null;
  function cyrOn(){return lget('hsk-cyr')!=='off'}
  var PY_I=[['b','爸','б','б/п хооронд, амьсгалгүй'],['p','怕','п','п, амьсгалтай'],['m','妈','м',''],['f','发','ф',''],['d','大','д','д/т хооронд, амьсгалгүй'],['t','他','т','т, амьсгалтай'],['n','那','н',''],['l','拉','л',''],['g','哥','г','г/к хооронд, амьсгалгүй'],['k','可','к','к, амьсгалтай'],['h','喝','х',''],['j','机','цз','ч/ж зөөлөн'],['q','七','ц','ч, амьсгалтай'],['x','西','с','ш/с зөөлөн'],['zh','知','чж','ж, хэл өргөсөн'],['ch','吃','ч','ч, хэл өргөсөн'],['sh','诗','ш',''],['r','日','ж','р/ж хооронд'],['z','子','цз','дз'],['c','词','ц',''],['s','四','с',''],['y','一','й',''],['w','五','в/у','']];
  var PY_F=[['a','啊'],['o','哦'],['e','鹅'],['i','衣'],['u','乌'],['ü','鱼'],['ai','爱'],['ei','黑'],['ao','好'],['ou','有'],['an','安'],['en','恩'],['ang','昂'],['eng','灯'],['ong','红'],['er','二'],['ia','家'],['ie','姐'],['iao','小'],['iu','六'],['ian','天'],['in','今'],['iang','想'],['ing','星'],['iong','用'],['ua','花'],['uo','我'],['uai','快'],['ui','水'],['uan','玩'],['un','春'],['uang','王'],['üe','月'],['üan','远'],['ün','云']];
  var PY_T=[['mā','妈','ээж','¯ өндөр, тэгш'],['má','麻','маалинга','ˊ өгсөх'],['mǎ','马','морь','ˇ доош дээш'],['mà','骂','хараах','ˋ огцом буух'],['ma','吗','(асуух)','хөнгөн, богино']];
  function pyChart(){
    var h='<div class="hint" style="margin:6px 0">'+esc(T('pyHint'))+'</div>'+
      '<div class="label" style="margin:8px 0 6px">'+esc(T('pyTone'))+'</div><div class="pyg">'+PY_T.map(function(x){return '<button class="pyt" type="button" data-speak="'+x[1]+'"><b>'+x[0]+'</b><span class="z" lang="zh">'+x[1]+'</span><small>'+esc(LT(x[2]))+'</small><small>'+esc(LT(x[3]))+'</small></button>'}).join('')+'</div>'+
      '<div class="label" style="margin:12px 0 6px">'+esc(T('pyInit'))+'</div><div class="pyg">'+PY_I.map(function(x){return '<button class="pyt" type="button" data-speak="'+x[1]+'"><b>'+x[0]+'</b><span class="z" lang="zh">'+x[1]+'</span><small>'+esc(x[2])+'</small>'+(x[3]?'<small>'+esc(LT(x[3]))+'</small>':'')+'</button>'}).join('')+'</div>'+
      '<div class="label" style="margin:12px 0 6px">'+esc(T('pyFin'))+'</div><div class="pyg">'+PY_F.map(function(x){var c=pyCyr(x[0]==='ü'?'yu':x[0]);return '<button class="pyt" type="button" data-speak="'+x[1]+'"><b>'+x[0]+'</b><span class="z" lang="zh">'+x[1]+'</span><small>'+esc(CY_FIN[x[0]]||'')+'</small></button>'}).join('')+'</div>';
    return h;
  }
  var CMP=[
   {t:'Өгүүлбэрийн дараалал',n:'Монголд үйл үг өгүүлбэрийн төгсгөлд ордог (Би алим иднэ). Хятадад эзэний дараа шууд орж, объект нь ард нь байна: Эзэн + Үйл + Объект.',
    i:[['我吃苹果。','wǒ chī píngguǒ','Би алим иднэ.'],['他喝茶。','tā hē chá','Тэр цай ууна.']]},
   {t:'Нөхцөл, төгсгөл байхгүй',n:'Хятад үг хүн, тоо, цагаар хувирдаггүй. Монголд «иднэ / идсэн / идэж байна» гэж төгсгөл солигддог бол хятадад 了, 过, 在 зэрэг тусдаа үгээр илэрхийлнэ.',
    i:[['我吃饭。','wǒ chī fàn','Би хоол иднэ.'],['我吃了饭。','wǒ chī le fàn','Би хоол идлээ.'],['我在吃饭。','wǒ zài chī fàn','Би хоол идэж байна.']]},
   {t:'Тоолуур үг (量词)',n:'Тоо, нэрийн хооронд тоолуур үг заавал орно: тоо + тоолуур + нэр. Монголын «нэг ширхэг, нэг толгой» гэхтэй төстэй боловч хятадад үг бүр өөрийн тоолууртай.',
    i:[['一个人','yí gè rén','нэг хүн'],['一本书','yì běn shū','нэг ном'],['一张纸','yì zhāng zhǐ','нэг цаас'],['一只狗','yì zhī gǒu','нэг нохой']]},
   {t:'Цаг → газар → үйл',n:'Хятад өгүүлбэрт цаг, газрын үг үйл үгийн өмнө дараалан орно.',
    i:[['我明天在学校学习。','wǒ míngtiān zài xuéxiào xuéxí','Би маргааш сургууль дээр сурна.'],['他今天在家休息。','tā jīntiān zài jiā xiūxi','Тэр өнөөдөр гэртээ амарна.']]},
   {t:'Тэмдэг нэрийн өмнө 是 хэрэглэхгүй',n:'«Би завгүй» гэхэд 我是忙 гэж хэлдэггүй. Тэмдэг нэрийн өмнө ихэвчлэн 很 орно (энд «маш» гэсэн хүчтэй утгагүй). 是-г нэрийн өмнө, «мөн» гэсэн утгаар хэрэглэнэ.',
    i:[['我很忙。','wǒ hěn máng','Би завгүй.'],['她很高。','tā hěn gāo','Тэр өндөр.'],['我是学生。','wǒ shì xuéshēng','Би сурагч.']]},
   {t:'不 ба 没',n:'不 — ирээдүй, зуршил, хүсэл («…гүй»). 没 — өнгөрсөн («…аагүй») болон «байхгүй» (没有).',
    i:[['我不去。','wǒ bú qù','Би явахгүй.'],['我没去。','wǒ méi qù','Би яваагүй.'],['我没有书。','wǒ méiyǒu shū','Надад ном байхгүй.']]},
   {t:'Асуух үг 吗',n:'Монголын «уу / үү»-тэй адил өгүүлбэрийн төгсгөлд орж, өгүүлбэрийг асуулт болгоно.',
    i:[['你是学生吗？','nǐ shì xuéshēng ma','Чи сурагч уу?'],['你吃饭了吗？','nǐ chī fàn le ma','Чи хоол идсэн үү?']]},
   {t:'的 — «-ын / -ийн»',n:'的 нь Монголын харьяалахын тийн ялгалтай (-ын/-ийн/-ийн) адил үүрэгтэй: хамаарал заана.',
    i:[['我的书','wǒ de shū','миний ном'],['妈妈的手机','māma de shǒujī','ээжийн утас']]},
   {t:'Тон андуурвал утга өөрчлөгдөнө',n:'Ижил дуудлагатай боловч тон өөр үгс бий. Тонгоо сайн ялгаж сур.',
    i:[['买 / 卖','mǎi / mài','худалдан авах / зарах'],['妈 / 马','mā / mǎ','ээж / морь'],['问 / 吻','wèn / wěn','асуух / үнсэх'],['水 / 睡','shuǐ / shuì','ус / унтах']]}
  ];
  function cmpChart(){
    return CMP.map(function(c,k){
      return '<div class="gm"><b>'+(k+1)+'. '+esc(LT(c.t))+'</b><span class="hint">'+esc(LT(c.n))+'</span>'+c.i.map(function(x){
        var sp=x[0].replace(/ \/ /g,'，').split('，')[0];
        return '<div class="w"><span class="h" lang="zh">'+esc(x[0])+'</span><span><span class="p">'+esc(x[1])+'</span><br><span class="m">'+esc(LT(x[2]))+'</span></span><span><button class="btn small ghost" type="button" data-speak="'+esc(sp)+'">🔊</button></span></div>';
      }).join('')+'</div>';
    }).join('');
  }
  var TSETS=[
   [['mā','妈','ээж'],['má','麻','маалинга'],['mǎ','马','морь'],['mà','骂','хараах']],
   [['mǎi','买','худалдан авах'],['mài','卖','зарах']],
   [['shuí','谁','хэн'],['shuǐ','水','ус'],['shuì','睡','унтах']],
   [['wēn','温','дулаахан'],['wén','文','бичиг'],['wěn','吻','үнсэх'],['wèn','问','асуух']],
   [['shū','书','ном'],['shú','熟','боловсорсон'],['shǔ','数','тоолох'],['shù','树','мод']],
   [['tāng','汤','шөл'],['táng','糖','чихэр'],['tǎng','躺','хэвтэх'],['tàng','烫','халуун шатаах']],
   [['qī','七','долоо'],['qí','骑','унах'],['qǐ','起','босох'],['qì','气','уур, хий']],
   [['xī','西','баруун'],['xí','习','дадах'],['xǐ','洗','угаах'],['xì','戏','жүжиг']],
   [['jī','鸡','тахиа'],['jí','急','яарах'],['jǐ','几','хэд'],['jì','记','тэмдэглэх']],
   [['shī','诗','шүлэг'],['shí','十','арав'],['shǐ','使','ашиглах'],['shì','是','мөн']],
   [['fēi','飞','нисэх'],['féi','肥','тарган'],['fèi','费','зарцуулах']],
   [['yī','一','нэг'],['yí','姨','ээжийн эгч'],['yǐ','以','-аар'],['yì','意','санаа']]
  ];
  var RAD=DATA.RAD;
  var SCN=DATA.SCN;
  var SC_L={mn:['🎬 Харилцан яриа','🔤 Үг/өгүүлбэр'],en:['🎬 Dialogue','🔤 Words/sentences'],ru:['🎬 Диалог','🔤 Слова/предложения'],ja:['🎬 会話','🔤 単語・文']};
  var DK=null;
  function dkNorm(t){return String(t||'').replace(/[\s　-〿＀-￯.,!?;:'"()\-—…·]/g,'')}
  function dkPool(lv){
    var pool=hskPool(),L={};pool.forEach(function(x){L[x.h]=x.l});
    var X=(window.DATA&&DATA.EXD)||{},out=[],seen={};Object.keys(X).forEach(function(h){var l=L[h];if(!l||l>lv)return;var z=X[h][0];if(!seen[z]){seen[z]=1;out.push({z:z,m:X[h][1]})}});
    return out;
  }
  function dkMake(){
    if(DK.mode==='s'){var sp=SCN.filter(function(x){return x.l<=DK.lv});if(!sp.length)sp=SCN;var sc=sp[Math.floor(Math.random()*sp.length)];
      var k=Math.min(DK.len||3,sc.z.length),st=Math.floor(Math.random()*(sc.z.length-k+1)),ix=[];for(var q=st;q<st+k;q++)ix.push(q);
      DK.items=[1];DK.text=ix.map(function(i){return sc.z[i]}).join('');DK.mn=sc.t+' — '+ix.map(function(i){return sc.w[i]+': '+sc.m[i]}).join(' ');DK.checked=false;return}
    var pool=dkPool(DK.lv),n=DK.len,out=[];
    for(var i=0;i<n&&pool.length;i++){var k=Math.floor(Math.random()*pool.length);out.push(pool.splice(k,1)[0])}
    DK.items=out;DK.text=out.map(function(x){return x.z}).join('');DK.mn=out.map(function(x){return x.m}).join(' ');DK.checked=false;
  }
  function dkLcs(a,b){
    var A=Array.from(a),B=Array.from(b),n=A.length,m=B.length,d=[];
    for(var i=0;i<=n;i++){d.push(new Array(m+1).fill(0))}
    for(i=1;i<=n;i++)for(var j=1;j<=m;j++)d[i][j]=A[i-1]===B[j-1]?d[i-1][j-1]+1:Math.max(d[i-1][j],d[i][j-1]);
    var okA=new Array(n).fill(false),okB=new Array(m).fill(false);i=n;j=m;
    while(i>0&&j>0){if(A[i-1]===B[j-1]){okA[i-1]=true;okB[j-1]=true;i--;j--}else if(d[i-1][j]>=d[i][j-1])i--;else j--}
    return {A:A,B:B,okA:okA,okB:okB,n:d[n][m]};
  }
  function dkRender(){
    var bx=$('dictBox');
    if(!DK||!DK.items){
      bx.innerHTML='<div class="lq"><div class="hint">'+esc(T('dictHint'))+'</div>'+
        '<div class="label">'+esc(T('dictLvl'))+'</div><div class="row" style="flex-wrap:wrap">'+[1,2,3,4].map(function(l){return '<button class="chip" type="button" data-dklv="'+l+'" aria-pressed="'+((DK&&DK.lv||Math.min(lvOf(),4))===l)+'">HSK '+l+'</button>'}).join('')+'</div>'+
        '<div class="label">'+esc(T('dictLen'))+'</div><div class="row" style="flex-wrap:wrap">'+[[2,'dictS'],[3,'dictM'],[5,'dictL']].map(function(a){return '<button class="chip" type="button" data-dkn="'+a[0]+'" aria-pressed="'+((DK&&DK.len||3)===a[0])+'">'+esc(T(a[1]))+'</button>'}).join('')+'</div>'+
        '<div class="row" style="flex-wrap:wrap;margin-bottom:8px">'+[['w',1],['s',0]].map(function(a){var on=((DK&&DK.mode)||'w')===a[0];return '<button class="chip" type="button" data-dkmode="'+a[0]+'" aria-pressed="'+on+'">'+esc((SC_L[lang]||SC_L.mn)[a[1]?1:0===a[1]?0:0])+'</button>'}).join('')+'</div>'+'<button class="btn" type="button" data-dkstart="1">'+esc(T('decStart'))+'</button></div>';return}
    var h='<div class="lq"><div class="row" style="flex-wrap:wrap"><button class="btn" type="button" data-dkplay="n">▶ '+esc(T('dictPlay'))+'</button><button class="btn ghost" type="button" data-dkplay="s">🐢 '+esc(T('dictSlow'))+'</button></div>'+
      '<textarea id="dkIn" rows="4" lang="zh" placeholder="'+esc(T('dictPh'))+'" style="width:100%;margin:10px 0;font-size:1.2rem" '+(DK.checked?'readonly':'')+'>'+esc(DK.val||'')+'</textarea>';
    if(!DK.checked)h+='<button class="btn" type="button" data-dkcheck="1">'+esc(T('dictCheck'))+'</button>';
    else{
      var r=DK.res,pct=r.pct;
      h+='<div><b>'+esc(T('dictScore',{p:pct}))+'</b></div><div class="label">'+esc(T('dictAnswer'))+'</div><div lang="zh" style="font-size:1.4rem;line-height:1.7">'+
        r.A.map(function(c,i){return '<span style="color:'+(r.okA[i]?'var(--ok)':'var(--bad)')+(r.okA[i]?'':';text-decoration:underline')+'">'+esc(c)+'</span>'}).join('')+'</div>'+
        (r.B.some(function(c,i){return !r.okB[i]})?'<div class="label">'+esc(T('dictYours'))+'</div><div lang="zh" style="font-size:1.2rem">'+r.B.map(function(c,i){return '<span style="color:'+(r.okB[i]?'inherit':'var(--bad)')+(r.okB[i]?'':';text-decoration:line-through')+'">'+esc(c)+'</span>'}).join('')+'</div>':'')+
        '<div class="hint" style="margin-top:8px">🇲🇳 '+esc(DK.mn)+'</div>'+
        '<div class="row" style="flex-wrap:wrap;margin-top:8px"><button class="btn" type="button" data-dkstart="1">'+esc(T('dictNext'))+'</button><button class="btn ghost" type="button" data-dkplay="n">🔊</button></div>';
    }
    bx.innerHTML=h+'</div>';
  }
  document.addEventListener('click',function(e){
    if(e.target.closest('#dictOpen')){var bx=$('dictBox');bx.hidden=!bx.hidden;if(!bx.hidden){DK=DK&&{lv:DK.lv,len:DK.len}||null;dkRender()}$('dictOpen').setAttribute('aria-pressed',bx.hidden?'false':'true');return}
    var b=e.target.closest('[data-dklv]');if(b){DK=DK||{};DK.lv=+b.dataset.dklv;dkRender();return}
    b=e.target.closest('[data-dkmode]');if(b){DK=DK||{};DK.mode=b.dataset.dkmode;dkRender();return}
    b=e.target.closest('[data-dkn]');if(b){DK=DK||{};DK.len=+b.dataset.dkn;dkRender();return}
    if(e.target.closest('[data-dkstart]')){
      DK=DK||{};DK.lv=DK.lv||Math.min(lvOf(),4);DK.len=DK.len||3;DK.val='';
      if(DK.mode!=='s'&&!DATA.EXD&&window.ensureData){
        toast('Жишээ өгүүлбэр ачаалж байна…');
        window.ensureData('EXD').then(function(){dkMake();dkRender();setTimeout(function(){dkSay('n')},200)}).catch(function(){toast('Дасгалын өгөгдөл ачаалж чадсангүй. Дахин оролдоно уу.','oops')});
        return;
      }
      dkMake();dkRender();setTimeout(function(){dkSay('n')},200);return;
    }
    b=e.target.closest('[data-dkplay]');if(b){if(DK&&DK.text)dkSay(b.dataset.dkplay);return}
    if(e.target.closest('[data-dkcheck]')&&DK&&DK.items){
      var v=$('dkIn').value;DK.val=v;var u=dkNorm(v),t=dkNorm(DK.text),r=dkLcs(t,u);
      r.pct=t.length?Math.round(r.n*100/Math.max(t.length,Array.from(u).length||1)):0;if(!u)r.pct=0;
      DK.res=r;DK.checked=true;var xp=r.pct>=100?10:r.pct>=80?5:r.pct>=50?2:0;
      if(xp&&hasProfile())addXp(xp);dkRender();return}
  });
  function dkSay(mode){
    var old=lget('hsk-rate');try{localStorage.setItem('hsk-rate',mode==='s'?'slow':'normal')}catch(e){}
    speak(DK.text);setTimeout(function(){try{if(old)localStorage.setItem('hsk-rate',old);else localStorage.removeItem('hsk-rate')}catch(e){}},300);
  }

  var DG=null;
  function decParts(c){return c[1].map(function(x){if(x.charAt(0)==='~')return '<span lang="zh" style="font-size:1.5rem">'+x.slice(1)+'</span><small>🔉 '+esc(T('decSound'))+'</small>';var r=RAD[x];return '<span lang="zh" style="font-size:1.5rem">'+x+'</span><small>'+esc(r?r[LI[lang]]||r[1]:'')+'</small>'}).map(function(h){return '<span style="display:inline-flex;flex-direction:column;align-items:center;margin:0 6px">'+h+'</span>'}).join('+')}
  function decRound(){
    var c=DEC[Math.floor(Math.random()*DEC.length)],opts=[c];
    while(opts.length<4){var r=DEC[Math.floor(Math.random()*DEC.length)];if(!opts.some(function(o){return o[0]===r[0]}))opts.push(r)}
    DG.cur={c:c,opts:shuf(opts),lock:0};
  }
  function decRender(){
    var bx=$('decBox');
    if(!DG){bx.innerHTML='<div class="lq"><div class="hint">'+esc(T('decHint'))+'</div><button class="btn" type="button" data-decstart="1">'+esc(T('decStart'))+'</button></div>';return}
    if(DG.k>=DG.n){var xp=DG.ok*5;if(!DG.paid){DG.paid=1;if(hasProfile())addXp(xp)}
      bx.innerHTML='<div class="lq"><b>'+esc(T('decRes',{a:DG.ok,b:DG.n,x:xp}))+'</b><button class="btn" type="button" data-decstart="1">'+esc(T('tnAgain'))+'</button></div>';return}
    var cu=DG.cur;
    bx.innerHTML='<div class="lq"><div class="hint">'+(DG.k+1)+' / '+DG.n+'</div><div style="text-align:center;margin:8px 0">'+decParts(cu.c)+' = ?</div><div class="opts">'+
      cu.opts.map(function(o,n){return '<button class="btn ghost" type="button" data-decopt="'+n+'" lang="zh" style="font-size:1.6rem">'+o[0]+'</button>'}).join('')+'</div></div>';
  }
  document.addEventListener('click',function(e){
    if(e.target.closest('#decOpen')){var bx=$('decBox');bx.hidden=!bx.hidden;if(!bx.hidden){DG=null;decRender()}$('decOpen').setAttribute('aria-pressed',bx.hidden?'false':'true');return}
    if(e.target.closest('[data-decstart]')){DG={k:0,ok:0,n:10};decRound();decRender();return}
    var b=e.target.closest('[data-decopt]');
    if(b&&DG&&DG.cur&&!DG.cur.lock){
      var cu=DG.cur,o=cu.opts[+b.dataset.decopt],right=o[0]===cu.c[0];cu.lock=1;
      b.style.background=right?'var(--ok)':'var(--bad)';b.style.color='#fff';
      if(!right)document.querySelectorAll('#decBox [data-decopt]').forEach(function(x){if(cu.opts[+x.dataset.decopt][0]===cu.c[0]){x.style.background='var(--ok)';x.style.color='#fff'}});
      if(right)DG.ok++;speak(cu.c[0]);
      setTimeout(function(){if(!DG)return;DG.k++;if(DG.k<DG.n)decRound();decRender()},right?800:1600);
    }
  });

  var TG=null;
  function tnRound(){
    var set=TSETS[Math.floor(Math.random()*TSETS.length)],c=set[Math.floor(Math.random()*set.length)];
    TG.cur={c:c,set:shuf(set),lock:0};speak(c[1]);
  }
  function tnRender(){
    var bx=$('toneBox');
    if(!TG){bx.innerHTML='<div class="lq tn"><div class="hint">'+esc(T('tnHint'))+'</div><button class="btn" type="button" data-tnstart="1">'+esc(T('tnStart'))+'</button></div>';return}
    if(TG.k>=TG.n){
      var xp=TG.ok*5;if(!TG.paid){TG.paid=1;if(hasProfile())addXp(xp)}
      bx.innerHTML='<div class="lq tn"><b>'+esc(T('tnRes',{a:TG.ok,b:TG.n,x:xp}))+'</b><button class="btn" type="button" data-tnstart="1">'+esc(T('tnAgain'))+'</button></div>';return;
    }
    var cu=TG.cur;
    bx.innerHTML='<div class="lq tn"><div class="hint">'+(TG.k+1)+' / '+TG.n+'</div><div style="text-align:center"><button class="btn" type="button" data-tnplay="1">'+esc(T('tnListen'))+'</button></div><div class="opts">'+
      cu.set.map(function(o,n){return '<button class="btn ghost" type="button" data-tnopt="'+n+'"><b lang="zh" style="font-size:1.4rem">'+o[1]+'</b><span class="p">'+o[0]+'</span><small>'+esc(LT(o[2]))+'</small></button>'}).join('')+'</div></div>';
  }
  document.addEventListener('click',function(e){
    if(e.target.closest('#cmpOpen')){var bx=$('cmpBox');bx.hidden=!bx.hidden;if(!bx.hidden)bx.innerHTML=cmpChart();$('cmpOpen').setAttribute('aria-pressed',bx.hidden?'false':'true');return}
    if(e.target.closest('#toneOpen')){var tb=$('toneBox');tb.hidden=!tb.hidden;if(!tb.hidden){TG=null;tnRender()}$('toneOpen').setAttribute('aria-pressed',tb.hidden?'false':'true');return}
    if(e.target.closest('[data-tnstart]')){TG={k:0,ok:0,n:10};tnRound();tnRender();return}
    if(e.target.closest('[data-tnplay]')&&TG&&TG.cur){speak(TG.cur.c[1]);return}
    var b=e.target.closest('[data-tnopt]');
    if(b&&TG&&TG.cur&&!TG.cur.lock){
      var cu=TG.cur,o=cu.set[+b.dataset.tnopt],right=o[1]===cu.c[1];cu.lock=1;
      b.classList.add(right?'ok':'no');
      if(!right)document.querySelectorAll('.tn [data-tnopt]').forEach(function(x){if(cu.set[+x.dataset.tnopt][1]===cu.c[1])x.classList.add('ok')});
      if(right)TG.ok++;
      setTimeout(function(){if(!TG)return;TG.k++;if(TG.k<TG.n)tnRound();tnRender()},right?700:1400);
    }
  });
  function lqBuild(L){
    var items=L.i.filter(function(x){return x[0]&&x[2]});if(items.length<2)return [];
    var pool=[];LESSONS.forEach(function(M){M.i.forEach(function(x){if(x[0]&&x[2])pool.push(x)})});
    var src=shuf(items).slice(0,Math.min(5,items.length));
    return src.map(function(x,k){
      var type=k%2?'zh':'mn',opts=[x],g=0;
      while(opts.length<Math.min(4,pool.length)&&g++<300){var r=pool[Math.floor(Math.random()*pool.length)];if(!opts.some(function(o){return o[0]===r[0]||o[2]===r[2]}))opts.push(r)}
      return {x:x,type:type,opts:shuf(opts)};
    });
  }
  function lqRender(i){
    var q=LQ,h='';
    if(q.k>=q.qs.length){
      var pass=q.ok>=Math.ceil(q.qs.length*0.7);
      h='<div class="lq"><b>'+esc(T('lqRes',{a:q.ok,b:q.qs.length}))+'</b><div>'+esc(T(pass?'lqPass':'lqFail'))+'</div><button class="btn" type="button" data-lqagain="'+i+'">'+esc(T('lqAgain'))+'</button></div>';
      return h;
    }
    var c=q.qs[q.k];
    h='<div class="lq"><div class="hint">'+(q.k+1)+' / '+q.qs.length+' · '+esc(T(c.type==='zh'?'lqQ2':'lqQ1'))+'</div>';
    if(c.type==='mn')h+='<div class="q" lang="zh">'+esc(c.x[0])+'</div><div style="text-align:center"><button class="btn small ghost" type="button" data-speak="'+esc(c.x[0])+'">🔊</button></div>';
    else h+='<div class="q" style="font-family:inherit;font-size:1.2rem">'+esc(LT(c.x[2]))+'</div>';
    h+='<div class="opts">'+c.opts.map(function(o,n){return '<button class="btn ghost" type="button" data-lqopt="'+n+'"'+(c.type==='zh'?' lang="zh" style="font-size:1.3rem"':'')+'>'+esc(c.type==='zh'?o[0]:LT(o[2]))+'</button>'}).join('')+'</div></div>';
    return h;
  }
  function renderLearn(){
    var el=$('lrnList');if(!el||!LESSONS)return;
    $('lrnCard').hidden=!hasProfile();
    if($('footbar'))$('footbar').hidden=!hasProfile()&&!isGuest();
    $('cyrTog').setAttribute('aria-pressed',cyrOn()?'true':'false');
    var done=lrnDoneArr();
    $('lrnProg').textContent=T('lrnProg',{a:done.length,b:LESSONS.length});$('lrnBar').style.width=Math.round(done.length*100/LESSONS.length)+'%';
    var cy=cyrOn(),pl=-1,ord=lrnOrder(),nx=-1;
    ord.forEach(function(j){if(nx<0&&done.indexOf(j)<0)nx=j});
    $('tcTog').setAttribute('aria-pressed',lget('hsk-tc')==='off'?'false':'true');
    $('pyTog').setAttribute('aria-pressed',lget('hsk-py')==='hide'?'true':'false');
    renderTcLeg();renderNext(nx,ord,done.length);
    el.innerHTML=ord.map(function(i,pos){var L=LESSONS[i];
      var lh=(L.lv||0)!==pl?'<h2>'+(L.lv===9?esc(T('lrnDaily')):L.lv?'HSK '+L.lv:esc(T('lrnL0')))+'</h2>':'';pl=L.lv||0;
      var d=done.indexOf(i)>-1,open=lrnOpen===i,h='<div class="gm"><button class="btn'+(open?'':' ghost')+'" type="button" data-lopen="'+i+'" style="text-align:left">'+(d?'✓ ':'')+(pos+1)+'. '+esc(LT(L.t))+'</button>';
      if(open){
        h+='<span class="hint">'+esc(LT(L.n))+'</span>';
        if(LQ&&LQ.i===i)h+=lqRender(i);
        else{
          h+=L.i.map(function(x){
            var c=cy?pyCyr(x[1]):'';
            return '<div class="w"><span class="h" lang="zh">'+esc(x[0])+'</span><span><span class="p">'+esc(x[1])+'</span>'+(c?'<br><span class="cy">'+esc(c)+'</span>':'')+'<br><span class="m">'+esc(LT(x[2]))+'</span></span><span><button class="btn small ghost" type="button" data-speak="'+esc(x[0])+'">🔊</button> <button class="btn small ghost" type="button" data-write="'+esc(x[0])+'">✍</button></span></div>';
          }).join('')+(L.e&&L.e.length?'<section class="lesson-examples" aria-label="'+esc(LT('Жишээ өгүүлбэр'))+'"><b>'+esc(LT('Жишээ өгүүлбэр'))+'</b>'+L.e.map(function(x){return '<div class="lesson-example"><div class="lesson-example-main"><div class="lesson-example-hanzi" lang="zh">'+esc(x[0])+'</div><div class="lesson-example-pinyin">'+esc(x[1])+'</div><div class="lesson-example-meaning">'+esc(LT(x[2]))+'</div></div><button class="btn small ghost" type="button" data-speak="'+esc(x[0])+'">🔊</button></div>'}).join('')+'</section>':'')+(hasProfile()?'<button class="btn" type="button" data-lquiz="'+i+'">'+esc(T('lrnQuiz'))+'</button>':'')+(d||!hasProfile()?'':'<button class="btn ghost" type="button" data-ldone="'+i+'">'+T('lrnDone')+'</button>');
        }
      }
      return lh+h+'</div>';
    }).join('')+(done.length===LESSONS.length?'<button class="btn" type="button" data-gohsk="1">'+T('lrnGo')+'</button>':'');
  }
  function lessonDone(n){
    var arr=lrnDoneArr().slice();if(arr.indexOf(n)<0){arr.push(n);Object.assign(S.profile,{lrn:arr});pPatch({lrn:arr});addXp(10)}
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-lopen]');
    if(b){var i=+b.dataset.lopen;lrnOpen=lrnOpen===i?-1:i;LQ=null;renderLearn();return}
    b=e.target.closest('[data-ldone]');
    if(b&&hasProfile()){lessonDone(+b.dataset.ldone);lrnOpen=-1;LQ=null;renderLearn();return}
    b=e.target.closest('[data-lquiz],[data-lqagain]');
    if(b){var n=+(b.dataset.lquiz!=null?b.dataset.lquiz:b.dataset.lqagain),qs=lqBuild(LESSONS[n]);if(!qs.length)return;LQ={i:n,qs:qs,k:0,ok:0,lock:0};renderLearn();return}
    b=e.target.closest('[data-lqopt]');
    if(b&&LQ&&!LQ.lock){
      var c=LQ.qs[LQ.k],pick=+b.dataset.lqopt,right=c.opts[pick][0]===c.x[0];LQ.lock=1;
      b.classList.add(right?'ok':'no');
      if(!right)document.querySelectorAll('.lq [data-lqopt]').forEach(function(x){if(c.opts[+x.dataset.lqopt][0]===c.x[0])x.classList.add('ok')});
      if(right)LQ.ok++;
      setTimeout(function(){
        if(!LQ)return;LQ.lock=0;LQ.k++;
        if(LQ.k>=LQ.qs.length&&LQ.ok>=Math.ceil(LQ.qs.length*0.7)&&hasProfile())lessonDone(LQ.i);
        renderLearn();
      },right?600:1200);return;
    }
    if(e.target.closest('#pyOpen')){var bx=$('pyBox');bx.hidden=!bx.hidden;if(!bx.hidden)bx.innerHTML=pyChart();$('pyOpen').setAttribute('aria-pressed',bx.hidden?'false':'true');return}
    if(e.target.closest('#cyrTog')){lset('hsk-cyr',cyrOn()?'off':'on');renderLearn();return}
    if(e.target.closest('[data-golearn]')){showTab('learn');renderLearn();return}
    if(e.target.closest('#lrnBack')){showTab('today');return}
    if(e.target.closest('[data-gohsk]')){hLv=1;hLim=60;showTab('hsk');renderHsk()}
  });

  /* ---------- анхан шатны сайжруулалт: хичээлийн дараалал, «дараагийн хичээл», тоны өнгө, пиньин нуух ---------- */
  /* Хадгалсан ахиц (lrn) нь хичээлийн индексээр хадгалагддаг тул өгөгдлийг эрэмбэлэхгүй, зөвхөн харуулах дарааллыг өөрчилнө:
     анхан шат → өдөр тутмын хэллэг → HSK 2 → HSK 3 */
  function lrnOrder(){
    var rk=function(L){var v=L.lv||0;return v===9?1:v?v+1:0};
    return LESSONS.map(function(L,i){return i}).sort(function(a,b){return rk(LESSONS[a])-rk(LESSONS[b])||a-b});
  }
  function renderNext(nx,ord,nd){
    var el=$('lrnNext');if(!el)return;
    if(nx<0){el.innerHTML='';return}
    el.innerHTML='<div class="card lnext"><div class="label">'+esc(T(nd?'lrnNextN':'lrnNextT'))+'</div><div class="lntt">'+(ord.indexOf(nx)+1)+'. '+esc(LT(LESSONS[nx].t))+'</div><div class="hint">'+esc(T('lrnNextHint'))+'</div><button class="btn" type="button" data-lnext="'+nx+'">'+esc(T('lrnNextGo'))+'</button></div>';
  }
  function renderTcLeg(){
    var g=$('tcLeg');if(!g)return;
    var off=lget('hsk-tc')==='off';g.hidden=off;if(off)return;
    var lb=T('lrnTcLbl').split('|'),sy=['mā','má','mǎ','mà','ma'];
    g.innerHTML=sy.map(function(s,k){return '<span><span class="tn t'+(k<4?k+1:0)+'">'+esc(s)+'</span> <b>'+(k<4?k+1:'·')+'</b> '+esc(lb[k]||'')+'</span>'}).join('');
  }
  /* пиньиний слог бүрийг тоноор нь өнгөлнө (диакритик тэмдгээр тодорхойлно; тэмдэггүй = хөнгөн тон) */
  var TONE_CH={};
  [['āēīōūǖ',1],['áéíóúǘń',2],['ǎěǐǒǔǚň',3],['àèìòùǜǹ',4]].forEach(function(g){Array.from(g[0]).forEach(function(c){TONE_CH[c]=g[1]})});
  function toneOfStr(s){for(var c of s){if(TONE_CH[c])return TONE_CH[c]}return 0}
  function tonePy(p){try{return toneHtml(p)}catch(e){return esc(p)}}
  function toneHtml(src){
    var parts=String(src).normalize('NFC').split(/([A-Za-zÀ-ɏḿ]+)/);
    return parts.map(function(p,k){
      if(k%2===0)return esc(p);
      var pl=Array.from(p.toLowerCase()).map(function(c){return PY_TONE[c]||c}).join('').replace(/([jqxy])u(?=e|an|n|$)/g,'$1ü'),
          sg=/^[a-zü]+$/.test(pl)&&pl.length===p.length?pySeg(pl):null;
      if(!sg||!sg.a.length)return '<span class="tn t'+toneOfStr(p)+'">'+esc(p)+'</span>';
      var pos=0;
      return sg.a.map(function(x){var n=x[0].length+x[1].length,s=p.slice(pos,pos+n);pos+=n;return '<span class="tn t'+toneOfStr(s)+'">'+esc(s)+'</span>'}).join('');
    }).join('');
  }
  var tcQ=0;
  function tcRun(){
    tcQ=0;
    document.querySelectorAll('.w .p:not([data-tc])').forEach(function(el){
      el.setAttribute('data-tc','1');
      if(el.children.length)return;
      try{el.innerHTML=toneHtml(el.textContent)}catch(err){}
    });
  }
  function applyPrefs(){
    document.body.classList.toggle('tc-off',lget('hsk-tc')==='off');
    document.body.classList.toggle('py-off',lget('hsk-py')==='hide');
  }
  applyPrefs();
  new MutationObserver(function(){if(!tcQ)tcQ=requestAnimationFrame(tcRun)}).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('click',function(e){
    var t=e.target;if(!t||!t.closest)return;
    var pe=t.closest('.w .p');
    if(pe&&document.body.classList.contains('py-off')){pe.classList.toggle('rv');return}
    if(t.closest('#tcTog')){lset('hsk-tc',lget('hsk-tc')==='off'?'on':'off');applyPrefs();renderLearn();return}
    if(t.closest('#pyTog')){lset('hsk-py',lget('hsk-py')==='hide'?'show':'hide');applyPrefs();renderLearn();return}
    var b=t.closest('[data-lnext]');
    if(b){
      lrnOpen=+b.dataset.lnext;LQ=null;renderLearn();
      var o=document.querySelector('#lrnList [data-lopen="'+lrnOpen+'"]');
      if(o&&o.scrollIntoView)o.scrollIntoView({behavior:'smooth',block:'start'});
    }
  });
  $('missDueBtn').addEventListener('click',function(){
    var mp=missMap(),src=missDue().map(function(h){return {h:h,p:mp[h].p||'',m:hM(h)||mp[h].m||''}}).filter(function(x){return x.m});
    if(src.length){showTab('play');startGame('mean',src,'today')}});
  $('taskRemind').addEventListener('click',function(){showTab('group')});
  $('dueBtn').addEventListener('click',function(){F.mode='due';F.lv=0;showTab('cards');startDeck()});
  $('srsBtn').addEventListener('click',function(){F.mode='srs';F.lv=0;showTab('cards');startDeck()});
  var instEv=null;
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();instEv=e;var c=$('instCard');if(c)c.hidden=false});
  window.addEventListener('appinstalled',function(){instEv=null;var c=$('instCard');if(c)c.hidden=true});
  $('instBtn').addEventListener('click',function(){if(!instEv)return;instEv.prompt();instEv.userChoice.then(function(){instEv=null;$('instCard').hidden=true}).catch(function(){})});
  var CONTACT_MAIL='hanyukaoshi51@gmail.com',EMRE=/^[^\s@]+@[^\s@]+\.[^\s@]+$/,BASE=location.origin+location.pathname;
  /* ---------- Холбоо барих · Хувилбар (админ засна: site хүснэгтийн id='about' мөр) ---------- */
  var APP_VER='v61',ABOUT={mail:CONTACT_MAIL,ver:APP_VER,text:''};
  (function(){
    var c=$('aboutCard');if(!c)return;
    function show(){$('aboutVerTx').textContent=ABOUT.ver||APP_VER}
    function render(){
      var mail='mailto:'+ABOUT.mail+'?subject='+encodeURIComponent('HSK app · '+(ABOUT.ver||APP_VER));
      var h='<div class="hint" style="white-space:pre-line">'+esc(ABOUT.text||T('aboutHow'))+'</div>'+
        '<div class="hint">'+esc(T('aboutTxt'))+'</div><div class="row"><a class="btn small" href="'+esc(mail)+'">✉ '+esc(ABOUT.mail)+'</a></div>'+
        '<div class="between"><span class="hint">'+esc(T('aboutVer'))+'</span><b>'+esc(ABOUT.ver||APP_VER)+'</b></div>';
      if(isOwner)h+='<div class="clog"><div class="label">'+esc(T('aboutEdit'))+'</div>'+
        '<input type="email" id="abMail" value="'+esc(ABOUT.mail)+'" aria-label="email" placeholder="email">'+
        '<input type="text" id="abVer" value="'+esc(ABOUT.ver||APP_VER)+'" aria-label="version" placeholder="v61" maxlength="16">'+
        '<textarea id="abText" rows="3" placeholder="'+esc(T('aboutHow'))+'">'+esc(ABOUT.text||'')+'</textarea>'+
        '<button class="btn small" type="button" id="abSave">'+esc(T('save'))+'</button></div>';
      $('aboutBody').innerHTML=h;
    }
    async function load(){
      if(!sb)return;
      try{var r=await sb.from('site').select('notice').eq('id','about').maybeSingle();
        if(r.data&&r.data.notice){var j=JSON.parse(r.data.notice);
          if(j.mail&&EMRE.test(j.mail))ABOUT.mail=j.mail;if(j.ver)ABOUT.ver=String(j.ver).slice(0,16);if(typeof j.text==='string')ABOUT.text=j.text.slice(0,600)}}catch(e){}
      show();if(c.open)render();
    }
    c.addEventListener('toggle',function(){if(c.open){render();load()}});
    c.addEventListener('click',function(e){
      if(!e.target.closest('#abSave'))return;
      var m=$('abMail').value.trim(),v=$('abVer').value.trim(),t=$('abText').value.trim();
      if(!EMRE.test(m)){toast(T('aboutBadMail'),'oops');return}
      ABOUT={mail:m,ver:v||APP_VER,text:t};
      if(sb)q(async function(){var x=await sb.from('site').upsert({id:'about',notice:JSON.stringify(ABOUT)});if(x.error)throw x.error;toast('✓','cheer')});
      show();render();
    });
    show();setTimeout(load,2500);
  })();
  async function doAuth(up){
    var u=$('auUser').value.trim(),p=$('auPass').value,isMail=u.indexOf('@')>-1;
    if(up&&!EMRE.test(u)){toast(T('emailBad'),'oops');return}
    if(isMail?!EMRE.test(u):!/^[A-Za-z0-9_]{3,20}$/.test(u)){toast(T('tAuthBad'),'oops');return}
    if(p.length<8){toast(T('tAuthBad'),'oops');return}
    if(!sb)return;
    try{
      var v={email:isMail?u.toLowerCase():emailOf(u),password:p};
      var r=up?await sb.auth.signUp(Object.assign({options:{emailRedirectTo:BASE}},v)):await sb.auth.signInWithPassword(v);
      if(r.error){var em=String(r.error.message||''),k='';
        if(/not confirmed/i.test(em)){showVerify(v.email);return}
        if(/invalid login|invalid credentials/i.test(em))k='errCred';
        else if(/already registered|already been registered/i.test(em))k='errExists';
        else if(/rate limit|too many|security purposes/i.test(em)||r.error.status===429)k='errRate';
        else if(/password/i.test(em)&&/(6|8|least|short|weak)/i.test(em))k='errPassWeak';
        toast(k?T(k):T('tAuthErr')+em,'oops');return}
      if(up&&r.data&&r.data.user&&!r.data.session&&Array.isArray(r.data.user.identities)&&!r.data.user.identities.length){toast(T('errExists'),'oops');return}
      if(!r.data||!r.data.session){showVerify(v.email);return}
      await startSession(r.data.session.user);
    }catch(e){toast(T('tConnErr'),'oops')}
  }
  /* имэйл баталгаажуулах: toast биш, үлдэж байдаг тайлбартай самбар (дахин илгээх, буцах, нэвтрэх) */
  var VERMAIL='';
  function showVerify(email){
    VERMAIL=email;var el=$('authVerify');if(!el)return;
    el.querySelector('.vbody').textContent=T('verBody',{e:email});
    el.querySelector('.vwhy').textContent=T('verWhy');
    el.querySelector('.vhelp').textContent=T('verHelp',{m:CONTACT_MAIL});
    el.hidden=false;$('authForm').hidden=true;
  }
  function hideVerify(){var el=$('authVerify');if(el)el.hidden=true;$('authForm').hidden=false}
  document.addEventListener('click',async function(e){
    if(e.target.closest('#verBack')){hideVerify();return}
    if(e.target.closest('#verDone')){hideVerify();$('auUser').value=VERMAIL;try{$('auPass').focus()}catch(x){}return}
    if(e.target.closest('#verResend')){
      if(!sb||!VERMAIL)return;
      try{var r=await sb.auth.resend({type:'signup',email:VERMAIL,options:{emailRedirectTo:BASE}});
        toast(r.error?(/rate|seconds|security/i.test(r.error.message||'')?T('errRate'):T('tAuthErr')+r.error.message):T('verSent'),r.error?'oops':'think')}catch(x){toast(T('tConnErr'),'oops')}
    }
  });
  $('auIn').addEventListener('click',function(){doAuth(false)});
  $('auUp').addEventListener('click',function(){doAuth(true)});
  $('auForgot').addEventListener('click',async function(){
    var u=$('auUser').value.trim().toLowerCase();
    if(!EMRE.test(u)){toast(T('emailBad'),'oops');return}
    if(!sb)return;
    try{var r=await sb.auth.resetPasswordForEmail(u,{redirectTo:BASE});toast(r.error?T('tAuthErr')+r.error.message:T('forgotSent'))}catch(e){toast(T('tConnErr'),'oops')}
  });
  async function setPass(inp,done){
    var p=$(inp).value;if(p.length<8){toast(T('tAuthBad'),'oops');return}
    try{var r=await sb.auth.updateUser({password:p});if(r.error){toast(T('tAuthErr')+r.error.message,'oops');return}$(inp).value='';toast(T('resetDone'),'cheer');if(done)done()}catch(e){toast(T('tConnErr'),'oops')}
  }
  $('rcSave').addEventListener('click',function(){setPass('rcPass',function(){$('recov').hidden=true})});
  $('acPassBtn').addEventListener('click',function(){setPass('acPass')});
  $('acMailBtn').addEventListener('click',async function(){
    var m=$('acMail').value.trim().toLowerCase();
    if(!EMRE.test(m)){toast(T('emailBad'),'oops');return}
    try{var r=await sb.auth.updateUser({email:m},{emailRedirectTo:BASE});toast(r.error?T('tAuthErr')+r.error.message:T('accSent'))}catch(e){toast(T('tConnErr'),'oops')}
  });
  $('signOut').addEventListener('click',async function(){try{localStorage.removeItem(SNAPK+uid)}catch(e){}try{await sb.auth.signOut()}catch(e){}location.reload()});
  (async function(){
    if(!SBCFG.url||!SBCFG.key||!window.supabase)return;
    var fast=false;
    try{
      sb=window.supabase.createClient(SBCFG.url,SBCFG.key);
      sb.auth.onAuthStateChange(function(ev){if(ev==='PASSWORD_RECOVERY'){var c=$('recov');c.hidden=false;c.scrollIntoView({block:'center'})}});
      var pu=peekUser(),snap=pu&&readSnap(pu.id);
      if(snap){                      /* өмнөх удаагийн мэдээллээр шууд гаргана */
        applySnap(pu,snap);renderTasks();renderAll();startDeck();hashTab();fast=true;
        window.__bootDone&&window.__bootDone();
      }
      var r=await sb.auth.getSession();
      if(r.data&&r.data.session){if(fast)await pushLocal();await startSession(r.data.session.user,fast)}
      else if(fast){try{localStorage.removeItem(SNAPK+pu.id)}catch(e){}location.reload();return}
      else{authReady=true;renderAll()}
    }catch(e){
      if(fast)toast(T('tConnErr'),'oops');
      else{toast(T('tConnErr'),'oops');authReady=true;needAuth=!uid;renderAll()}
    }
  })().then(function(){window.__bootDone&&window.__bootDone()},function(){window.__bootDone&&window.__bootDone()});
})();
