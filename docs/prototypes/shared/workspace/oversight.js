function eventHistory(limit) {
  return db.events.slice(0,limit).map(([time,name,ref,action],i)=>
    detail(escapeText(action),name+' · '+time,
      line('Reference',ref)+line('Event','EV-'+(db.events.length-i))+line('Branch',branches[scope][1])+
      line('Source',i<db.events.length-4?'Demo session · Dhaka time':'30 Dec 2026 · Dhaka time'))).join('');
}
screens.overview = () => metrics([
  ['Net sales',taka(net()),'After '+taka(1250+refunded())+' returns'],
  ['Drawer C-12',taka(200)+' short',db.caseState],
  ['Expense decisions',db.expense.status==='Pending'?'1':'0','EX-24 · '+db.expense.status]
])+pair(box('Needs attention',
  line('Shelf repairs · '+taka(db.expense.amount),link('approvals',db.expense.status==='Pending'?'Review':'View decision'))+
  line('Drawer discrepancy',link('cases',db.caseState==='Resolved'?'View case':'Investigate'))+
  line('Stock · '+available()+' cotton rolls',link('inventory','Inspect lots'))+
  line('Sales summary',link('reports','See breakdown'))),
  box('Branch activity',eventHistory(4)+link('audit','Full history'),status('Sample')));

screens.reports = () => {
  const rows=[['Posted sales after discounts',db.base+1250],['Returns',-1250],
    ...db.receipts.map(r=>[r.id+' · C-13',r.total]),
    ...refunds().map(r=>['RET-'+r.id+' · C-13',-r.value])];
  const selected=db.salesPeriod==='Today'?rows:rows.slice(2);
  const sum=selected.reduce((total,r)=>total+r[1],0);
  return box('Sales reconciliation',form(choice('Period','period',db.salesPeriod==='Today'?['Today','Shift C-13']:['Shift C-13','Today']),'Apply filter',d=>{
    db.salesPeriod=d.period;paint();
  })+table(['Source','BDT'],selected.map(([name,value])=>[name,taka(value)]))+
    (selected.length ? line('Net sales',taka(sum)) : note('No receipts for C-13 yet.'))+
    note('Sales after discounts, less returns. Excludes tax. This is revenue, not profit.')+
    button('Export these rows',()=>{
      const content=['Source,BDT',...selected.map(([title,value])=>title+','+value),'Net sales,'+sum].join('\n');
      const url=URL.createObjectURL(new Blob([content],{type:'text/csv;charset=utf-8'}));
      const a=document.createElement('a');
      a.href=url;
      a.download='demo-'+scope+'-'+(db.salesPeriod==='Today'?'day':'C13')+'.csv';
      a.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
      done('REP-1','Exported sales · '+db.salesPeriod);
    })+link('finance','View journal'),status(db.salesPeriod));
};
screens.audit = () => box('Event trail',filter('Filter by person, event or record')+eventHistory(db.events.length),status('Read only'));

screens.staff = () => box('Directory',filter('Find a team member')+
  detail('Farhana · Pharmacist','On duty',line('Qualification','Sample check valid until 2027-08-01')+
    line('Attendance','Checked in · 09:00')+
    (db.assigned ? note('Storage review assigned to Farhana.') : button('Assign storage review',()=>{
      db.assigned=true;done('TASK-9','Assigned storage review to Farhana');
    },'primary'))+jump('tasks','pharmacist','View assignments'))+
  detail('Nadia · Cashier','On duty',line('Drawer','01')+line('C-13',db.shift)+link('shifts','Check handover'))+
  detail('Rafi · Trainee','Restricted',note('Qualification expired. Cannot be assigned verification duties.','caution')));
screens.tasks = () => {
  if (role==='cashier') return box('Drawer checklist',db.drawerTask?note('Checklist submitted for review.'):
    form(check('Drawer is empty before float collection.')+check('Counter 01 is assigned to me.'),'Submit checklist',()=>{
      db.drawerTask=true;done('TASK-7','Submitted drawer checklist');
    }));
  if (!db.assigned) return box('Storage review',note('No storage check assigned yet.')+jump('staff','manager','Assign from directory'));
  return box('Storage review · TASK-9',line('Assigned to','Farhana')+line('Due','18:30')+
    (db.taskNote ? note(escapeText(db.taskNote)):'')+
    (db.task==='Assigned' ? role==='pharmacist'?form(reason('Observation'),'Submit evidence',d=>{
      db.task='Submitted';db.taskNote=d.reason;done('TASK-9','Submitted storage observation');
    }):jump('tasks','pharmacist','Submit evidence') :
    db.task==='Submitted' ? role==='manager'?button('Verify observation',()=>{
      db.task='Verified';done('TASK-9','Verified storage observation');
    },'primary'):jump('tasks','manager','Verify observation') : note('Rahim verified this check.')),status(db.task));
};

