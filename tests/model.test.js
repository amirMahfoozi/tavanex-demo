/* Run with JavaScriptCore: jsc dist/model.js tests/model.test.js */
function assert(cond, msg) {
  if (!cond) throw Error(msg);
}

function rejects(fn, msg) {
  let rejected = false;
  try {
    fn();
  } catch {
    rejected = true;
  }
  assert(rejected, msg);
}
const mem = {
  data: null,
  getItem() {
    return this.data
  },
  setItem(k, v) {
    this.data = v
  }
};
const st = new Tavanex.Store(mem);
const project = st.project('Test project', 'A test', 'PyTorch');
st.file(project.id, 'train.py', 'print(42)', 'Code');
const rental = st.book({
  pid: project.id,
  offerId: '4090',
  hours: 1
}).rental;
rejects(() => st.book({
  pid: project.id,
  offerId: 'a100',
  hours: 1
}), 'one rental per project');
const other = st.project('Another project', '', 'PyTorch');
rejects(() => st.book({
  pid: other.id,
  offerId: '4090',
  hours: 1
}), 'no duplicate overlapping reservation');
st.tick(rental.created + 2000);
assert(rental.status === 'Active', 'provisioned');
const job = st.run(project.id, 'Demo training');
st.tick(job.started + 10001);
assert(job.status === 'Completed' && project.files.some(f => f.type === 'Checkpoint'), 'completed job stores checkpoint');
st.release(rental.id, 'Released', job.started + 10002);
assert(!st.active(project.id) && project.files.length === 3, 'release preserves project');
assert(st.state.receipts[0].amount > 0 && st.held() === 0, 'metered receipt and hold release');
const a = st.grant('Agent', other.id, ['allocate', 'execute', 'release'], 1000, 1, 'Budget autonomy');
const req = st.book({
  pid: other.id,
  offerId: 'a100',
  hours: 1,
  agentId: a.id
}).approval;
assert(req.status === 'Pending' && !st.active(other.id), 'spending limits require approval');
st.approve(req.id, true);
assert(req.status === 'Approved' && st.active(other.id), 'approval authorizes rental');
rejects(() => st.agent(a.id, project.id, 'execute'), 'project scope');
st.revoke(a.id);
rejects(() => st.agent(a.id, other.id, 'execute'), 'revoked grant');
assert(!st.active(other.id), 'revocation releases compute');
const owned = st.publish({
  model: 'Demo GPU',
  provider: 'Demo Lab',
  vram: 32,
  gpus: 1,
  cpu: 8,
  ram: 32,
  storage: 100,
  price: 10000,
  mode: 'Guaranteed',
  region: 'Demo'
});
const r2 = st.book({
  pid: other.id,
  offerId: owned.id,
  hours: 1
}).rental;
rejects(() => st.availability(owned.id, false, r2.start, r2.end), 'protected rental window');
st.availability(owned.id, false, null, null);
assert(st.active(other.id), 'unpublish preserves booking');
rejects(() => st.interrupt(r2.id), 'guaranteed cannot be interrupted');
st.release(r2.id);
assert(new Tavanex.Store(mem).state.projects.length === 3, 'persistence');
print('PASS: booking, duplication, provisioning, job result, metering, persistence, agent budget approval, scope, revocation and provider protection');
const delayed = new Tavanex.Store(null);
const dp = delayed.project('Elapsed-time check', '', 'PyTorch');
const scheduledStart = Date.now() + 120000;
const scheduled = delayed.book({
  pid: dp.id,
  offerId: '4090',
  hours: 0.25,
  start: scheduledStart
}).rental;
delayed.tick(scheduledStart - 1000);
assert(scheduled.status === 'Scheduled', 'scheduled reservation must not start early');
delayed.tick(scheduledStart + 2500);
assert(scheduled.status === 'Active' && scheduled.started === scheduledStart + 1800, 'elapsed provisioning is deterministic');
const dj = delayed.run(dp.id, 'Offline completion');
dj.started = scheduled.started + 1;
delayed.tick(scheduled.end + 5000);
assert(dj.status === 'Completed' && scheduled.status === 'Ended', 'completed job and rental end reconcile after reopening');
assert(dp.files.some(f => f.type === 'Checkpoint'), 'reopened project has its completed checkpoint');
print('PASS: scheduled provisioning and elapsed-time reconciliation after browser closure');
const charged = st.state.receipts.find(r => r.amount > 0);
const before = st.spent();
const refund = st.requestAdjustment(charged.id, 100, 'Demo refund');
assert(st.spent() === before, 'pending adjustment does not alter charges');
rejects(() => st.requestAdjustment(charged.id, charged.amount, 'Exceeds receipt'), 'cannot over-refund');
st.reviewAdjustment(refund.id, true);
assert(st.spent() === before - 100 && st.netReceipt(charged).refunded === 100, 'approved adjustment updates usage and receipt');
rejects(() => st.reviewAdjustment(refund.id, true), 'adjustment cannot be approved twice');
print('PASS: simulated refund request, bounded review and accounting adjustment');
const revised = new Tavanex.Store(null);
const rp = revised.project('Approval review', '', 'PyTorch');
const ra = revised.grant('Reviewer', rp.id, ['allocate'], 1000, 1, 'Budget autonomy');
const pending = revised.book({
  pid: rp.id,
  offerId: '4090',
  hours: 1,
  agentId: ra.id
}).approval;
const changedOffer = revised.state.offers.find(o => o.id === '4090');
changedOffer.price += 1000;
rejects(() => revised.approve(pending.id, true), 'changed quote cannot be authorized by an old request');
assert(pending.status === 'Pending' && !revised.active(rp.id) && ra.limit === 1000, 'stale approval leaves grant and allocation unchanged');
const own = revised.publish({
  provider: 'Lab',
  model: 'Test GPU',
  vram: 24,
  gpus: 1,
  cpu: 8,
  ram: 32,
  storage: 100,
  price: 20000,
  mode: 'Guaranteed'
});
rejects(() => revised.availability(own.id, true, null, Date.now() + 10000), 'partial internal-use window rejected');
revised.availability(own.id, true, Date.now() + 10000, Date.now() + 20000);
assert(own.blockStart && own.blockEnd, 'valid internal-use window saved');
revised.availability(own.id, true, null, null);
assert(own.blockStart === null && own.blockEnd === null, 'internal-use window cleared');
print('PASS: approval preserves quote authority and internal-use window validation');
