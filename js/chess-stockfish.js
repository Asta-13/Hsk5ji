(function(){
'use strict';
var worker=null,ready=false,failed=null,queue=[],active=null,booting=false;
function globalRef(){return typeof window!=='undefined'?window:globalThis}
function failAll(error){failed=error;ready=false;booting=false;if(active){clearTimeout(active.timer);active.reject(error);active=null}while(queue.length)queue.shift().reject(error)}
function onMessage(value){var line=String(value&&value.data!==undefined?value.data:value).trim();if(!line)return;
 if(line==='uciok'){worker.postMessage('setoption name Threads value 1');worker.postMessage('isready');return}
 if(line==='readyok'){ready=true;booting=false;pump();return}
 if(line.indexOf('info ')===0&&active){var d=line.match(/\\bdepth (\\d+)/),cp=line.match(/\\bscore cp (-?\\d+)/),mate=line.match(/\\bscore mate (-?\\d+)/);if(d)active.score.depth=+d[1];if(cp){active.score.cp=+cp[1];active.score.mate=null}if(mate){active.score.mate=+mate[1];active.score.cp=null}return}
 if(line.indexOf('bestmove ')===0&&active){var a=active;active=null;clearTimeout(a.timer);a.resolve({bestmove:(line.split(/\\s+/)[1]||null),score:a.score,engine:'Stockfish 19.0.2 lite'});pump()}
}
function init(){if(worker||booting||failed)return;booting=true;try{if(typeof Worker==='undefined')throw Error('Web Worker is unavailable');worker=new Worker('js/vendor/stockfish/stockfish-19-lite-single.js');worker.onmessage=onMessage;worker.onerror=function(e){failAll(Error('Stockfish worker failed: '+(e.message||'unknown error')))};worker.postMessage('uci')}catch(e){failAll(e)}}
function pump(){if(!ready||active||!queue.length)return;active=queue.shift();active.score={cp:null,mate:null,depth:0};active.timer=setTimeout(function(){var a=active;active=null;a.reject(Error('Stockfish analysis timed out'));pump()},30000);worker.postMessage('ucinewgame');worker.postMessage('position fen '+active.fen);worker.postMessage('go depth '+active.depth)}
function analyze(fen,depth){return new Promise(function(resolve,reject){if(!fen||typeof fen!=='string'){reject(Error('A valid FEN is required'));return}if(failed){reject(failed);return}queue.push({fen:fen,depth:Math.max(4,Math.min(18,Number(depth)||10)),resolve:resolve,reject:reject});init();pump()})}
function status(){return {ready:ready,loading:booting,failed:failed?String(failed.message||failed):null,queued:queue.length,analyzing:!!active}}
function terminate(){if(worker)worker.terminate();worker=null;ready=false;booting=false;failed=null;if(active){clearTimeout(active.timer);active.reject(Error('Engine terminated'));active=null}while(queue.length)queue.shift().reject(Error('Engine terminated'))}
globalRef().HSKStockfish={analyze:analyze,status:status,terminate:terminate,version:'Stockfish 19.0.2 lite single-threaded'};
})();