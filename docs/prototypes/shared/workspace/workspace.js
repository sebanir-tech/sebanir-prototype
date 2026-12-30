const states = {
  empty: ['No records yet','There are no matching records for this branch. Review your filters or return to the sample data.'],
  loading: ['Loading records…','Waiting for the scoped response. Actions are unavailable while loading.'],
  denied: ['Access denied','This assignment does not grant access. Ask an administrator to review your role.'],
  expired: ['Session expired','Sign in again and select an authorized workspace.'],
  error: ['Unable to load records','The request failed. No changes were made. Retry to restore the demo.']
};

function directory() {
  const rows = Object.entries(modules).sort((a,b)=>a[1].epic.localeCompare(b[1].epic)).map(([key,m])=>{
    const actor=m.roles.includes(role)&&inScope(role)?role:m.roles.find(inScope)||m.roles[0];
    return `<a class="directory-row" data-roles="${m.roles.map(id=>people[id][1]).join(' ')}" href="${route(key,actor)}">
      <small>${m.epic}</small><div><strong>${m.title}</strong><p>${m.goal}</p></div>
      <span>${people[actor][1]}</span>${glyph('f105')}</a>`;
  });
  return `<div class="heading"><div><small>Product review</small><h1>All modules</h1></div>
    ${status('Draft · E00–E10')}</div>
    <p class="intro">Open a workflow as the role shown. You can switch reviewers without losing the sample records. Reloading starts a new example.</p>
    <section class="box">${filter('Find a module, role or epic')}<a class="directory-row" href="./index.html"><small>E00</small>
      <div><strong>Sign-in & branch selection</strong><p>Try MFA, an expired session or a denied branch.</p></div><span>Access demo</span>${glyph('f105')}</a>
    ${rows.join('')}</section>`;
}

function navigation() {
  const permitted=Object.entries(modules).filter(([id])=>inScope(role)&&offered(id));
  el('nav').innerHTML=groups.map(group=>{
    const list=permitted.filter(([,m])=>m.group===group);
    if (!list.length) return '';
    return `<small>${group}</small>`+list.map(([id,m])=>
      `<a href="${route(id)}" ${page===id?'aria-current="page"':''}>${glyph(m.icon)}${m.title}</a>`).join('');
  }).join('')+'<a class="home" href="../landing/index.html">'+glyph('f104')+' Landing page</a>';
  el('role').value=role;
  el('avatar').textContent=actorName()[0];
  el('person').innerHTML=`<strong>${actorName()}</strong><small>${people[role][1]}</small>`;
  const [org,branch,city]=branches[scope];
  el('location').innerHTML=['support','customer','courier'].includes(role)?'Concept preview':
    `<small>${org}</small><a href="./index.html?role=${role}&amp;choose=1">${branch} · ${city} ${glyph('f107')}</a>`;
}

function reference(m) {
  return `<details class="reference"><summary>${glyph('f02d')} Screen reference <strong>${m.epic} · Draft</strong>${glyph('f107')}</summary>
    <div class="spec">${line('Requirement IDs',m.refs)}${line('Example roles',m.roles.map(r=>people[r][1]).join(' · '))}
      ${line('Expected path',m.goal)}${line('Guardrail',m.blocked)}${line('Open decision',m.decision)}
      <p>Illustrative UI only. Confirm scope, data, API, permissions and acceptance tests before implementation.</p>
    </div></details>`;
}

function paint() {
  actions.length=0;
  const scenario=el('scenario').value;
  const guide=page==='guide';
  const m=modules[page];
  const allowed=guide||(offered(page)&&inScope(role));
  const current=allowed?scenario:'denied';
  const content=el('content');
  document.title=(guide?'All modules':allowed?m.title:'Access denied')+' · Sebanir';
  el('scenario').disabled=guide||!allowed;
  el('notice').className='';
  el('notice').hidden=!message;
  el('notice').textContent=message;
  message='';
  navigation();
  if (guide) content.innerHTML=directory();
  else {
    const title=allowed?m.title:'Restricted screen';
    const heading=`<div class="heading"><div><small>${allowed?m.group:'Access'} · 30 Dec 2026 · Dhaka</small><h1>${title}</h1></div>
      ${allowed?reference(m):''}</div>`;
    if (states[current]) {
      const [title,description]=states[current];
      const recovery=!inScope(role)?`<a class="go" href="./index.html?role=${role}&amp;choose=1">Choose an assigned branch</a>`:
        !allowed?link(home[role],'My workspace'):current==='expired'?'<a class="go" href="./index.html">Sign in again</a>':
        button(current==='error'?'Try again':'Restore sample',()=>{el('scenario').value='normal';paint();},'primary');
      content.innerHTML=heading+box(title,note(description)+recovery);
    } else if (current==='invalid') {
      content.innerHTML=heading+box('Guardrail example',note(m.blocked,'caution')+
        button('Return to workflow',()=>{el('scenario').value='normal';paint();},'primary'));
    } else content.innerHTML=heading+screens[page]();
  }
  if (!el('notice').hidden) el('notice').scrollIntoView({block:'nearest'});
  if (el('scan')) el('scan').select();
  else content.focus({preventScroll:true});
}

function renderRoute() {
  closeCamera('Viewing grant ended on navigation');
  const [who,key]=location.hash.slice(1).split('/');
  if (Object.hasOwn(people,who)) role=who;
  if (!role) role='owner';
  page=who==='guide'?'guide':Object.hasOwn(modules,key)?key:home[role];
  el('scenario').value='normal';
  el('menu').setAttribute('aria-expanded','false');
  el('nav').classList.remove('open');
  paint();
  window.scrollTo(0,0);
}

el('role').innerHTML=Object.entries(people).map(([id,[name,label]])=>`<option value="${id}">${label} · ${name}</option>`).join('');
el('role').addEventListener('change',e=>{
  const who=e.target.value;
  location.hash=route(modules[page]?.roles.includes(who)?page:home[who],who);
});
el('menu').addEventListener('click',()=>{
  const open=el('nav').classList.toggle('open');
  el('menu').setAttribute('aria-expanded',String(open));
});
el('scenario').addEventListener('change',()=>{
  closeCamera('Viewing grant revoked');
  paint();
});
el('reset').addEventListener('click',()=>{
  closeCamera('Viewing grant closed');
  db=fixtures(scope);
  message='Sample records reset for this preview.';
  renderRoute();
});
el('content').addEventListener('click',event=>{
  const btn=event.target.closest('[data-action]');
  if (btn) actions[btn.dataset.action]();
});
el('content').addEventListener('submit',event=>{
  event.preventDefault();
  const form=event.target;
  if (!form.reportValidity()) return;
  actions[form.dataset.submit](Object.fromEntries(new FormData(form)));
});
el('content').addEventListener('input',event=>{
  if (!event.target.matches('[data-filter]')) return;
  const box=event.target.closest('.box');
  const text=event.target.value.trim().toLowerCase();
  const rows=Array.from(box.querySelectorAll('tbody tr,details,.directory-row'));
  rows.forEach(row=>{row.hidden=!(row.textContent+' '+(row.dataset.roles||'')).toLowerCase().includes(text);});
  box.querySelector('.no-results').hidden=rows.some(row=>!row.hidden);
});
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();el('content').focus();});
window.addEventListener('hashchange',renderRoute);
window.addEventListener('pagehide',()=>closeCamera('Viewing grant closed'));
renderRoute();
