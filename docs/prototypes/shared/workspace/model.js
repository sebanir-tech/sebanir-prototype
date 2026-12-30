// Each branch has its own in-memory ledger. Refreshing discards all changes.
function fixtures(branch) {
  const base = {central:42850, north:21950, riverside:32600}[branch];
  return {
    base, events: [
      ['18:00','Amina','C-12','Opened discrepancy for review'],
      ['17:35','Rahim','C-12','Compared receipts and refunds'],
      ['17:30','Nadia','C-12','Submitted blind count'],
      ['16:40','Rahim','EX-24','Filed shelf repair receipt']
    ],
    lots: [
      {id:'L-10', expiry:'2027-01-15', units:12, status:'Available'},
      {id:'L-11', expiry:'2027-01-26', units:20, status:'Available'},
      {id:'L-08', expiry:'2026-11-30', units:5, status:'Expired'},
      {id:'L-12', expiry:'2027-07-01', units:4, status:'Quarantine'}
    ],
    reviews: {'V-17':'Pending', 'V-18':'Pending'},
    shift:'Not open', opening:0, closing:null, review:null,
    cart:[], receipts:[], returnRequests:[], caseState:'New', evidence:'',
    expense:{version:1, amount:1250, status:'Pending', reason:'', type:'Shelf repairs'},
    count:null, assigned:false, task:'Assigned', taskNote:'', drawerTask:false,
    requisition:0, received:0, invoice:'Unmatched', transfer:null, price:null, unitPrice:50,
    bank:false, consent:true, votes:[], membership:'No invitation', assignment:'Cashier',
    security:{}, plan:'Pilot', onboarding:false, request:false, delivery:'Assigned',
    salesPeriod:'Today', question:'', ocr:false
  };
}

const params = new URLSearchParams(location.search);
const scope = Object.hasOwn(branches, params.get('branch')) ? params.get('branch') : 'central';
let db = fixtures(scope);
let role, page;
let message = '';
let camera = null;
let cameraTimeout;
const screens = {};
const actions = [];
const el = id => document.getElementById(id);
const escapeText = text => String(text).replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[char]);
const taka = amount => '৳' + amount.toLocaleString('en-US');
const availableLots = () => db.lots.filter(l => l.status === 'Available' && l.units > 0 && l.expiry > '2026-12-30')
  .sort((a,b) => a.expiry.localeCompare(b.expiry) || a.id.localeCompare(b.id));
const available = () => availableLots().reduce((sum,l) => sum + l.units, 0);
const cashSales = () => db.receipts.reduce((sum, receipt) => sum + receipt.total, 0);
const refunds = () => db.returnRequests.filter(r=>r.status==='Refunded');
const refunded = () => refunds().reduce((sum,r)=>sum+r.value,0);
const net = () => db.base + cashSales() - refunded();
const expected = () => db.opening + cashSales() - refunded();
const inScope = actor => scope!=='north' || !['pharmacist','cashier'].includes(actor);
const offered = key => modules[key].roles.includes(role);
const route = (key, actor=role) => `#${actor}/${key}`;
const actorName = () => people[role][0];

function logEvent(reference, action) {
  db.events.unshift([new Date().toLocaleTimeString('en-GB', {timeZone:'Asia/Dhaka', hour:'2-digit', minute:'2-digit'}),actorName(),reference,action]);
}
function done(ref, action, feedback=action) {
  logEvent(ref,action);
  message=feedback;
  paint();
}
function warn(reason) {
  const notice=el('notice');
  notice.hidden=false;
  notice.className='warn';
  notice.textContent=reason;
  notice.scrollIntoView({block:'nearest'});
}
function closeCamera(reason) {
  clearTimeout(cameraTimeout);
  if (camera) logEvent('CAM-1', reason);
  camera=null;
}

// HTML fragments come from the screen definitions. Escape any free text at display time.
const glyph = code => `<i class="icon" aria-hidden="true">&#x${code};</i>`;
const status = (text,tone='') => `<span class="badge ${tone}">${text}</span>`;
const box = (title,body,tag='') => `<section class="box"><div class="box-head"><h2>${title}</h2>${tag}</div>${body}</section>`;
const pair = (left,right) => `<div class="pair">${left}${right}</div>`;
const note = (text,tone='') => `<p class="note ${tone}">${text}</p>`;
const line = (label,value) => `<div class="line"><span>${label}</span><strong>${value}</strong></div>`;
const metrics = items => `<div class="metrics">${items.map(([label,value,sub])=>`<div><small>${label}</small><b>${value}</b><small>${sub}</small></div>`).join('')}</div>`;
const detail = (name,value,body) => `<details><summary><span>${name}</span><strong>${value}</strong>${glyph('f107')}</summary>${body}</details>`;
const link = (key,text=modules[key].title) => offered(key) ? `<a class="go" href="${route(key)}">${text} ${glyph('f061')}</a>` : '';
const jump = (key,actor,text) => `<a class="handoff" href="${route(key,actor)}">Preview as ${people[actor][1].toLowerCase()} · ${text} ${glyph('f061')}</a>`;
const button = (text,fn,tone='') => `<button type="button" class="${tone}" data-action="${actions.push(fn)-1}">${text}</button>`;
const form = (fields,text,fn) => `<form data-submit="${actions.push(fn)-1}">${fields}<button type="submit" class="primary">${text}</button></form>`;
const amount = (label,name,min,max,value='') => `<label>${label}<input required type="number" step="1" min="${min}" max="${max}" name="${name}" value="${value}"></label>`;
const reason = (label='Reason') => `<label>${label}<input required maxlength="120" pattern=".*\\S.*" name="reason" placeholder="Use fictional details only"></label>`;
const choice = (label,name,items) => `<label>${label}<select name="${name}">${items.map(v=>`<option>${v}</option>`).join('')}</select></label>`;
const check = label => `<label class="check"><input type="checkbox" required>${label}</label>`;
const table = (columns,rows) => `<div class="scroll" tabindex="0"><table><thead><tr>${columns.map(col=>`<th scope="col">${col}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const filter = label => `<label class="search">${label}<input type="search" data-filter placeholder="Type to filter"></label><p class="no-results" hidden>No matching records. Try another search.</p>`;
const nextRef = () => 'R-' + String(35 + db.receipts.length).padStart(3,'0');
