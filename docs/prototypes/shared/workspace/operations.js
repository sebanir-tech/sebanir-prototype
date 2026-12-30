screens.shifts = () => {
  const open = db.shift === 'Open';
  const counted = db.closing !== null;
  if (role !== 'cashier') {
    const review = !counted ? note('Awaiting Nadia’s blind count.') :
      line('Expected · opening + sales − refunds',taka(expected())) + line('Counted',taka(db.closing)) +
      line('Difference',taka(db.closing-expected())) +
      (db.review ? note(escapeText(db.review)) : form(reason('Reconciliation note'), 'Record review', ({reason})=>{
        db.review=actorName()+' · '+reason;
        db.shift=db.closing===expected()?'Reconciled':'Investigation needed';
        done('C-13',db.shift);
      }));
    return pair(box('Drawer 01 · C-13',review+ jump('shifts','cashier','Count drawer'),status(db.shift)),
      box('Earlier handover · C-12',line('Expected',taka(18500))+line('Submitted by Nadia',taka(18300))+link('cases','Investigate ৳200 difference')));
  }
  let controls;
  if (counted) {
    controls=line('Submitted count',taka(db.closing))+note('Submitted counts cannot be edited. A different person reviews the drawer.')+
      jump('shifts','manager','Review C-13');
  } else if (open) {
    controls=form(amount('৳500 notes','large',0,1000,0)+amount('৳100 notes','small',0,1000,0)+amount('Other cash · BDT','other',0,100000,0)+check('I counted the drawer without seeing the expected total.'),'Submit closing count',data=>{
      if (db.cart.length) return warn('Finish or clear the cart before closing the drawer.');
      db.closing=Number(data.large)*500+Number(data.small)*100+Number(data.other);
      db.shift='Submitted';
      done('C-13','Submitted blind count');
    });
  } else {
    controls=form(amount('Opening float · BDT','float',0,50000,1000)+check('Drawer assigned to Nadia · authorization A-13'),'Open shift',data=>{
      db.opening=Number(data.float);
      db.shift='Open';
      done('C-13','Opened drawer 01');
    });
  }
  return pair(box('Drawer 01 · C-13',line('Cashier','Nadia')+line('Terminal','Counter 01')+
    (open?link('pos','Start checkout'):'')+link('receipts','Review sales'),status(db.shift)),
    box(counted?'Closing count':open?'Count the drawer':'Start your shift',controls));
};

