(function(){'use strict';
var $=function(i){return document.getElementById(i)},tab='words',chars=[],words=[],limit=60;
var KIND={same:'Ижил хэлбэр',trad:'Япон нь уламжлалт хэлбэрээ хадгалсан',jp:'Япон өөрөөр хялбаршуулсан',cn:'Хятадад хуучин хэвээр, японд хялбаршсан'};
function kind(x){return x.c===x.j?'same':x.c===x.t?'cn':x.j===x.t?'trad':'jp'}
function el(tag,cls,text,lang){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;if(lang)e.lang=lang;return e}
function side(label,glyph,cls,lang,lines){var d=el('div');d.append(el('span','tag',label),el('div',cls,glyph,lang));lines.forEach(function(l){if(l[0])d.append(el('div',l[2]||'',l[0],l[1]))});return d}
function card(a,b,extra){var c=el('article'),p=el('div','pair');p.append(a,b);c.append(p);if(extra)c.append(extra);return c}
function wordCard(w){return card(side('🇨🇳 Хятад',w[0],'word','zh-CN',[[w[1]],[w[2]]]),side('🇯🇵 Япон',w[3],'word','ja',[[w[4],'ja'],[w[5]]]))}
function charCard(x){var k=kind(x),info=el('div');info.append(el('div','badge',KIND[k]+' · HSK '+x.l));
if(x.t!==x.c&&x.t!==x.j){var t=el('small','','Уламжлалт: ');t.append(el('span','',x.t,'zh-TW'));info.append(t)}
var ex=el('div','',x.w.map(function(s){return s.replace('|',' ')}).join(' · '),'zh-CN');info.append(ex);
return card(side('🇨🇳 Хятад',x.c,'big','zh-CN',[[x.p],[x.m]]),side('🇯🇵 Япон',x.j,'big','ja',[[x.on.join('、'),'ja'],[x.kun.join('、'),'ja'],[x.en.join(', '),'en','en']]),info)}
function plain(s){return s.toLowerCase().normalize('NFD').replace(/[̀-̄̌]/g,'').normalize('NFC')}
function hay(x){return plain(tab==='words'?x.join(' '):[x.c,x.t,x.j,x.p,x.m,x.on.join(' '),x.kun.join(' '),x.en.join(' ')].join(' '))}
function render(){var q=plain($('q').value.trim()),all=tab==='words'?words:chars,k=$('kind').value,l=$('level').value;
var res=all.filter(function(x){return(!q||hay(x).includes(q))&&(tab==='words'||((!k||kind(x)===k)&&(!l||x.l===+l)))});
$('filters').hidden=tab!=='chars';$('count').textContent=res.length+(tab==='words'?' үг':' ханз');
$('list').replaceChildren.apply($('list'),res.slice(0,limit).map(tab==='words'?wordCard:charCard));$('more').hidden=res.length<=limit}
function reset(){limit=60;render()}
document.querySelectorAll('nav button').forEach(function(b){b.addEventListener('click',function(){tab=b.dataset.tab;document.querySelectorAll('nav button').forEach(function(o){o.setAttribute('aria-pressed',o===b)});reset()})});
['q','kind','level'].forEach(function(i){$(i).addEventListener('input',reset)});
$('more').addEventListener('click',function(){limit+=60;render()});
function get(f){return fetch(f).then(function(r){if(!r.ok)throw Error(f);return r.json()})}
$('count').textContent='Ачаалж байна…';
Promise.all([get('data/cn-jp.json'),get('data/cn-jp-words.json')]).then(function(d){chars=d[0].sort(function(a,b){return a.l-b.l});words=d[1];render()}).catch(function(){$('count').textContent='Өгөгдөл ачаалж чадсангүй. Дахин нээнэ үү.'});
})();
