/* Public MVP domain model. No network, private credentials, execution, or payment APIs. */
(function(root) {
  'use strict';
  const KEY = 'tavanex.public.v1';
  const now = () => Date.now();
  const id = () => globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2);
  const seed = () => ({
    projects: [{
      id: 'atlas',
      name: 'Atlas · Image classifier',
      description: 'Reproducible image classification experiment',
      environment: 'PyTorch 2.5 · Python 3.11',
      files: [{
        name: 'train.py',
        type: 'Code',
        content: 'import torch\n# Illustrative project code\nprint(torch.cuda.is_available())\n'
      }, {
        name: 'config.yaml',
        type: 'Config',
        content: 'epochs: 10\nbatch_size: 64\nseed: 42\n'
      }],
      jobs: [],
      created: now()
    }],
    offers: [{
        id: '4090',
        model: 'RTX 4090',
        provider: 'Nexa Compute',
        vram: 24,
        gpus: 1,
        cpu: 16,
        ram: 64,
        storage: 250,
        price: 42000,
        reliability: 99.2,
        available: true,
        mode: 'Guaranteed',
        region: 'Tehran',
        owner: false
      },
      {
        id: 'a100',
        model: 'A100 SXM',
        provider: 'Tehran Research Cloud',
        vram: 80,
        gpus: 1,
        cpu: 32,
        ram: 128,
        storage: 500,
        price: 92000,
        reliability: 99.5,
        available: true,
        mode: 'Guaranteed',
        region: 'Tehran',
        owner: false
      },
      {
        id: '3090',
        model: 'RTX 3090',
        provider: 'Caspian Labs',
        vram: 24,
        gpus: 1,
        cpu: 12,
        ram: 48,
        storage: 150,
        price: 29000,
        reliability: 97.8,
        available: true,
        mode: 'Interruptible',
        region: 'Karaj',
        owner: false
      },
      {
        id: 'l40',
        model: 'L40S',
        provider: 'Nexa Compute',
        vram: 48,
        gpus: 1,
        cpu: 24,
        ram: 96,
        storage: 400,
        price: 68000,
        reliability: 99.1,
        available: true,
        mode: 'Guaranteed',
        region: 'Tehran',
        owner: false
      },
      {
        id: 'a6000',
        model: 'RTX A6000',
        provider: 'Caspian Labs',
        vram: 48,
        gpus: 1,
        cpu: 16,
        ram: 64,
        storage: 300,
        price: 53000,
        reliability: 98.5,
        available: true,
        mode: 'Interruptible',
        region: 'Karaj',
        owner: false
      },
      {
        id: 'dual',
        model: '2 × A100 SXM',
        provider: 'Tehran Research Cloud',
        vram: 160,
        gpus: 2,
        cpu: 48,
        ram: 256,
        storage: 1000,
        price: 172000,
        reliability: 99.5,
        available: false,
        mode: 'Guaranteed',
        region: 'Tehran',
        owner: false
      }
    ],
    rentals: [],
    agents: [],
    approvals: [],
    events: [{
      id: 'welcome',
      at: now(),
      message: 'Your demonstration workspace is ready.',
      type: 'system'
    }],
    receipts: [],
    adjustments: [],
    budget: 500000,
    org: 'Personal workspace',
    members: [{
      name: 'Demo researcher',
      role: 'Owner'
    }],
    theme: 'light',
    lang: 'en',
    support: []
  });
  class Store {
    constructor(storage) {
      this.storage = storage;
      try {
        const raw = JSON.parse(storage?.getItem(KEY));
        this.state = raw?.projects && raw?.offers ? raw : seed();
        this.state.adjustments ??= [];
      } catch {
        this.state = seed();
      }
    }
    save() {
      try {
        this.storage?.setItem(KEY, JSON.stringify(this.state));
      } catch {
        this.storageFailed = true;
      }
    }
    event(message, type = 'system') {
      this.state.events.unshift({
        id: id(),
        at: now(),
        message,
        type
      });
      this.save();
    }
    project(name, description, environment) {
      if (!name.trim()) throw Error('Project name is required.');
      const p = {
        id: id(),
        name: name.trim(),
        description,
        environment,
        files: [],
        jobs: [],
        created: now()
      };
      this.state.projects.unshift(p);
      this.event(`Project created: ${p.name}`);
      return p;
    }
    getProject(pid) {
      const p = this.state.projects.find(p => p.id === pid);
      if (!p) throw Error('Project unavailable.');
      return p;
    }
    file(pid, name, content, type = 'Code') {
      const p = this.getProject(pid);
      if (!name.trim()) throw Error('A file name is required.');
      if (content.length > 250000) throw Error('Demo files must be under 250 KB.');
      const existing = p.files.find(f => f.name === name);
      if (existing) Object.assign(existing, {
        content,
        type
      });
      else p.files.push({
        name,
        content,
        type
      });
      this.event(`Saved ${name} to ${p.name}`);
    }
    active(pid) {
      return this.state.rentals.find(r => r.pid === pid && ['Active', 'Scheduled', 'Provisioning'].includes(r.status));
    }
    overlaps(offerId, start, end, excluding) {
      return this.state.rentals.some(r => r.id !== excluding && r.offerId === offerId && ['Active', 'Scheduled', 'Provisioning'].includes(r.status) && r.start < end && r.end > start);
    }
    held() {
      return this.state.rentals.filter(r => ['Active', 'Scheduled', 'Provisioning'].includes(r.status)).reduce((sum, r) => sum + r.cost, 0);
    }
    netReceipt(receipt) {
      const refunded = this.state.adjustments.filter(a => a.receiptId === receipt.id && a.status === 'Approved').reduce((sum, a) => sum + a.amount, 0);
      const amount = Math.max(0, receipt.amount - refunded);
      const commission = receipt.amount ? Math.round(receipt.commission * amount / receipt.amount) : 0;
      return {
        amount,
        commission,
        refunded,
        providerNet: amount - commission
      };
    }
    spent() {
      return this.state.receipts.reduce((sum, r) => sum + this.netReceipt(r).amount, 0);
    }
    requestAdjustment(receiptId, amount, reason) {
      const receipt = this.state.receipts.find(r => r.id === receiptId);
      if (!receipt || !Number.isSafeInteger(amount) || amount <= 0 || !reason.trim()) throw Error('Enter a valid receipt, amount and reason.');
      const committed = this.state.adjustments.filter(a => a.receiptId === receiptId && a.status !== 'Denied').reduce((sum, a) => sum + a.amount, 0);
      if (amount > receipt.amount - committed) throw Error('Adjustment exceeds the remaining simulated receipt amount.');
      const adjustment = {
        id: id(),
        receiptId,
        amount,
        reason: reason.trim(),
        at: now(),
        status: 'Pending'
      };
      this.state.adjustments.unshift(adjustment);
      this.event(`Demo adjustment requested: ${amount} toman`, 'billing');
      return adjustment;
    }
    reviewAdjustment(adjustmentId, approve) {
      const a = this.state.adjustments.find(x => x.id === adjustmentId);
      if (!a || a.status !== 'Pending') throw Error('Adjustment is no longer pending.');
      a.status = approve ? 'Approved' : 'Denied';
      if (approve) {
        const receipt = this.state.receipts.find(r => r.id === a.receiptId);
        const rental = this.state.rentals.find(r => r.id === receipt.rentalId);
        const agent = this.state.agents.find(x => x.id === rental?.agentId);
        if (agent) agent.used = Math.max(0, agent.used - a.amount);
      }
      this.event(`Demo adjustment ${a.status.toLowerCase()}: ${a.amount} toman`, 'billing');
    }
    remaining() {
      return Math.max(0, this.state.budget - this.held() - this.spent());
    }
    quote(offer, hours) {
      const h = Number(hours);
      if (!Number.isFinite(h) || h < 0.25 || h > 168) throw Error('Choose a duration between 15 minutes and 7 days.');
      return Math.round(offer.price * h);
    }
    book({
      pid,
      offerId,
      hours,
      start = now(),
      agentId = null,
      approved = false
    }) {
      const p = this.getProject(pid),
        o = this.state.offers.find(x => x.id === offerId);
      if (!o?.available) throw Error('This offer is currently unavailable. Try another GPU.');
      if (o.blockStart && o.blockEnd && start < o.blockEnd && start + Number(hours) * 3600000 > o.blockStart) throw Error('Provider has reserved this window for internal use.');
      if (this.active(pid)) throw Error('This project already has a compute reservation.');
      const cost = this.quote(o, hours),
        end = start + Number(hours) * 3600000;
      if (!Number.isFinite(start) || start < now() - 60000) throw Error('Select a future start time.');
      if (this.overlaps(offerId, start, end)) throw Error('Capacity was reserved by another project. Choose another time or GPU.');
      if (cost > this.remaining()) throw Error('Organization budget would be exceeded.');
      if (agentId) {
        const a = this.agent(agentId, pid, 'allocate');
        if (cost > a.limit - a.used || a.mode === 'Approval' && !approved) {
          const request = {
            id: id(),
            agentId,
            pid,
            offerId,
            hours,
            start,
            cost,
            status: 'Pending'
          };
          this.state.approvals.unshift(request);
          this.event(`Approval required: ${a.name} requested ${o.model} for ${cost} toman`, 'agent');
          return {
            approval: request
          };
        }
        a.used += cost;
      }
      const r = {
        id: id(),
        pid,
        offerId,
        model: o.model,
        provider: o.provider,
        mode: o.mode,
        price: o.price,
        start,
        end,
        hours: Number(hours),
        cost,
        status: start > now() + 1000 ? 'Scheduled' : 'Provisioning',
        agentId,
        created: now()
      };
      this.state.rentals.unshift(r);
      this.event(`${r.model} reserved for ${p.name}`, 'compute');
      return {
        rental: r
      };
    }
    tick(at = now()) {
      let dirty = false;
      for (const r of this.state.rentals) {
        if (r.status === 'Scheduled' && at >= r.start) {
          r.status = 'Provisioning';
          dirty = true;
        }
        const readyAt = Math.max(r.start, r.created) + 1800;
        if (r.status === 'Provisioning' && at >= readyAt) {
          r.status = 'Active';
          r.started = readyAt;
          dirty = true;
        }
      }
      for (const p of this.state.projects)
        for (const j of p.jobs) {
          if (j.status !== 'Running') continue;
          const rental = this.state.rentals.find(r => r.id === j.rentalId) || this.active(p.id);
          const end = Math.min(at, rental?.end ?? at);
          const progress = Math.max(0, Math.min(100, Math.floor((end - j.started) / 100)));
          if (progress !== j.progress) {
            j.progress = progress;
            dirty = true;
          }
          if (progress >= 100) {
            j.status = j.fail ? 'Failed' : 'Completed';
            j.ended = j.started + 10000;
            j.logs.push(j.fail ? '[demo] Runtime error: CUDA out of memory' : '[demo] Experiment completed. Metrics and checkpoint saved.');
            if (!j.fail) {
              p.files.push({
                name: `${j.name.replace(/[^\w-]/g,'-')}-${j.id.slice(0,5)}-results.json`,
                type: 'Artifact',
                content: JSON.stringify({
                  illustrative: true,
                  accuracy: 0.91,
                  loss: 0.24,
                  epochs: 10
                }, null, 2)
              }, {
                name: `checkpoint-${j.id.slice(0,5)}.json`,
                type: 'Checkpoint',
                content: JSON.stringify({
                  illustrative: true,
                  epoch: 10,
                  environment: p.environment
                })
              });
            }
            this.event(`${j.name}: ${j.status}`, 'job');
          }
        }
      for (const r of this.state.rentals) {
        if (r.status === 'Active' && at >= r.end) {
          this.release(r.id, 'Ended', r.end);
          dirty = true;
        }
      }
      if (dirty) this.save();
      return dirty;
    }
    usage(r, at = now()) {
      const minutes = r.started ? Math.min(r.hours * 60, Math.max(1, Math.ceil((Math.min(at, r.end) - r.started) / 60000))) : 0;
      return {
        minutes,
        amount: Math.round(minutes * r.price / 60)
      };
    }
    release(rid, status = 'Released', at = now()) {
      const r = this.state.rentals.find(x => x.id === rid);
      if (!r || !['Active', 'Scheduled', 'Provisioning'].includes(r.status)) throw Error('Reservation is no longer active.');
      const {
        minutes,
        amount
      } = this.usage(r, at);
      r.status = status;
      r.ended = at;
      r.amount = amount;
      const p = this.getProject(r.pid);
      for (const j of p.jobs)
        if (j.status === 'Running') {
          j.status = 'Interrupted';
          j.logs.push('[demo] Compute detached. Saved project assets remain.');
        }
      this.state.receipts.unshift({
        id: id(),
        rentalId: rid,
        pid: r.pid,
        model: r.model,
        provider: r.provider,
        minutes,
        amount,
        commission: Math.round(amount * 0.1),
        date: at,
        status
      });
      if (r.agentId) {
        const a = this.state.agents.find(x => x.id === r.agentId);
        if (a) a.used = Math.max(0, a.used - r.cost + amount);
      }
      this.event(`${r.model}: ${status}. Project retained; metering stopped.`, 'compute');
      return r;
    }
    extend(rid, hours) {
      const r = this.state.rentals.find(x => x.id === rid);
      if (!r || r.status !== 'Active') throw Error('Only active rentals can be extended.');
      const o = this.state.offers.find(x => x.id === r.offerId),
        cost = this.quote(o, hours),
        end = r.end + Number(hours) * 3600000;
      if (!o.available || this.overlaps(o.id, r.end, end, r.id) || o.blockStart && o.blockEnd && r.end < o.blockEnd && end > o.blockStart) throw Error('Extension window is unavailable.');
      if (cost > this.remaining()) throw Error('Insufficient organization budget.');
      if (r.agentId) {
        const a = this.agent(r.agentId, r.pid, 'allocate');
        if (cost > a.limit - a.used) throw Error('Agent budget limit reached.');
        a.used += cost;
      }
      r.end = end;
      r.hours += Number(hours);
      r.cost += cost;
      this.event(`Extended ${r.model} by ${hours} hours`, 'compute');
    }
    run(pid, name, fail = false, agentId = null) {
      const p = this.getProject(pid),
        r = this.active(pid);
      if (r?.status !== 'Active') throw Error('Attach active compute before running.');
      if (agentId) this.agent(agentId, pid, 'execute');
      if (p.jobs.some(j => j.status === 'Running')) throw Error('A job is already running.');
      const j = {
        id: id(),
        rentalId: r.id,
        name: name.trim() || 'Experiment',
        status: 'Running',
        progress: 0,
        started: now(),
        fail,
        agentId,
        logs: ['[demo] Environment resolved', '[demo] Workload submitted to illustrative GPU', '[demo] Training started']
      };
      p.jobs.unshift(j);
      this.event(`Experiment submitted: ${j.name}`, 'job');
      return j;
    }
    cancelJob(pid, jid) {
      const j = this.getProject(pid).jobs.find(x => x.id === jid);
      if (!j || j.status !== 'Running') throw Error('Job is not running.');
      j.status = 'Cancelled';
      j.logs.push('[demo] Cancelled by researcher');
      this.event(`${j.name} cancelled`, 'job');
    }
    agent(aid, pid, scope) {
      const a = this.state.agents.find(x => x.id === aid);
      if (!a || a.status !== 'Active' || a.expiry <= now() || a.pid !== pid || !a.scopes.includes(scope)) throw Error('Agent operation denied: credential expired, revoked or lacks scope.');
      return a;
    }
    grant(name, pid, scopes, limit, days, mode) {
      this.getProject(pid);
      if (!name.trim() || !scopes.length || !Number.isFinite(limit) || limit < 0 || !Number.isFinite(days) || days < 1 || days > 90) throw Error('Invalid agent configuration.');
      const a = {
        id: id(),
        name,
        pid,
        scopes,
        limit,
        used: 0,
        expiry: now() + days * 86400000,
        mode,
        status: 'Active'
      };
      this.state.agents.unshift(a);
      this.event(`${name} granted ${scopes.join(', ')} access`, 'agent');
      return a;
    }
    revoke(aid) {
      const a = this.state.agents.find(x => x.id === aid);
      if (!a) throw Error('Unknown agent.');
      a.status = 'Revoked';
      for (const p of this.state.approvals)
        if (p.agentId === aid && p.status === 'Pending') p.status = 'Denied';
      for (const r of this.state.rentals)
        if (r.agentId === aid && ['Active', 'Scheduled', 'Provisioning'].includes(r.status)) this.release(r.id, 'Revoked');
      this.event(`${a.name} access revoked`, 'agent');
    }
    approve(aid, allow) {
      const q = this.state.approvals.find(x => x.id === aid);
      if (!q || q.status !== 'Pending') throw Error('Request no longer pending.');
      if (!allow) {
        q.status = 'Denied';
        this.event('Agent request denied', 'agent');
        return;
      }
      const a = this.agent(q.agentId, q.pid, 'allocate');
      const offer = this.state.offers.find(o => o.id === q.offerId);
      if (!offer?.available || this.quote(offer, q.hours) !== q.cost) throw Error('Offer terms changed. Deny this request and ask the agent to submit a new quote.');
      const oldLimit = a.limit;
      a.limit = Math.max(a.limit, a.used + q.cost);
      try {
        const result = this.book({
          ...q,
          approved: true,
          start: Math.max(now(), q.start)
        });
        if (!result.rental) throw Error('Approval did not create reservation.');
        q.status = 'Approved';
        this.event('Agent request approved', 'agent');
      } catch (e) {
        a.limit = oldLimit;
        this.save();
        throw e;
      }
    }
    publish(data) {
      if (!data.model.trim() || !data.provider.trim() || !['price', 'vram', 'gpus', 'cpu', 'ram', 'storage'].every(k => Number.isFinite(data[k]) && data[k] > 0)) throw Error('Enter valid hardware and price.');
      const o = {
        ...data,
        id: id(),
        available: true,
        owner: true,
        reliability: null
      };
      this.state.offers.unshift(o);
      this.event(`${o.model} published in demo inventory`, 'provider');
      return o;
    }
    availability(oid, available, blockStart, blockEnd) {
      const o = this.state.offers.find(x => x.id === oid && x.owner);
      if (!o) throw Error('Hardware is not authorized.');
      const hasWindow = blockStart != null || blockEnd != null;
      if (hasWindow && (!Number.isFinite(blockStart) || !Number.isFinite(blockEnd) || blockEnd <= blockStart)) throw Error('Choose both valid start and end times for internal use, or clear the window.');
      if (blockStart && this.overlaps(oid, blockStart, blockEnd)) throw Error('Existing rental is protected. Select a different internal-use window.');
      o.available = available;
      o.blockStart = blockStart;
      o.blockEnd = blockEnd;
      this.event(`${o.model} availability updated`, 'provider');
    }
    interrupt(rid) {
      const r = this.state.rentals.find(x => x.id === rid);
      if (!r || r.mode !== 'Interruptible') throw Error('Guaranteed rentals cannot be interrupted.');
      return this.release(rid, 'Interrupted');
    }
    reset() {
      this.state = seed();
      this.save();
    }
  }
  root.Tavanex = {
    Store,
    seed,
    id,
    now
  };
})(typeof window === 'undefined' ? globalThis : window);
