const API = "http://localhost:4000"; // backend SSE
let es = null;

const $ts = document.getElementById("ts");
const $load1 = document.getElementById("load1");
const $mem = document.getElementById("mem");
const $rand = document.getElementById("rand");
const $log = document.getElementById("log");
const $status = document.getElementById("status");
const $start = document.getElementById("start");
const $stop = document.getElementById("stop");

function setStatus(txt, ok=false) {
  $status.textContent = txt;
  $status.style.color = ok ? "#16a34a" : "#dc2626";
}

function connect() {
  if (es) return;
  setStatus("Conectando...");
  es = new EventSource(`${API}/events`);
  es.onopen = () => {
    setStatus("Conectado", true);
    $start.disabled = true;
    $stop.disabled = false;
  };
  es.onerror = () => {
    setStatus("Desconectado");
    $start.disabled = false;
    $stop.disabled = true;
    es?.close();
    es = null;
  };
  es.onmessage = (e) => {
    try {
      const d = JSON.parse(e.data);
      $ts.textContent = d.ts;
      $load1.textContent = (d.load1 ?? 0).toFixed(2);
      $mem.textContent = `${d.memFreeMB} / ${d.memTotalMB}`;
      $rand.textContent = (d.random ?? 0).toFixed(5);
      const li = document.createElement("li");
      li.textContent = `${d.ts}  |  load1=${d.load1?.toFixed(2)}  memFree=${d.memFreeMB}MB  rand=${d.random?.toFixed(5)}`;
      $log.prepend(li);
      while ($log.children.length > 50) $log.removeChild($log.lastChild);
    } catch {}
  };
}

function disconnect() {
  es?.close();
  es = null;
  setStatus("Desconectado");
  $start.disabled = false;
  $stop.disabled = true;
}

$start.onclick = connect;
$stop.onclick = disconnect;
setStatus("Desconectado");