function expenseRecord() {
  const e=db.expense;
  return line('Requester','Rahim · Branch manager')+line('Amount',taka(e.amount))+
    line('Revision','v'+e.version)+line('Evidence','Shelf repairs · voucher 24')+
    (e.reason ? note(escapeText(e.reason)):'');
}
screens.expenses = () => box('Shelf repairs · EX-24',expenseRecord()+
  (role==='manager'?form(amount('Revised voucher amount · BDT','value',1,100000,db.expense.amount)+reason('Change reason'),
    'Submit new revision',d=>{
      if (+d.value===db.expense.amount) return warn('Change the amount before submitting a new revision.');
      db.expense={version:db.expense.version+1,amount:+d.value,status:'Pending',reason:d.reason};
      done('EX-24','Submitted v'+db.expense.version+' · earlier votes no longer apply');
    })+jump('approvals','owner','Review expense'):link('approvals','Review decision')+jump('expenses','manager','Revise voucher')),
    status(db.expense.status));
function reviewRequest(ref,request,description) {
  let controls='';
  if (request.status==='Pending') {
    if (request===db.price && role!=='owner') controls=jump('approvals','owner','Review price');
    else controls=form(choice('Decision','vote',['Approve','Reject'])+reason('Decision reason'),
      request===db.price?'Decide price':'Decide return',d=>{
        if (request.requester===actorName()||request.status!=='Pending') return warn('An independent decision is required.');
        if (request===db.price && d.vote==='Approve') {
          if (db.cart.some(item=>item.code==='1001')) return warn('Finish or clear the current cart before changing the price.');
          db.unitPrice=request.value;
        }
        request.status=d.vote==='Approve'?'Approved':'Rejected';
        request.decision=actorName()+' · '+d.reason;
        done(ref,request.status+' · '+d.reason);
      });
  } else if (request.status==='Approved' && request!==db.price) controls=jump('receipts','cashier','Issue refund');
  return box(ref,description+line('Requester',request.requester)+line('Requested amount',taka(request.value))+
    note(escapeText(request.reason))+(request.decision?line('Decision',escapeText(request.decision)):'')+controls,status(request.status));
}
screens.approvals = () => {
  const e=db.expense;
  const version=e.version;
  const decisions=role==='manager'?note('You submitted this expense. You cannot decide it.','caution')+jump('approvals','owner','Independent review'):
    e.status!=='Pending'?note('Decision recorded. Payment is a separate action.') :
    form(choice('Decision','vote',['Approve','Reject'])+reason('Decision reason')+check('I checked the sample voucher and revision.'),
    'Record decision',d=>{
      if (role!=='owner'||version!==db.expense.version||e.status!=='Pending') return warn('Decision blocked. Reload the current revision.');
      e.status=d.vote==='Approve'?'Approved':'Rejected';e.reason='Amina · '+d.reason;
      done('EX-24',e.status+' v'+version+' · '+d.reason);
    });
  return pair(box('Shelf repairs · EX-24',expenseRecord()+link('expenses','Revision details'),status(e.status)),
    box('Independent decision',line('Required','1 eligible owner')+decisions))+
    (db.price?reviewRequest('Price · 1001',db.price,line('Previous unit price',taka(db.price.previous))):'')+
    (db.returnRequests.map(r=>reviewRequest('RET-'+r.id,r,line('Receipt',r.id)+
      line(products[r.code].name,r.qty+' units')+note('Approval authorizes a separate cash refund. Hold returned goods for review.'))).join('')||
      box('Return requests',note('No returns awaiting review.')));
};
screens.finance = () => {
  const rows=[['J-034 · R-034','Cash','Sales',100],['J-034 · R-034','Cost of sales','Inventory',60]];
  for (const r of db.receipts) {
    const cost=r.lines.reduce((n,l)=>n+l.qty*(l.code==='1001'?30:40),0);
    rows.push([r.id,'Cash','Sales',r.total],[r.id,'Cost of sales','Inventory',cost]);
  }
  for (const r of refunds()) rows.push(['RET-'+r.id,'Sales returns','Cash',r.value]);
  if (db.received) rows.push(['GRN-14','Inventory','Goods received clearing',db.received*30]);
  if (db.invoice==='Matched') rows.push(['INV-14','Goods received clearing','Payables',db.received*30]);
  const sum=rows.reduce((n,r)=>n+r[3],0);
  return box('Sample journal · selected documents',
    table(['Source','Debit account','Debit','Credit account','Credit'],rows.map(([ref,dr,cr,value])=>[ref,dr,taka(value),cr,taka(value)]))+
    line('Total debits / credits',taka(sum)+' / '+taka(sum))+link('reports','Sales report'),status('Balanced'))+
    pair(box('Bank reconciliation',line('Statement B-8 · deposit',taka(8000))+
      (db.bank?note('D-8 matched by Lina.'):role==='accountant'?
        form(choice('Deposit slip','slip',['D-7 · ৳7,900','D-8 · ৳8,000']),'Match deposit',d=>{
          if (!d.slip.startsWith('D-8')) return warn('Amounts differ. Keep the bank line open.');
          db.bank=true;done('B-8','Matched deposit D-8');
        }):jump('finance','accountant','Match deposit'))),
    box('Expense · EX-24',expenseRecord()+line('Decision',db.expense.status)+note('No payment evidence. No cash posted.')));
};
screens.cases = () => {
  let controls='';
  if (db.caseState==='New') controls=button('Start independent review',()=>{
    db.caseState='Reviewing';db.reviewer=actorName();done('CASE-12','Opened independent review');
  },'primary');
  else if (db.reviewer!==actorName()) controls=note('Assigned to '+db.reviewer+'. Only the assigned reviewer may continue.');
  else if (db.caseState==='Reviewing') controls=form(choice('Finding','finding',['Confirmed difference','Dismissed'])+reason('Evidence and reason'),'Record finding',d=>{
    db.caseState=d.finding;db.evidence=d.reason;done('CASE-12',d.finding+' · '+d.reason);
  });
  else if (db.caseState!=='Resolved') controls=form(reason('Follow-up action'),'Resolve case',d=>{
    db.caseState='Resolved';done('CASE-12','Resolved · '+d.reason);
  });
  return pair(box('Drawer difference · C-12',line('Cashier','Nadia')+line('Expected',taka(18500))+line('Counted',taka(18300))+
    line('Difference','−৳200')+note('The difference needs investigation. It does not establish misconduct.','caution')),
    box('Case 12',line('Reviewer',db.reviewer||'Unassigned')+(db.evidence?note(escapeText(db.evidence)):'')+controls+link('audit','Review history'),status(db.caseState)));
};
screens.partners = () => box('Distribution preview · November',line('Closed period surplus',taka(50000))+line('Reserve',taka(10000))+
  line('Illustrative split','4 partners · 25% each')+note('Sample policy only. This preview cannot create a payment.')+
  form(choice('Period','period',['November · closed','December · open'])+amount('Proposed distribution · BDT','value',4,40000,24000),'Preview allocation',d=>{
    if (d.period.startsWith('December')) return warn('December is open. Choose a closed period.');
    db.distribution=+d.value;paint();
  })+(db.distribution?line('Per partner',taka(db.distribution/4))+line('Remaining after reserve',taka(40000-db.distribution))+note('Awaiting a governance decision. No payable recorded.'):''));

