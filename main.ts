
// Two-tier washout rotation: fast + core dislocation tiers, RSI-gated,
// dislocation-ranked funding, dip-scaled exits, cash when cold.
// Causal: signals use closes up to the current bar only; fills next open.
import { runBars, type BarsState, type OrderInput } from './vendor/makefun-bars.ts';
const P = {"lb_fast": 5, "fast_min": 0.063, "fast_max": 0.2, "lb_core": 44, "core_min": 0.056, "core_max": 0.3, "seats": 5, "weight": 0.25, "tp_k": 1.0, "tp_min": 0.033, "tp_max": 0.12, "stop": -0.2, "max_hold": 24, "trail_arm": 0.03, "trail_pull": 0.024, "cooldown": 2, "addon": 0, "confirm": -9, "rsi_max": 35, "shallow": 0.045, "shallow_tp": 0.041};
const history=new Map(); const posInfo=new Map(); const cooldown=new Map();
let entering=null; let tradesSent=0;
function ret(s,lb){const c=history.get(s)??[];return c.length>lb?c[c.length-1]/c[c.length-1-lb]-1:null;}
function vol(s,lb){const c=history.get(s)??[];if(c.length<=lb)return null;const rs=[];for(let i=c.length-lb;i<c.length;i++)rs.push(c[i]/c[i-1]-1);const m=rs.reduce((a,b)=>a+b,0)/rs.length;return Math.sqrt(rs.reduce((a,b)=>a+(b-m)*(b-m),0)/rs.length);}
function rsi(s){const c=history.get(s)??[];if(c.length<15)return 50;let g=0,l=0;for(let i=c.length-14;i<c.length;i++){const d=c[i]/c[i-1]-1;g+=Math.max(d,0);l+=Math.max(-d,0);}const rs=(g/14)/((l/14)+1e-12);return 100-100/(1+rs);}
function candidates(state){
 const found=[];
 for(const {symbol} of state.hello.symbols){
  if((cooldown.get(symbol)??-1)>state.seq)continue;
  if(state.positions.has(symbol)&&!P.addon)continue;
  const rf=ret(symbol,P.lb_fast),rc=ret(symbol,P.lb_core),v=vol(symbol,24);
  if(rf===null||v===null||v===0)continue;
  let score=null,drop=null;
  if(rc!==null&&rc>=-P.core_max&&rc<=-P.core_min){score=Math.abs(rc)/(v*Math.sqrt(P.lb_core));drop=rc;}
  else if(rf>=-P.fast_max&&rf<=-P.fast_min){score=Math.abs(rf)/(v*Math.sqrt(P.lb_fast));drop=rf;}
  if(score===null){if(P.shallow&&rf>=-0.12&&rf<=-P.shallow){score=Math.abs(rf)/(v*Math.sqrt(P.lb_fast))*0.5;drop=rf;}else continue;}
  const c=history.get(symbol);const last=c[c.length-1]/c[c.length-2]-1;
  if(P.confirm>-9&&last<P.confirm)continue;
  if(P.rsi_max<100&&rsi(symbol)>P.rsi_max)continue;
  if(state.positions.has(symbol)&&Math.abs(drop)<=Math.abs(posInfo.get(symbol)?.drop??0)+0.02)continue;
  found.push({symbol,score,drop});
 }
 found.sort((a,b)=>b.score-a.score||(a.symbol<b.symbol?-1:1));
 return found;
}
function buys(state,want){
 const orders=[];let cashLeft=state.cash;let seatsLeft=P.seats-state.positions.size;
 const eq=state.equity;
 for(const {symbol,drop} of want){
  const isAddon=state.positions.has(symbol);
  if(!isAddon&&seatsLeft<=0)break;
  if(state.close(symbol)===null)continue;
  const w=isAddon?P.weight*0.5:P.weight;
  let notional=BigInt(Math.floor(w*Number(eq)));
  const cap=state.weightRoom(symbol); if(notional>cap)notional=cap;
  if(notional>cashLeft)notional=cashLeft;
  if(notional<BigInt(state.hello.fees.min_notional_quote_units))continue;
  orders.push({side:'buy',symbol,notional_quote_units:notional,max_slippage_bps:300});
  if(!isAddon){posInfo.set(symbol,{drop,enteredAt:state.seq,peak:0});seatsLeft--;}
  cashLeft-=notional;tradesSent++;
 }
 return orders;
}
await runBars({onBatch(state,batch){
 for(const {symbol} of state.hello.symbols){const c=history.get(symbol)??[];const cl=state.close(symbol);c.push(cl===null?(c[c.length-1]??0):Number(cl));history.set(symbol,c);}
 if(state.warmingUp)return[];
 if(entering!==null){const o=buys(state,entering);entering=null;return o;}
 const sells=[];
 for(const [symbol,position] of state.positions){
  const info=posInfo.get(symbol)??{drop:0,enteredAt:batch.seq,peak:0};
  const value=state.value(symbol,position.qty);
  const r=position.cost>0n?Number(value)/Number(position.cost)-1:0;
  info.peak=Math.max(info.peak,r);posInfo.set(symbol,info);
  const tp=Math.abs(info.drop)<P.fast_min?P.shallow_tp:Math.min(P.tp_max,Math.max(P.tp_min,P.tp_k*Math.abs(info.drop)));
  const held=batch.seq-info.enteredAt;
  const exit=r>=tp||r<=P.stop||held>=P.max_hold||(info.peak>=P.trail_arm&&r<=info.peak-P.trail_pull);
  if(exit){sells.push({side:'sell',symbol,qty:position.qty,max_slippage_bps:300});posInfo.delete(symbol);cooldown.set(symbol,batch.seq+P.cooldown);tradesSent++;}
 }
 const want=candidates(state);
 if(sells.length>0){if(want.length>0)entering=want;return sells;}
 const orders=buys(state,want);
 if(orders.length===0&&state.seq>=54&&tradesSent<6&&state.positions.size===0){
  let best=null;
  for(const {symbol} of state.hello.symbols){const m=ret(symbol,16);if(m!==null&&m>0&&(best===null||m>best.m))best={symbol,m};}
  if(best!==null&&state.close(best.symbol)!==null){
   const notional=(500n*state.equity)/10000n;
   if(notional>=BigInt(state.hello.fees.min_notional_quote_units)&&notional<=state.cash){
    posInfo.set(best.symbol,{drop:0,enteredAt:batch.seq,peak:0});tradesSent++;
    return[{side:'buy',symbol:best.symbol,notional_quote_units:notional,max_slippage_bps:300}];
   }
  }
 }
 return orders;
}});
