// A common wall-clock slot works even in separate browser profiles. The
// optional channel only accelerates a slot already selected on both screens.
const waitLabels = [document.querySelector('#waitCenter h2'), $('syncHint'), $('syncInfo')];
const midnightLabels = waitLabels.map(el => el.textContent);
let pairChannel = null, pairTimer, beforePairMuted, quietScreen;
const slotLabel = ms => new Date(ms).toTimeString().slice(0, 8);

$('dual').onclick = () => {
  const slot = $('slot');
  slot.length = 0;
  const first = Math.ceil((Date.now() + 5000) / 15000) * 15000;
  for (let i = 0; i < 6; i++) {
    const at = first + i * 15000;
    slot.add(new Option(slotLabel(at), String(at)));
  }
  slot.selectedIndex = 1;
  popup($('pair'));
};
$('cancelPair').onclick = () => dismiss($('pair'));
$('slot').onchange = () => {
  $('pairTip').textContent = '两屏按各自系统时钟播放，请确认时间一致。';
};

function closeChannel() {
  clearInterval(pairTimer);
  if (pairChannel) pairChannel.close();
  pairChannel = null;
  $('together').hidden = true;
}
function leavePair() {
  if (!dualAt) return;
  closeChannel();
  dualAt = 0;
  waitLabels.forEach((el, i) => el.textContent = midnightLabels[i]);
  music.muted = beforePairMuted;
  volume();
}
function connectSlot() {
  try {
    pairChannel = new BroadcastChannel('sunward:' + location.pathname + ':' + dualAt);
  } catch { return; }
  const channel = pairChannel;
  let lastPeer = 0;
  function accelerate(at) {
    dualAt = at;
    waitSecond = -1;
    waitLabels[1].textContent = '即将同步播放';
    closeChannel();
  }
  function launch() {
    if (dualAt - Date.now() < 1500 || Date.now() - lastPeer > 2600) return;
    if (quietScreen) channel.postMessage({ quietScreen, request: true });
    else {
      const at = Date.now() + 1200;
      channel.postMessage({ quietScreen, at });
      accelerate(at);
    }
  }
  $('together').onclick = launch;
  channel.onmessage = ({ data }) => {
    if (pairChannel !== channel || mode !== 'waiting' || !data || data.quietScreen !== !quietScreen) return;
    lastPeer = Date.now();
    if (quietScreen && Number.isSafeInteger(data.at) && Math.abs(data.at - lastPeer) < 1500 && data.at < dualAt)
      accelerate(data.at);
    else if (!quietScreen && data.request) launch();
  };
  function heartbeat() {
    if (mode !== 'waiting') return closeChannel();
    $('together').hidden = Date.now() - lastPeer > 2600 || dualAt - Date.now() < 1500;
    channel.postMessage({ quietScreen });
  }
  heartbeat();
  pairTimer = setInterval(heartbeat, 650);
}

function armPair(quiet) {
  const at = Number($('slot').value);
  if (at <= Date.now()) {
    $('pairTip').textContent = '这个时间已过，请选择稍晚的时间。';
    if (Number($('slot').lastElementChild.value) <= Date.now()) {
      dismiss($('pair'));
      $('dual').click();
    }
    return;
  }
  dismiss($('pair'));
  dualAt = at;
  beforePairMuted = music.muted;
  music.muted = quietScreen = quiet;
  volume();
  waitLabels[0].textContent = '双屏同播 · ' + (quiet ? '本屏静音' : '本屏有声');
  waitLabels[1].textContent = slotLabel(at) + ' 起播';
  waitLabels[2].textContent = '请在另一屏选择相同时间，保持两个页面在前台';
  beginWait();
  connectSlot();
}
$('audible').onclick = () => armPair(false);
$('silent').onclick = () => armPair(true);
$('solo').onclick = () => {
  if (!dualAt || mode !== 'movie') return;
  const muted = music.muted;
  leavePair();
  music.muted = muted;
  volume();
  synced = false;
  epoch = performance.now() - t * 1000;
  controls();
  reveal();
};
