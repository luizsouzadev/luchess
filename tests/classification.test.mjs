import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {fileURLToPath} from 'node:url';
import {Chess} from '../dist/assets/chess.js';
import {classify} from '../dist/classification.js';
import {openings} from '../dist/openings.js';
const processes=[];
globalThis.Worker=class {
 constructor(){const path=fileURLToPath(new URL('../node_modules/stockfish/src/stockfish-17.1-lite-single-03e3232.js',import.meta.url));const p=spawn(process.execPath,[path],{stdio:['pipe','pipe','pipe']});processes.push(p);createInterface({input:p.stdout}).on('line',line=>this.onmessage?.({data:line}));p.on('error',e=>this.onerror?.(e));this.process=p;}
 postMessage(line){this.process.stdin.write(line+'\n');}
};
const {Engine}=await import('../dist/engine.js');
const engine=new Engine(()=>{}),cache=new Map();let passed=0;
const check=(name,fn)=>{fn();passed++;console.log('PASS '+name)};
async function evaluate(fen){if(!cache.has(fen))cache.set(fen,engine.evaluate(fen,14,3));return cache.get(fen)}
async function testGame(name,pgn,expected){const c=new Chess();c.loadPgn(pgn);const m=c.history({verbose:true}).at(-1);const before=await evaluate(m.before),after=await evaluate(m.after);const r=classify(m,before,after);check(name,()=>assert.ok(expected.includes(r.class),`${r.class}; perda ${r.loss.toFixed(2)}; avaliação ${before.cp} → ${after.cp}`));console.log(`  ${m.san}: ${r.class}; perda ${r.loss.toFixed(2)}`);return r;}
try {
 for(const [name,pgn] of [['Escandinava','1. e4 d5'],['Siciliana','1. e4 c5'],['Francesa','1. e4 e6'],['Caro-Kann','1. e4 c6'],['Petrov','1. e4 e5 2. Nf3 Nf6'],['Italiana','1. e4 e5 2. Nf3 Nc6 3. Bc4'],['Gambito da Dama','1. d4 d5 2. c4']])await testGame(name,pgn,['book']);
 await testGame('Permitir mate não recebe Livro','1. f3 e5 2. g4',['blunder']);
 await testGame('Erro conhecido em sequência de abertura','1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6',['blunder']);
 await testGame('Lance de mate não é sacrifício brilhante','1. f3 e5 2. g4 Qh4#',['best','great']);
 check('Nomes catalogados incluem uma linha perdedora',()=>{const c=new Chess();c.loadPgn('1. f3 e5 2. g4 Qh4#');assert.ok(openings[c.fen().split(' ').slice(0,3).join(' ')]);});
 const mate=await engine.evaluate('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1',14,3);
 check('Mate favorece corretamente as brancas',()=>{assert.equal(mate.cp,10000);assert.equal(mate.mate,0)});
 const blackMate=await engine.evaluate('8/8/8/8/8/6k1/6q1/7K w - - 0 1',14,3);
 check('Mate favorece corretamente as pretas',()=>assert.equal(blackMate.cp,-10000));
 const stalemate=await engine.evaluate('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1',14,3);
 check('Afogamento é empate',()=>assert.equal(stalemate.cp,0));
 const c=new Chess();c.loadPgn('1. e4 d5');const m=c.history({verbose:true}).at(-1);
 for(const loss of [0,100,600]){const before={cp:-loss,pv:['d7d5'],best:'a7a6',lines:[]},after={cp:0,pv:[],lines:[]};const r=classify(m,before,after);check('Precisão finita e limitada '+loss,()=>assert.ok(Number.isFinite(r.accuracy)&&r.accuracy>=0&&r.accuracy<=100));}

 const trans=new Chess();trans.loadPgn('1. d4 e6 2. e4 d5');
 check('Transposição de abertura reconhecida',()=>assert.ok(openings[trans.fen().split(' ').slice(0,3).join(' ')]));
 for(const [name,pgn] of [['Roque','1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. O-O'],['En passant','1. e4 a6 2. e5 d5 3. exd6']]){const x=new Chess();x.loadPgn(pgn);const m=x.history({verbose:true}).at(-1);check(name+' preserva posições antes/depois',()=>{const replay=new Chess(m.before);replay.move({from:m.from,to:m.to,promotion:m.promotion});assert.equal(replay.fen(),m.after);});}
 const prom=new Chess('7k/P7/8/8/8/8/7p/4K3 w - - 0 1');const promotion=prom.move('a8=Q+');check('Promoção preserva peça escolhida',()=>assert.equal(promotion.promotion,'q'));
 const asym=new Chess();asym.loadPgn('1. e4 e5');const [wm,bm]=asym.history({verbose:true});
 const wb={cp:300,pv:[],best:'a2a3',lines:[]},wa={cp:-300,pv:[],lines:[]};const bb={cp:-300,pv:[],best:'a7a6',lines:[]},ba={cp:300,pv:[],lines:[]};
 check('Perda e precisão são simétricas entre cores',()=>{const w=classify(wm,wb,wa),b=classify(bm,bb,ba);assert.equal(w.loss,b.loss);assert.equal(w.accuracy,b.accuracy);assert.equal(w.class,b.class);});

 globalThis.Worker=class {postMessage(line){if(line==='uci')queueMicrotask(()=>this.onmessage({data:'uciok'}));if(line.startsWith('go depth'))queueMicrotask(()=>this.onmessage({data:'bestmove a2a3'}));}};
 const missingScoreEngine=new Engine(()=>{});
 await assert.rejects(missingScoreEngine.evaluate(new Chess().fen(),8),/avaliação válida/);passed++;console.log('PASS Motor sem avaliação não inventa empate');
 console.log(`\n${passed} verificações passaram.`);
}finally{for(const p of processes)p.kill();}
