let runtime;
async function initialize(local) {
  if (!runtime) {
    runtime = (async () => {
      const base = local ? new URL("../.runtime/package/", self.location.href).href :
        "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
      importScripts(base + "pyodide.js");
      const python = await loadPyodide({indexURL: base});
      if (python.version !== "0.27.7") throw new Error("Unexpected Pyodide version.");
      let engine = self.LT_TRACE_PY;
      if (engine === undefined) {
        const response = await fetch(new URL("./trace.py", self.location.href));
        if (!response.ok) throw new Error("Could not load the trace engine.");
        engine = await response.text();
      }
      await python.runPythonAsync(engine);
      return python;
    })();
  }
  return runtime;
}
self.onmessage = async ({data}) => {
  try {
    const python = await initialize(Boolean(data.local));
    if (data.type === "init") {
      self.postMessage({type: "ready", version: python.version});
      return;
    }
    python.globals.set("_lt_request", JSON.stringify(data.request));
    try {
      const call = data.type === "evaluate" ? "evaluate_request(_lt_request)" : "run_request(_lt_request)";
      self.postMessage({type: "result", result: JSON.parse(python.runPython(call))});
    } finally { python.globals.delete("_lt_request"); }
  } catch (error) { self.postMessage({type: "error", message: String(error.message || error)}); }
};