screens.settings = () => pair(box('Branch profile',line('Organization',branches[scope][0])+line('Branch',branches[scope][1])+line('Timezone','Asia/Dhaka')+
  line('Currency','BDT')+line('License','Demo only · unverified')+note('Activation requires independent evidence checks.')),
  box('Membership · Rafi',line('Scope',branches[scope][1])+
    (db.membership==='Suspended'?note('Sessions revoked. Access blocked.','caution') :
      form(choice('Role for this branch','assignment',['Cashier','Trainee'])+check('This grant only covers the displayed branch.'),
      db.membership==='No invitation'?'Invite sample member':'Update scope',d=>{
        db.membership='Invitation pending';db.assignment=d.assignment;done('MEM-9','Issued invitation · '+d.assignment);
      })+(db.membership==='Invitation pending'?button('Preview acceptance',()=>{
        db.membership='Active';done('MEM-9','Demo member accepted invite');
      }):'')+(db.membership==='Active'?line('Role',db.assignment)+button('Suspend membership',()=>{
        db.membership='Suspended';done('MEM-9','Suspended membership and revoked sessions');
      }):'')),status(db.membership)));
screens.security = () => box('Authenticator · '+actorName(),line('Owner policy','MFA required')+
  (db.security[role]==='Recovery requested'?note('Independent identity review pending. Access is not restored by this request.') :
  (db.security[role]?note('Practice code accepted. No secret was created.') :
    form('<label>Practice code · use 123456<input required name="code" inputmode="numeric" maxlength="6" autocomplete="off"></label>','Check enrollment',d=>{
      if (d.code!=='123456') return warn('Incorrect sample code. Enrollment remains incomplete.');
      db.security[role]='Enrolled';done('MFA','Completed simulated enrollment');
    }))+button('Request recovery',()=>{db.security[role]='Recovery requested';done('MFA','Recovery routed for independent review');})),
  status(db.security[role]||'Practice'));