const products = {
  '1001': {name:'Cotton roll · 1 unit',price:50},
  '1002': {name:'Review sample · V-17',price:80}
};
const unitPrice = code => code==='1001'?db.unitPrice:products[code].price;
const cartTotal = () => db.cart.reduce((sum,item)=>sum+unitPrice(item.code)*item.qty,0);
function addItem(code,qty) {
  if (code==='1003') return warn('This item has no verified classification. Checkout blocked.');
  if (code==='1004') return warn('Lot L-08 expired. Select an eligible batch.');
  if (!Object.hasOwn(products,code)) return warn('Unknown barcode. Try 1001 or 1002.');
  const item=db.cart.find(i=>i.code===code);
  const total=(item?.qty||0)+qty;
  if (total>(code==='1001'?available():1)) return warn('Quantity exceeds eligible stock.');
  if (code==='1002' && db.receipts.some(r=>r.lines.some(i=>i.code==='1002'))) return warn('V-17 has already been used.');
  if (item) item.qty=total;
  else db.cart.push({code,qty});
  paint();
  el('scan').focus();
}
function checkout({tender,cash}) {
  if (db.shift!=='Open'||!db.cart.length) return warn('Open a shift and add an item first.');
  if (tender!=='Cash') return warn('Digital payment is unconfirmed. Keep the cart open.');
  const total=cartTotal();
  if (Number(cash)<total) return warn('Cash received is below the total due.');
  if (db.cart.some(i=>i.code==='1002') && db.reviews['V-17']!=='Verified') return warn('Ticket V-17 requires a qualified review.');
  let remaining=db.cart.find(i=>i.code==='1001')?.qty||0;
  if (remaining>available()) return warn('Stock changed. Reduce the quantity.');
  const allocations=[];
  for (const lot of availableLots()) {
    if (!remaining) break;
    const units=Math.min(remaining,lot.units);
    remaining-=units;
    lot.units-=units;
    allocations.push(lot.id+' × '+units);
  }
  if (db.cart.some(i=>i.code==='1002')) allocations.push('Sample lot V-17 × 1');
  const id=nextRef();
  db.receipts.unshift({id,lines:db.cart.map(i=>({...i,price:unitPrice(i.code)})),total,allocations,change:Number(cash)-total});
  db.cart=[];
  logEvent(id,'Issued receipt · '+taka(total));
  location.hash=route('receipts');
}
screens.pos = () => {
  if (db.shift!=='Open') return box('Drawer unavailable',note('An active, assigned shift is required for checkout. Current state · '+db.shift,'caution')+link('shifts','Open cash shifts'));
  const scan=box('Scan or enter barcode',form('<label>Barcode<input id="scan" name="code" inputmode="numeric" required value="1001" autocomplete="off"></label>'+
    amount('Quantity','qty',1,100,1),'Add to cart',d=>addItem(d.code.trim(),Number(d.qty)))+
    line('1001 · Cotton roll',available()+' units')+line('1002 · Review sample',db.reviews['V-17'])+
    note('Try 1003 for unknown classification or 1004 for an expired batch. Only fictional items are used.'));
  const blocked=db.cart.some(i=>i.code==='1002') && db.reviews['V-17']!=='Verified';
  const cart=db.cart.map(i=>line(products[i.code].name+' × '+i.qty,taka(unitPrice(i.code)*i.qty))).join('');
  return pair(scan,box('Cart · C-13',!cart ? note('Scan an item to begin.') : cart+line('Amount due',taka(cartTotal()))+
    (blocked ? note('Checkout blocked · '+db.reviews['V-17'],'caution')+jump('verification','pharmacist','Review V-17') :
      form(choice('Tender','tender',['Cash','Digital · unconfirmed'])+amount('Cash received · BDT','cash',0,100000,cartTotal()),'Issue demo receipt',checkout))+
    button('Clear cart',()=>{db.cart=[];paint();}),status('Draft')));
};
screens.verification = () => pair(...Object.entries(db.reviews).map(([ticket,outcome])=>{
  const missing=ticket==='V-18';
  return box('Review '+ticket,line('Source',missing?'Missing':'Synthetic evidence E-17')+
    line('Requested by','Nadia · Counter 01')+
    (missing ? note('Source missing. Keep this ticket blocked until evidence is supplied.','caution') :
      outcome==='Pending' ? form(choice('Review result','result',['Verified','Refused'])+reason('Review rationale')+
        check('I reviewed the synthetic source as the assigned pharmacist.'),'Record demo review',d=>{
          db.reviews[ticket]=d.result;
          done(ticket,d.result+' · '+d.reason);
        }) : line('Reviewer','Farhana')+jump('pos','cashier','Return to checkout')),status(outcome));
}));
function returnPanel(r) {
  const request=db.returnRequests.find(item=>item.id===r.id);
  if (!request) {
    if (role!=='cashier') return jump('receipts','cashier','Request a return');
    return form(choice('Original line','item',r.lines.map(i=>products[i.code].name))+
      amount('Units to return','qty',1,100)+reason(),'Request return',d=>{
        const original=r.lines.find(i=>products[i.code].name===d.item);
        if (+d.qty>original.qty) return warn('Cannot exceed the original quantity of '+original.qty+'.');
        db.returnRequests.push({id:r.id,code:original.code,qty:+d.qty,value:original.price*d.qty,
          reason:d.reason,status:'Pending',requester:actorName()});
        done(r.id,'Return requested · '+d.qty+' × '+d.item+' · '+d.reason);
      });
  }
  const summary=line('Return · '+request.status,taka(request.value))+
    (request.decision?note(escapeText(request.decision)):'');
  if (request.status==='Pending') return summary+jump('approvals','manager','Review return');
  if (request.status!=='Approved') return summary;
  if (role!=='cashier') return summary+jump('receipts','cashier','Issue refund');
  if (db.shift!=='Open') return summary+note('An open drawer is required to refund cash.')+link('shifts','Cash shifts');
  return summary+form(check('Goods isolated for review. Confirm cash refund from C-13.'),'Issue demo refund',()=>{
    if (expected()<request.value) return warn('Drawer funds are insufficient. No refund posted.');
    request.status='Refunded';
    done('RET-'+r.id,'Refunded '+taka(request.value)+' · held '+request.qty+' units for review');
  });
}
screens.receipts = () => {
  const items=[...db.receipts,{id:'R-034',total:100,lines:[{code:'1001',qty:2,price:50}],allocations:['L-10 × 2'],change:0}];
  return box('Receipt history',filter('Receipt or item')+items.map((r,index)=>{
    const detailView=r.lines.map(i=>line(products[i.code].name+' × '+i.qty,taka(i.price*i.qty))).join('')+
      line('Lots',r.allocations.join(', '))+line('Cash change',taka(r.change))+
      line('Cashier','Nadia · '+(r.id==='R-034'?'C-12':'C-13'))+
      button('Preview reprint',()=>{el('copy-'+r.id).hidden=false;})+
      `<div hidden id="copy-${r.id}">${note('REPRINT · '+r.id+' · Cash · '+taka(r.total)+' · Original unchanged')}</div>`+
      returnPanel(r);
    return detail(r.id+' · '+r.lines.map(l=>products[l.code].name).join(', '),taka(r.total),detailView)
      .replace('<details>',index===0?'<details open>':'<details>');
  }).join('')+link('pos','Next sale'),status('Posted'));
};

