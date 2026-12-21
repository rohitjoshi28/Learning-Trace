export class TraceClient {
  constructor({local = false, timeout = 5000, onState = () => {}} = {}) {
    this.local = local;
    this.timeout = timeout;
    this.onState = onState;
    this.worker = null;
    this.pending = null;
    this.ready = null;
  }
  stop(reason = "Execution stopped.") {
    this.worker?.terminate();
    this.worker = null;
    this.ready = null;
    if (this.pending) {
      clearTimeout(this.pending.timer);
      this.pending.reject(new Error(reason));
      this.pending = null;
    }
    this.onState("idle");
  }
  request(message, timeout) {
    if (this.pending) return Promise.reject(new Error("Python is already busy."));
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => this.stop("Python timed out. Run again to start a fresh worker."), timeout);
      this.pending = {resolve, reject, timer};
      this.worker.postMessage({...message, local: this.local});
    });
  }
  initialize() {
    if (this.ready) return this.ready;
    this.onState("loading");
    // file:// pages cannot start a worker from a file, so standalone/data.js supplies the worker source.
    this.worker = window.LT_STANDALONE?.workerSource ?
      new Worker(URL.createObjectURL(new Blob([window.LT_STANDALONE.workerSource], {type: "text/javascript"}))) :
      new Worker(new URL("./worker.js", import.meta.url));
    this.worker.onmessage = ({data}) => {
      if (data.type === "error") { this.stop(data.message); return; }
      const pending = this.pending;
      if (!pending) return;
      clearTimeout(pending.timer);
      this.pending = null;
      pending.resolve(data);
    };
    this.worker.onerror = event => this.stop(event.message || "Python worker could not start.");
    this.ready = this.request({type: "init"}, 90000).then(() => {
      this.onState("ready");
      return true;
    }).catch(error => { this.stop(); throw error; });
    return this.ready;
  }
  async run(code, input = "") {
    await this.initialize();
    this.onState("running");
    try { return (await this.request({type: "run", request: {code, input}}, this.timeout)).result; }
    finally { if (this.worker) this.onState("ready"); }
  }
  async evaluate(code, cases, rules = {}) {
    await this.initialize();
    this.onState("running");
    try { return (await this.request({type: "evaluate", request: {code, cases, rules}}, this.timeout)).result; }
    finally { if (this.worker) this.onState("ready"); }
  }
}

