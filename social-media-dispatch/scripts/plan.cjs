#!/usr/bin/env node
'use strict';
// Local calculation only. Never contacts a service or modifies a workbench.
const fs = require('node:fs');
const cache = new Map();
function assert(ok, message) { if (!ok) throw Error(message); }
function text(v, name) {
  assert(typeof v === 'string' && v.trim() && !/[\x00-\x1f]/.test(v), '缺少或无效的 ' + name);
  return v.trim();
}
function formatter(zone) {
  text(zone, 'IANA 时区');
  assert(zone === 'UTC' || /^[A-Za-z0-9._+-]+(\/[A-Za-z0-9._+-]+)+$/.test(zone), '请用 IANA 时区 ' + zone);
  if (!cache.has(zone)) {
    cache.set(zone, new Intl.DateTimeFormat('en-GB', {
      timeZone: zone, calendar:'gregory', numberingSystem:'latn', year:'numeric',
      month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23'
    }));
  }
  return cache.get(zone);
}
function wall(ms, zone) {
  const values = {};
  for (const p of formatter(zone).formatToParts(ms)) values[p.type] = p.value;
  return values.year+'-'+values.month+'-'+values.day+'T'+values.hour+':'+values.minute;
}
function instant(local, zone) {
  assert(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(local), '格式须为 YYYY-MM-DDTHH:mm');
  const raw = Date.parse(local+':00Z');
  assert(Number.isFinite(raw) && wall(raw,'UTC') === local, '无效日期或时刻 '+local);
  const hits = new Set();
  for (const h of [-36,-12,0,12,36]) {
    const probe = raw+h*3600000;
    const offset = Date.parse(wall(probe,zone)+':00Z')-probe;
    const maybe = raw-offset;
    if (wall(maybe,zone) === local) hits.add(maybe);
  }
  assert(hits.size === 1, (hits.size ? '夏令时回拨，时刻有歧义' : '当地不存在这一时刻')+' '+local+' '+zone);
  return [...hits][0];
}
function plan(job, now=Date.now()) {
  const brand = text(job.brand,'brand'), work = text(job.work,'work');
  const display = job.displayZones ?? [];
  assert(Array.isArray(display),'displayZones 须为数组');
  for(const z of display) formatter(z);
  assert(Array.isArray(job.targets) && job.targets.length,'缺少目标账号');
  const seen = new Set();
  const targets = job.targets.map((t, i)=>{
    let platform, account;
    try {
      platform = text(t.platform,'platform');
      account = text(t.account,'account');
      const key = JSON.stringify([platform,account]);
      const row = {platform,account};
      if(t.skip === true) return {...row,check:'暂缓'};
      assert(!seen.has(key), '同一作品的目标账号重复');
      seen.add(key);
      const zone = text(t.zone,'zone');
      const local = text(t.date ?? job.date,'date')+'T'+text(t.time,'time');
      const ms = instant(local, zone);
      const clocks = Object.fromEntries([...new Set(display)].map(z=>[z,wall(ms,z)]));
      const result = {...row,zone,local,utc:new Date(ms).toISOString(),clocks};
      if (t.readback) {
        const observed=instant(text(t.readback.local,'readback.local'),text(t.readback.zone,'readback.zone'));
        result.matches = observed===ms;
        result.check = result.matches ? (ms<=now ? '时间已过，暂停新提交，仅核验历史回执' : '回读时刻相同，另核验作品及状态') : '回读时刻不符，暂停';
      } else result.check = ms<=now ? '时间已过，暂停' : '计划时刻有效，未提交';
      return result;
    } catch(e) { return {index:i,platform,account,check:'暂停',error:e.message}; }
  });
  const conflicts = new Set(targets.filter(x=>x.error==='同一作品的目标账号重复').map(x=>JSON.stringify([x.platform,x.account])));
  for(const t of targets) if(t.check!=='暂缓' && conflicts.has(JSON.stringify([t.platform,t.account]))) {
    t.check='暂停'; t.error='同一作品的目标账号重复';
  }
  return {brand,work,targets};
}
if(require.main===module){
  try {
    const body=fs.readFileSync(process.argv[2]||0,'utf8').replace(/^\uFEFF/,'');
    console.log(JSON.stringify(plan(JSON.parse(body)),null,2));
  } catch(e){ console.error('时间核验失败，暂不提交。'+e.message);process.exitCode=1; }
}
module.exports={plan,instant,wall};