screens.catalogue = () => pair(box('Product directory',filter('Name, barcode or unit')+
  detail('1001 · Cotton roll','Active',line('Pack','1 box = 10 units')+line('Price snapshot',taka(db.unitPrice)+' per unit')+line('Source','Demo supply list · v3')+link('inventory','Inspect lots'))+
  detail('1002 · Review sample','Restricted',note('Fictional review fixture V-17. Requires a separate verification.'))+
  detail('1003 · Import preview','Blocked',note('No classification source. Confirm the exact item and unit before publishing.','caution'))),
  box('Review unit price',line('Cotton roll','Current · '+taka(db.unitPrice))+
    (db.price ? note('Price proposal · '+taka(db.price.value)+' per unit · '+db.price.status+'. Posted receipts retain the old price.')+jump('approvals','owner','See price decision') :
      form(amount('Proposed price · BDT','price',1,5000,55)+reason(),'Request price review',d=>{
        if (+d.price===db.unitPrice) return warn('Enter a different price.');
        db.price={value:+d.price,previous:db.unitPrice,reason:d.reason,status:'Pending',requester:actorName()}; done('1001','Requested price review · '+d.reason);
      }))));
screens.inventory = () => box('Cotton roll · 1001',filter('Filter by lot, status or expiry')+table(['Batch','Expiry','Units','Status','Action'],db.lots.map(l=>[
  l.id,l.expiry,l.units,status(l.status,l.status==='Available'?'':'amber'),
  l.status==='Available'&&l.units&&role!=='owner'?button('Quarantine',()=>{
    l.status='Quarantine';done(l.id,'Quarantined for condition review');
  }):'—'
]))+line('Eligible lots · earliest expiry first',availableLots().map(l=>l.id).join(', ')||'None')+
  note('Held and expired stock is excluded. Quarantine in this demo flags the full lot for condition review.')+
  refunds().map(r=>line('RET-'+r.id+' · '+products[r.code].name,r.qty+' held separately')).join('')+
  link('counts','Start a separate count'),status(available()+' available'));

