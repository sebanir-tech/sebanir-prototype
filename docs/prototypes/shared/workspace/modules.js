// Proposed role assignments for reviewing the mock screens, never an authorization policy.
const people = {
  owner: ['Amina', 'Owner'], manager: ['Rahim', 'Branch manager'],
  cashier: ['Nadia', 'Cashier'], pharmacist: ['Farhana', 'Pharmacist'],
  purchaser: ['Salim', 'Purchaser'], accountant: ['Lina', 'Accountant'],
  auditor: ['Meera', 'Auditor'], support: ['Tariq', 'Platform support'],
  customer: ['Samira', 'Customer'], courier: ['Hasan', 'Courier']
};

const branches = {
  central: ['Sebanir Demo Pharmacy', 'Central', 'Faridpur'],
  north: ['Sebanir Demo Pharmacy', 'North', 'Faridpur'],
  riverside: ['Riverbend Demo Group', 'Riverside', 'Dhaka']
};

const modules = {};
function define(id, title, roles, epic, refs, group, icon, goal, blocked, decision) {
  modules[id] = { title, roles: roles.split(' '), epic, refs, group, icon, goal, blocked, decision };
}

define('overview','Overview','owner','E07','OWN-01 OWN-02','Monitor','f015',
  'Trace net sales and open exceptions to branch records.',
  'Never show a patient record or mix branches.', 'Which figures should appear first on mobile?');
define('pos','Point of sale','cashier','E05','POS-01 POS-02 POS-03 POS-05 OFF-01 INT-02','Counter','f07a',
  'Scan a sample item, check stock, collect cash and issue one receipt.',
  'Block a closed drawer, short tender, held stock and unverified requests.', 'Confirm device, tax, tender and rounding policy.');
define('receipts','Receipts & returns','cashier manager','E05','POS-04 INT-01','Counter','f02f',
  'Review a receipt and request a linked return without changing the original.',
  'Reject excess quantities and repeated requests. Hold returned goods for review.', 'Who may authorize refunds and disposition?');
define('verification','Verification','pharmacist','E05','POS-03','Counter','f0f0',
  'Record a qualified review against one synthetic ticket.',
  'A missing source or refused review cannot unlock checkout.', 'Validate evidence requirements with a pharmacist.');
define('shifts','Cash shifts','cashier manager accountant','E02','FIN-03 POS-01','Counter','f0d6',
  'Open a drawer, submit a blind count and review it as a different person.',
  'Keep the expected amount hidden during the count. Never overwrite a submission.', 'Confirm handover, deposit and escalation policy.');
define('catalogue','Catalogue','pharmacist manager purchaser','E03a','CAT-01 CAT-02 CAT-03 CAT-04 CAT-05','Supply','f02d',
  'Find a SKU and inspect unit conversion, source and proposed price.',
  'A missing classification blocks publication and sale.', 'Select the verified catalogue and pricing authority.');
define('inventory','Inventory','manager pharmacist owner','E03b','INV-01 INV-02 INV-03 INV-05','Supply','f1b3',
  'Inspect batch availability and isolate damaged stock.',
  'Quarantined and expired units never enter sellable availability.', 'Confirm expiry and supplier return windows.');
define('counts','Stock counts','pharmacist manager','E03b','INV-04','Supply','f046',
  'Submit a blind count and route any difference to investigation.',
  'A count is evidence, never an automatic balance correction.', 'Choose a count freeze or reconcile in-flight movements.');
define('suppliers','Suppliers','purchaser manager accountant','E04','PUR-01 PUR-06','Supply','f0d1',
  'Inspect terms and prepare a requisition from a verified supplier.',
  'Block unverified suppliers and duplicate requisitions.', 'Confirm supplier onboarding and return terms.');
define('purchases','Purchases','purchaser manager accountant','E04','PUR-02 PUR-03 PUR-04 PUR-05','Supply','f0f6',
  'Receive against a purchase order and match its invoice.',
  'Keep partial quantities outstanding. Block duplicate invoices and mismatches.', 'Confirm acceptable variance and landed cost policy.');
define('transfers','Transfers','manager','E10','BR-02 BR-03','Supply','f0ec',
  'Track an approved shipment, its destination count and units still in transit.',
  'Never count the same units as available at both branches.', 'Review which branches share a legal entity.');
define('staff','Staff','manager owner','E02','EMP-01 IAM-01','Team','f0c0',
  'Inspect attendance and assign a task to a qualified team member.',
  'An expired qualification blocks a verification assignment.', 'Confirm qualification evidence and who verifies it.');
define('tasks','Tasks','pharmacist manager cashier','E02','EMP-01 AUD-01','Team','f0ae',
  'Submit evidence for an assigned task and obtain supervisor verification.',
  'The person completing a task cannot verify it.', 'Agree on required evidence per task.');