screens.cctv = () => box('Entrance · CAM-1',line('Gateway','Online · sample heartbeat 18:00')+line('Playback','Unavailable · review required')+
  (camera ? note('Simulated grant active for up to 30 seconds. No video, audio or recording.')+button('End session',()=>{
    closeCamera('Closed viewing grant');paint();
  },'primary') :
    form(choice('Source','source',['Entrance · online','Stockroom · offline'])+choice('Purpose','purpose',['Opening check','Incident review'])+
      check('I am authorized to review this location.'),'Request demo session',d=>{
        if (d.source.includes('offline')) return warn('Gateway offline. No session was issued.');
        camera=true;
        cameraTimeout=setTimeout(()=>{closeCamera('Grant expired');message='Session expired.';paint();},30000);
        done('CAM-1','Requested viewing grant · '+d.purpose);
      })),status('Simulation'));
screens.copilot = () => pair(box('Ask about this branch',
  form(choice('Sample question','question',['What are net sales?','How much should we reorder?','Can you pay this invoice?']),'Show sample answer',d=>{
    db.question=d.question;paint();
  })+(db.question?note(db.question.startsWith('What')?'30 Dec · '+taka(net())+' net sales after returns. Source REP-1. Excludes tax.':
    db.question.startsWith('How')?'Insufficient demand history. Review stockouts and supplier lead time.':'Read-only mode. No payment initiated.')+link('reports','Check source report'):''),
  status('No AI connection')),box('Invoice extraction · practice',line('Source document · OCR-2','৳360')+
    line('Extracted total · low confidence','৳380')+(db.ocr?note('Draft corrected. A human must still match the invoice.') :
    form(amount('Checked amount · BDT','value',1,10000,380),'Compare with source',d=>{
      if (+d.value!==360) return warn('Check the original document. The total differs.');
      db.ocr=true;done('OCR-2','Checked extracted amount');
    }))));
screens.customers = () => box('Optional profile · Sample 04',line('Receipt consent',db.consent?'Granted':'Withdrawn')+
  note('Anonymous checkout remains available. No personal contact information is collected.')+
  (db.consent ? button('Withdraw consent',()=>{db.consent=false;done('CUS-04','Withdrew receipt consent');},'primary') : note('Receipt messages disabled.'))+link('pos','Anonymous sale'));
screens.platform = () => box('Sandbox onboarding',line('Workspace','Training tenant')+line('Entitlement','One demo branch')+
  (db.onboarding?button('Try adding a second branch',()=>warn('Plan limit reached. No extra branch was created.')) :
    form(choice('Plan','plan',['Pilot sandbox','Trial sandbox'])+check('Use synthetic data only.'),'Prepare sandbox',d=>{
      db.onboarding=true;db.plan=d.plan;paint();
    }))+note('No live activation, billing or access to pharmacy records.'),status(db.plan));
screens.marketplace = () => box('Sample basket · 2 cotton rolls',note('Future concept. No location tracking, purchases or payments.')+
  (db.request?note('Review requested. Availability and price still need branch confirmation.') :
    form(choice('Nearby branch','seller',['Branch A · incomplete basket','Branch B · full basket'])+check('Request both units from one seller.'),'Preview request',d=>{
      if (d.seller.startsWith('Branch A')) return warn('This branch cannot supply the whole basket. Choose another branch.');
      db.request=true;paint();
    })),status('Concept'));
screens.delivery = () => box('Assigned parcel · D-17',note('Separate sample shipment. No recipient or package contents shown.')+
  (db.delivery==='Assigned'?button('Confirm custody',()=>{db.delivery='In transit';paint();},'primary') :
    db.delivery==='In transit'?form(choice('Handover','result',['Recipient unavailable','Sample proof checked']),'Record outcome',d=>{
      db.delivery=d.result.startsWith('Recipient')?'Return to branch':'Delivered';paint();
    }):note('Handover record saved in this preview only. No funds collected.')),status(db.delivery));
