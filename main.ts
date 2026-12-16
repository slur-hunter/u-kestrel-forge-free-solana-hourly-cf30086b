
// Three-tier washout (fast 7-bar / core 44-bar / mid 36-bar + shallow)
// + idle momentum sleeve: dislocation tiers, RSI-gated,
// dislocation-ranked funding, dip-scaled exits, cash when cold.
// v4 (16 Dec 2026): mid tier is the measured driver (ablation sim
// dev 1240.7 -> 1203.9 and warm median 344.9 -> 53.0 without it);
// per-symbol, second-sleeve, fill-in and regime-trail variants were
// tested and rejected on numbers, so their params stay off.
// Causal: signals use closes up to the current bar only; fills next open.
import { runBars, type BarsState, type OrderInput } from './vendor/makefun-bars.ts';
const P = {"lb_fast": 7, "fast_min": 0.07, "fast_max": 0.2, "lb_core": 44, "core_min": 0.0577, "core_max": 0.3, "seats": 7, "weight": 0.25, "tp_k": 0.8868, "tp_min": 0.0255, "tp_max": 0.134, "stop": -0.1, "max_hold": 24, "trail_arm": 0.0275, "trail_pull": 0.049, "cooldown": 6, "addon": 1, "addon_w": 0.5, "addon_extra": 0.02, "confirm": -9, "rsi_max": 45, "shallow": 0.0367, "shallow_tp": 0.0325, "shallow_rsi": 45, "shallow_score": 0.5, "adaptive": 0, "vol_adaptive": 0, "vol_lb": 24, "vol_max": 9, "vol_min": 0, "crash": 0, "crash_lb": 24, "exit_sma": 0, "delay": 0, "depth_k": 0, "partial_frac": 0, "partial_at": 0.6, "sleeve": 1, "sleeve_lb": 20, "sleeve_min": 0.0258, "sleeve_weight": 0.25, "sleeve_tp": 0.0571, "sleeve_trail_arm": 0.03, "sleeve_trail_pull": 0.0261, "sleeve_hold": 10, "sleeve_stop": -0.04, "sleeve_max": 1, "sleeve_rsi_max": 80, "sleeve_regime": -9, "sleeve_sma": 0, "probe": 1, "rsi_exit": 101, "swap_mult": 0, "swap_min_hold": 6, "volscale": 0, "basket": 0, "sleeve_mode": "mom", "regime_trail": 0, "regime_hi": 0.0231, "fill_min": 0, "fill_tp": 0.0407, "sym_rsi": {}, "sym_w": {}, "sym_fast": {}, "sym_core": {}, "mid_lb": 36, "mid_min": 0.0645, "mid_tp": 0.0497, "mid_rsi": 50, "mid_score": 0.6383, "sleeve2": 0, "sleeve2_mode": "pullback", "sleeve2_lb": 12, "sleeve2_min": 0.0267, "sleeve2_tp": 0.0943, "sleeve2_max": 1, "sleeve2_hold": 24, "sleeve2_weight": 0.25};
P.sym_rsi??={};P.sym_w??={};P.sym_fast??={};P.sym_core??={};P.sym_exclude??=[];P.sym_sleeve_w??={};
P.mid_lb??=0;P.mid_min??=0.05;P.mid_max??=0.25;P.mid_tp??=0.05;P.mid_rsi??=45;P.mid_score??=0.7;
P.sleeve2??=0;P.sleeve2_mode??='pullback';P.sleeve2_lb??=16;P.sleeve2_min??=0.02;P.sleeve2_weight??=0.25;P.sleeve2_tp??=0.06;P.sleeve2_trail_arm??=0.03;P.sleeve2_trail_pull??=0.02;P.sleeve2_hold??=24;P.sleeve2_stop??=-0.06;P.sleeve2_max??=1;P.sleeve2_rsi_max??=75;
P.regime_trail??=0;P.regime_lb??=24;P.regime_hi??=0.03;P.regime_lo??=-0.03;P.regime_rsi_lo??=0;P.fill_min??=0;P.fill_tp??=0.03;
const history=new Map(); const posInfo=new Map(); const cooldown=new Map();
let entering=null; let tradesSent=0; let firstSeq=null;
function ret(s,lb){const c=history.get(s)??[];return c.length>lb?c[c.length-1]/c[c.length-1-lb]-1:null;}
function vol(s,lb){const c=history.get(s)??[];let n=lb;if(P.vol_adaptive)n=Math.min(lb,c.length-1);if(c.length<=n||n<4)return null;const rs=[];for(let i=c.length-n;i<c.length;i++)rs.push(c[i]/c[i-1]-1);const m=rs.reduce((a,b)=>a+b,0)/rs.length;return Math.sqrt(rs.reduce((a,b)=>a+(b-m)*(b-m),0)/rs.length);}
function rsi(s){const c=history.get(s)??[];if(c.length<15)return 50;let g=0,l=0;for(let i=c.length-14;i<c.length;i++){const d=c[i]/c[i-1]-1;g+=Math.max(d,0);l+=Math.max(-d,0);}const rs=(g/14)/((l/14)+1e-12);return 100-100/(1+rs);}
function sma(s,lb){const c=history.get(s)??[];if(c.length<lb)return null;let t=0;for(let i=c.length-lb;i<c.length;i++)t+=c[i];return t/lb;}
function candidates(state,sellsCount){
 const found=[];
 let crashOn=false;
 if(P.crash){const sol=ret('SOL',P.crash_lb);crashOn=sol!==null&&sol<-P.crash;}
 if(!crashOn)for(const {symbol} of state.hello.symbols){
  if(P.sym_exclude.includes(symbol))continue;
  if((cooldown.get(symbol)??-1)>state.seq)continue;
  if(state.positions.has(symbol)&&!P.addon)continue;
  const rf=ret(symbol,P.lb_fast),v=vol(symbol,P.vol_lb);
  if(rf===null||v===null||v===0||v>P.vol_max||v<P.vol_min)continue;
  let lbc=P.lb_core,rc=ret(symbol,lbc),cmin=P.core_min*(P.sym_core[symbol]??1);
  if(rc===null&&P.adaptive){const c=history.get(symbol);lbc=c.length-1;if(lbc>=12){rc=ret(symbol,lbc);cmin=P.core_min*Math.sqrt(lbc/P.lb_core);}else rc=null;}
  let score=null,drop=null,tier=null;
  const fmin=(P.volscale?P.fast_min*v*Math.sqrt(P.lb_fast):P.fast_min)*(P.sym_fast[symbol]??1);
  if(P.volscale)cmin=P.core_min*v*Math.sqrt(lbc);
  if(rc!==null&&rc>=-P.core_max&&rc<=-cmin){score=Math.abs(rc)/(v*Math.sqrt(lbc));drop=rc;tier='core';}
  else if(rf>=-P.fast_max&&rf<=-fmin){score=Math.abs(rf)/(v*Math.sqrt(P.lb_fast));drop=rf;tier='fast';}
  else if(P.shallow&&rf>=-0.12&&rf<=-P.shallow){score=Math.abs(rf)/(v*Math.sqrt(P.lb_fast))*P.shallow_score;drop=rf;tier='shallow';}
  if(score===null&&P.mid_lb){const rm=ret(symbol,P.mid_lb);if(rm!==null&&rm>=-P.mid_max&&rm<=-P.mid_min){score=Math.abs(rm)/(v*Math.sqrt(P.mid_lb))*P.mid_score;drop=rm;tier='mid';}}
  if(score===null&&P.fill_min&&rf>=-0.12&&rf<=-P.fill_min){score=Math.abs(rf)/(v*Math.sqrt(P.lb_fast))*0.35;drop=rf;tier='fill';}
  if(score===null)continue;
  const c=history.get(symbol);const last=c[c.length-1]/c[c.length-2]-1;
  if(P.confirm>-9&&last<P.confirm)continue;
  let rmax=tier==='shallow'?P.shallow_rsi:(tier==='mid'?P.mid_rsi:P.rsi_max);rmax=P.sym_rsi[symbol]??rmax;if(P.regime_rsi_lo){const reg=ret('SOL',P.regime_lb);if(reg!==null&&reg<P.regime_lo)rmax=Math.min(rmax,P.regime_rsi_lo);}
  if(rmax<100&&rsi(symbol)>rmax)continue;
  if(state.positions.has(symbol)&&Math.abs(drop)<=Math.abs(posInfo.get(symbol)?.drop??0)+P.addon_extra)continue;
  let w=P.weight*(P.sym_w[symbol]??1)*(state.positions.has(symbol)?P.addon_w:1);
  if(P.depth_k)w*=Math.max(0.6,Math.min(1,1+P.depth_k*(Math.abs(drop)-0.06)));
  found.push({symbol,score,drop,w,kind:tier==='mid'?'wash_mid':tier==='fill'?'wash_fill':'wash'});
 }
 found.sort((a,b)=>b.score-a.score||(a.symbol<b.symbol?-1:1));
 const want=found;
 if(P.basket&&!crashOn){
  const meds=state.hello.symbols.map(x=>ret(x.symbol,24)).filter(x=>x!==null).sort((a,b)=>a-b);
  if(meds.length&&meds[Math.floor(meds.length/2)]<-P.basket){
   const free=P.seats-(state.positions.size-sellsCount)-want.filter(x=>!state.positions.has(x.symbol)).length;
   const extra=[];
   for(const {symbol} of state.hello.symbols){
    if(state.positions.has(symbol)||(cooldown.get(symbol)??-1)>state.seq||want.some(x=>x.symbol===symbol))continue;
    const rf=ret(symbol,P.lb_fast),v=vol(symbol,P.vol_lb);
    if(rf===null||v===null||v===0||rf>-0.02)continue;
    if(rsi(symbol)>P.rsi_max+10)continue;
    extra.push({symbol,score:Math.abs(rf)/(v*Math.sqrt(P.lb_fast)),drop:rf,w:P.weight,kind:'wash'});
   }
   extra.sort((a,b)=>b.score-a.score||(a.symbol<b.symbol?-1:1));
   for(const x of extra.slice(0,Math.max(0,free)))want.push(x);
  }
 }
 if(P.sleeve&&!crashOn){
  const free=P.seats-(state.positions.size-sellsCount)-want.filter(x=>!state.positions.has(x.symbol)).length;
  let nsleeve=0;for(const info of posInfo.values())if(info.kind==='sleeve')nsleeve++;
  const reg=ret('SOL',24);
  if(free>0&&nsleeve<P.sleeve_max&&(P.sleeve_regime<=-9||(reg!==null&&reg>P.sleeve_regime))){
   const sc=[];
   for(const {symbol} of state.hello.symbols){
    if(state.positions.has(symbol))continue;
    if((cooldown.get(symbol)??-1)>state.seq)continue;
    if(want.some(x=>x.symbol===symbol))continue;
    let m=ret(symbol,P.sleeve_lb);const v=vol(symbol,P.vol_lb);
    if(m===null||v===null||v===0)continue;
    if((P.sleeve_mode??'mom')==='mom'&&m<P.sleeve_min)continue;
    if(P.sleeve_mode==='breakout'){const c=history.get(symbol);const hi=Math.max(...c.slice(Math.max(0,c.length-25),c.length-1));if(c[c.length-1]<=hi||m<=0)continue;}
    if(P.sleeve_mode==='pullback'){const trend=ret(symbol,44),dip=ret(symbol,5);if(trend===null||dip===null||trend<=0||dip<-0.06||dip>-0.015)continue;m=trend;}
    if(rsi(symbol)>P.sleeve_rsi_max)continue;
    if(P.sleeve_sma){const mm=sma(symbol,P.sleeve_sma);const c=history.get(symbol);if(mm===null||c[c.length-1]<mm)continue;}
    sc.push({symbol,score:m/(v*Math.sqrt(P.sleeve_lb)),drop:0,w:P.sleeve_weight*(P.sym_sleeve_w[symbol]??1),kind:'sleeve'});
   }
   sc.sort((a,b)=>b.score-a.score||(a.symbol<b.symbol?-1:1));
   for(const x of sc.slice(0,Math.min(free,P.sleeve_max-nsleeve)))want.push(x);
  }
 }
 if(P.sleeve2&&!crashOn){
  const free=P.seats-(state.positions.size-sellsCount)-want.filter(x=>!state.positions.has(x.symbol)).length;
  let n2=0;for(const info of posInfo.values())if(info.kind==='sleeve2')n2++;
  if(free>0&&n2<P.sleeve2_max){
   const sc=[];
   for(const {symbol} of state.hello.symbols){
    if(state.positions.has(symbol))continue;
    if((cooldown.get(symbol)??-1)>state.seq)continue;
    if(want.some(x=>x.symbol===symbol))continue;
    let m=ret(symbol,P.sleeve2_lb);const v=vol(symbol,P.vol_lb);
    if(m===null||v===null||v===0)continue;
    if(P.sleeve2_mode==='mom'&&m<P.sleeve2_min)continue;
    if(P.sleeve2_mode==='breakout'){const c=history.get(symbol);const hi=Math.max(...c.slice(Math.max(0,c.length-25),c.length-1));if(c[c.length-1]<=hi||m<=0)continue;}
    if(P.sleeve2_mode==='pullback'){const trend=ret(symbol,44),dip=ret(symbol,5);if(trend===null||dip===null||trend<=0||dip<-0.06||dip>-0.015)continue;m=trend;}
    if(rsi(symbol)>P.sleeve2_rsi_max)continue;
    sc.push({symbol,score:m/(v*Math.sqrt(P.sleeve2_lb)),drop:0,w:P.sleeve2_weight,kind:'sleeve2'});
   }
   sc.sort((a,b)=>b.score-a.score||(a.symbol<b.symbol?-1:1));
   for(const x of sc.slice(0,Math.min(free,P.sleeve2_max-n2)))want.push(x);
  }
 }
 return want;
}
function buys(state,want){
 const orders=[];let cashLeft=state.cash;let seatsLeft=P.seats-state.positions.size;
 const eq=state.equity;
 for(const cand of want){
  const {symbol,drop,w,kind}=cand;
  const isAddon=state.positions.has(symbol);
  if(!isAddon&&seatsLeft<=0)continue;
  if(state.close(symbol)===null)continue;
  let notional=BigInt(Math.floor(w*Number(eq)));
  const cap=state.weightRoom(symbol); if(notional>cap)notional=cap;
  if(notional>cashLeft)notional=cashLeft;
  if(notional<BigInt(state.hello.fees.min_notional_quote_units))continue;
  orders.push({side:'buy',symbol,notional_quote_units:notional,max_slippage_bps:300});
  if(!isAddon){posInfo.set(symbol,{drop,enteredAt:state.seq,peak:0,kind,partial:false});seatsLeft--;}
  else if(posInfo.has(symbol))posInfo.get(symbol).drop=drop;
  cashLeft-=notional;tradesSent++;
 }
 return orders;
}
// Entry point: one causal decision per hourly batch; rotation buys
// decided alongside sells are sent on the next batch (fills at open).
await runBars({onBatch(state,batch){
 if(firstSeq===null)firstSeq=batch.seq;
 for(const {symbol} of state.hello.symbols){const c=history.get(symbol)??[];const cl=state.close(symbol);c.push(cl===null?(c[c.length-1]??0):Number(cl));history.set(symbol,c);}
 if(state.warmingUp)return[];
 if(entering!==null){const o=buys(state,entering);entering=null;return o;}
 const sells=[];
 for(const [symbol,position] of state.positions){
  const info=posInfo.get(symbol)??{drop:0,enteredAt:batch.seq,peak:0,kind:'wash',partial:false};
  const value=state.value(symbol,position.qty);
  const r=position.cost>0n?Number(value)/Number(position.cost)-1:0;
  info.peak=Math.max(info.peak,r);posInfo.set(symbol,info);
  let tp,stop,hold,ta,tpu;
  if(info.kind==='sleeve2'){tp=P.sleeve2_tp;stop=P.sleeve2_stop;hold=P.sleeve2_hold;ta=P.sleeve2_trail_arm;tpu=P.sleeve2_trail_pull;}
  else if(info.kind==='wash_mid'){tp=P.mid_tp;stop=P.stop;hold=P.max_hold;ta=P.trail_arm;tpu=P.trail_pull;}
  else if(info.kind==='wash_fill'){tp=P.fill_tp;stop=P.stop;hold=P.max_hold;ta=P.trail_arm;tpu=P.trail_pull;}
  else if(info.kind==='sleeve'){tp=P.sleeve_tp;stop=P.sleeve_stop;hold=P.sleeve_hold;ta=P.sleeve_trail_arm;tpu=P.sleeve_trail_pull;}
  else{tp=Math.abs(info.drop)<P.fast_min?P.shallow_tp:Math.min(P.tp_max,Math.max(P.tp_min,P.tp_k*Math.abs(info.drop)));stop=P.stop;hold=P.max_hold;ta=P.trail_arm;tpu=P.trail_pull;}
  const held=batch.seq-info.enteredAt;
  if(P.regime_trail&&info.kind.startsWith('wash')){const reg=ret('SOL',P.regime_lb);if(reg!==null&&reg>P.regime_hi)tpu=P.regime_trail;}
  let exit=r>=tp||r<=stop||held>=hold||(info.peak>=ta&&r<=info.peak-tpu);
  if(!exit&&P.rsi_exit<=100&&r>0&&rsi(symbol)>P.rsi_exit)exit=true;
  if(!exit&&P.exit_sma&&info.kind!=='sleeve'&&r>0){const m=sma(symbol,P.exit_sma);const c=history.get(symbol);if(m!==null&&c[c.length-1]>=m)exit=true;}
  if(exit){sells.push({side:'sell',symbol,qty:position.qty,max_slippage_bps:300});posInfo.delete(symbol);cooldown.set(symbol,batch.seq+P.cooldown);tradesSent++;}
  else if(P.partial_frac&&info.kind!=='sleeve'&&!info.partial&&r>=P.partial_at*tp){
   info.partial=true;const q=position.qty*BigInt(Math.round(P.partial_frac*1000))/1000n;
   if(q>0n){sells.push({side:'sell',symbol,qty:q,max_slippage_bps:300});tradesSent++;}
  }
 }
 const want=candidates(state,sells.length);
 if(sells.length>0){if(want.length>0)entering=want;return sells;}
 const orders=buys(state,want);
 if(orders.length===0&&P.probe&&batch.seq-firstSeq>=54&&tradesSent<6&&state.positions.size===0){
  let best=null;
  for(const {symbol} of state.hello.symbols){const m=ret(symbol,16);if(m!==null&&m>0&&(best===null||m>best.m))best={symbol,m};}
  if(best!==null&&state.close(best.symbol)!==null){
   const notional=(500n*state.equity)/10000n;
   if(notional>=BigInt(state.hello.fees.min_notional_quote_units)&&notional<=state.cash){
    posInfo.set(best.symbol,{drop:0,enteredAt:batch.seq,peak:0,kind:'sleeve',partial:false});tradesSent++;
    return[{side:'buy',symbol:best.symbol,notional_quote_units:notional,max_slippage_bps:300}];
   }
  }
 }
 return orders;
}});