screens.counts = () => box('Blind count · SC-08',line('Shelf B · sample 2001','Batch B-09')+
  (db.count===null ? form(amount('Units found','units',0,999)+check('I checked the batch and shelf.'),'Submit count',d=>{
    db.count=Number(d.units);
    done('SC-08','Counted '+db.count+' units');
  }) : line('Frozen quantity',20)+line('Counted',db.count)+line('Difference',db.count-20)+
    (db.count===20 ? note('Matched. No adjustment required.') : db.investigation ? note('Investigation assigned. No balance change.') :
      form(reason('Explain the variance'),'Open investigation',d=>{
        db.investigation=true;done('SC-08','Variance for independent review · '+d.reason);
      })))+link('inventory','View inventory'));

screens.suppliers = () => box('Supplier directory',filter('Supplier or status')+
  detail('Supplier A · sample','Verified',line('Terms','30 days · returns by agreement')+line('Product alias','CR-01 · Cotton roll')+
    (db.requisition ? line('RQ-15 · pending review',db.requisition+' boxes') :
      form(amount('Boxes requested','boxes',1,50,2),'Prepare requisition',d=>{
        db.requisition=+d.boxes;done('RQ-15','Requisition submitted for independent review');
      })))+
  detail('Supplier B · sample','Unverified',note('Purchasing is blocked until the business identity is verified.','caution'))+
  link('purchases','Review earlier purchase orders'));
screens.purchases = () => {
  const complete=db.received===10;
  const received=db.received>0;
  return pair(box('PO-14 · Supplier A',line('Approved order','10 cotton rolls × ৳30')+line('Remaining',10-db.received)+
    (role==='manager'&&!complete ? form(amount('Accepted units','qty',1,10-db.received,Math.min(8,10-db.received))+
      check('Checked condition and lot P-14 · expires 2028-03-01'),'Receive stock',d=>{
        db.received+=+d.qty;
        const lot=db.lots.find(l=>l.id==='P-14');
        if (lot) lot.units+=+d.qty;
        else db.lots.push({id:'P-14',expiry:'2028-03-01',units:+d.qty,status:'Available'});
        done('GRN-14','Received '+d.qty+' units from PO-14');
      }) : !complete ? jump('purchases','manager','Receive delivery') : note('Order fully received.'))+
    link('inventory','View lots'),status(complete?'Received':received?'Partial':'Approved')),
    box('Three-way match',line('GRN-14 · received',db.received+' units')+line('Received value',taka(db.received*30))+note('Sample PO-14 uses one final invoice for all 10 units.')+
      (!received ? note('Receive the delivery before matching the invoice.') : db.invoice==='Matched' ? note('INV-14 matched. No supplier payment has been made.') :
        role!=='accountant' ? jump('purchases','accountant','Match invoice') :
        form(choice('Invoice','number',['INV-14','INV-09 · already recorded'])+amount('Invoiced units','qty',1,10,10)+amount('Invoice value · BDT','total',1,5000,300),'Check invoice',d=>{
          if (d.number!=='INV-14') return warn('Duplicate invoice. Open the original instead.');
          if (+d.qty!==db.received || +d.total!==db.received*30) return warn('Mismatch. Compare the received quantity and price before payment.');
          if (!complete) return warn('This order uses a single final invoice. Receive the outstanding units first.');
          db.invoice='Matched';done('INV-14','Matched PO-14 and GRN-14');
        })),status(db.invoice)));
};
screens.transfers = () => {
  if (scope==='riverside') return box('No destination',note('This organization has no second branch. Cross-organization transfers are blocked.'));
  const destination=scope==='central'?'North':'Central';
  return box('Transfer T-15 · '+destination,line('Dispatched · sample batch T-9','50 units')+line('Authorized by','Amina')+
    (db.transfer===null ? form(amount('Destination count','qty',0,50,45)+check('I checked the destination batch.'),'Record destination count',d=>{
      db.transfer=+d.qty;done('T-15','Recorded destination count · '+d.qty);
    }) : line('Received',db.transfer)+line('Unresolved in transit',50-db.transfer)+
      note(db.transfer===50?'Transfer complete.':'Investigate the difference. In-transit stock cannot be sold.')),status(db.transfer===null?'Dispatched':db.transfer===50?'Received':'Variance'));
};