define('approvals','Approvals','owner manager','E06','APR-01 APR-02 IAM-03','Control','f14a',
  'Review the requester, receipt, amount, version and decision history.',
  'Reject self-approval, duplicate votes and decisions against a stale revision.', 'Confirm thresholds and quorum. One independent reviewer is illustrative.');
define('finance','Finance','accountant owner','E06','FIN-01 FIN-02 FIN-04 FIN-05','Control','f02e',
  'Inspect balanced journal lines and reconcile an independent bank record.',
  'An approval alone is not payment. Mismatched amounts remain open.', 'An accountant must approve the posting templates and close policy.');
define('expenses','Expenses','manager accountant owner','E06','FIN-04 APR-01','Control','f155',
  'Submit a documented expense and trace its revision into the approval queue.',
  'A changed request needs a fresh decision. A paid entry needs a reversal.', 'Confirm evidence, account and payment controls.');
define('reports','Reports','owner accountant auditor','E07','REP-01 OWN-02','Monitor','f080',
  'Reconcile totals against dated source records and export the visible rows.',
  'Keep filters and branch scope in the export. Do not expose patient data.', 'Confirm report periods and accounting definitions.');
define('cases','Alerts & cases','owner manager accountant','E07','ALT-01 RISK-01 RISK-02','Monitor','f0f3',
  'Investigate a drawer difference, record evidence and follow it to resolution.',
  'A signal is not proof of wrongdoing. Opening an alert does not resolve it.', 'Who can review, dismiss and resolve each category?');
define('partners','Partners','owner','E07','PAR-01 PAR-02 PAR-03 PAR-04','Control','f0b1',
  'Preview a distribution after reserves for a closed sample period.',
  'Do not distribute from an open period or above the available amount.', 'Shares and quorum require a signed agreement.');
define('audit','Audit history','auditor owner','E02','AUD-01','Control','f017',
  'Filter the event trail by actor, reference or outcome and inspect one entry.',
  'No edit or delete path. Scope and redact sensitive values.', 'Decide retention, independent verification and export policy.');
define('settings','Branch & access','owner','E01','TEN-01 TEN-02 TEN-03 BR-01 IAM-01 IAM-02 IAM-04','Setup','f013',
  'Review branch details, invite a member, change access or suspend a membership.',
  'A suspended member loses access. A role change invalidates prior sessions.', 'Confirm who may invite, revoke and recover privileged accounts.');
define('security','Account security','owner manager cashier pharmacist purchaser accountant auditor','E01','IAM-04','Setup','f023',
  'Review authenticator enrollment and recovery using a practice code.',
  'A bad code or pending recovery must not bypass MFA.', 'Choose recovery evidence and revocation policy.');
define('cctv','Camera access','owner','E08','CCTV-01 CCTV-03 CCTV-05 CCTV-08 CCTV-10 CCTV-12','Optional','f03d',
  'Choose a camera, record a purpose and end a simulated viewing grant.',
  'Offline sources and unapproved playback stay unavailable. No real feed.', 'Requires device compatibility, privacy review and retention decisions.');
define('copilot','Copilot','owner accountant','E09','AI-01 AI-02 AI-03 AI-04 AI-05 AI-06','Optional','f0eb',
  'Inspect canned answers and compare extracted data with its source.',
  'No autonomous changes or clinical advice. Flag missing evidence.', 'Requires provider, retention, redaction and budget review.');
define('customers','Customers','manager cashier','E10','CUS-01 CUS-02','Later','f2bd',
  'Explore optional profiles and withdraw receipt consent.',
  'Anonymous checkout stays available. No outreach without consent.', 'Confirm retention and customer credit policy.');
define('platform','Platform','support','E10','TEN-04','Later','f233',
  'Walk through a sandbox onboarding checklist and check plan limits.',
  'Support sees no tenant transactions. No subscription or live activation.', 'Confirm entitlements, billing and support access rules.');
define('marketplace','Marketplace','customer','E10','CUS-03','Later','f290',
  'Compare single-branch availability for a synthetic basket and request review.',
  'Do not split an order, reveal stock counts or imply a confirmed purchase.', 'Future concept only. Requires separate commerce and pharmacy approval.');
define('delivery','Delivery','courier','E10','CUS-03','Later','f1b9',
  'Follow an assigned sample parcel through handover and proof of delivery.',
  'No patient or medicine details. A failed handover returns to the branch.', 'Future concept only. Confirm custody, eligibility and collection rules.');

const groups = ['Monitor','Counter','Supply','Team','Control','Setup','Optional','Later'];
const home = {owner:'overview', manager:'cases', cashier:'shifts', pharmacist:'verification',
  purchaser:'suppliers', accountant:'finance', auditor:'audit', support:'platform', customer:'marketplace', courier:'delivery'};
