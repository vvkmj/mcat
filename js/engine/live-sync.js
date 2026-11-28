window.LiveSync = (function () {
  const DEFAULT_ROOM = 'vvkmj-preeti-cat-2026-sprint';
  const BROKERS = [
    'wss://broker.emqx.io:8084/mqtt',
    'wss://broker.hivemq.com:8884/mqtt'
  ];

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  let ws = null;
  let brokerIdx = 0;
  let connected = false;
  let pingTimer = null;
  let reconnectTimer = null;
  let bc = null;
  let room = DEFAULT_ROOM;
  let watchMode = false;
  let pendingPublish = null;
  let latestRemoteSnapshot = null;
  let onRemoteUpdateCb = null;
  let onStatusChangeCb = null;
  let statusText = 'Connecting...';

  function encodeRemainingLength(len) {
    const out = [];
    let x = len;
    do {
      let byte = x % 128;
      x = Math.floor(x / 128);
      if (x > 0) byte |= 128;
      out.push(byte);
    } while (x > 0);
    return new Uint8Array(out);
  }

  function decodeRemainingLength(buf, offset) {
    let multiplier = 1;
    let value = 0;
    let idx = offset;
    let byte = 0;
    do {
      if (idx >= buf.length) return null;
      byte = buf[idx++];
      value += (byte & 127) * multiplier;
      multiplier *= 128;
      if (multiplier > 128 * 128 * 128 * 128) return null;
    } while ((byte & 128) !== 0);
    return { value, nextOffset: idx };
  }

  function concatBytes(arrays) {
    const total = arrays.reduce((s, a) => s + a.length, 0);
    const res = new Uint8Array(total);
    let pos = 0;
    for (const a of arrays) {
      res.set(a, pos);
      pos += a.length;
    }
    return res;
  }

  function encodeMqttString(str) {
    const bytes = encoder.encode(str);
    const lenBuf = new Uint8Array([(bytes.length >> 8) & 0xff, bytes.length & 0xff]);
    return concatBytes([lenBuf, bytes]);
  }

  function buildPacket(headerByte, bodyBytes) {
    const lenBytes = encodeRemainingLength(bodyBytes.length);
    return concatBytes([new Uint8Array([headerByte]), lenBytes, bodyBytes]);
  }

  function topicName() {
    return `preeti/cat2026/${room}/progress`;
  }

  function setStatus(next) {
    statusText = next;
    if (onStatusChangeCb) onStatusChangeCb(statusText, connected);
  }

  function sendConnect() {
    const clientId = `pcat_${Math.random().toString(36).slice(2, 10)}`;
    const varHeader = new Uint8Array([0, 4, 77, 81, 84, 84, 4, 2, 0, 60]); // MQTT 3.1.1, clean session, keepalive 60s
    const payload = encodeMqttString(clientId);
    ws.send(buildPacket(0x10, concatBytes([varHeader, payload])));
  }

  function sendSubscribe() {
    const pktId = new Uint8Array([0x00, 0x01]);
    const topicBytes = encodeMqttString(topicName());
    const qos = new Uint8Array([0x00]);
    ws.send(buildPacket(0x82, concatBytes([pktId, topicBytes, qos])));
  }

  function sendPublish(payloadObj) {
    if (!ws || ws.readyState !== WebSocket.OPEN || !connected) {
      pendingPublish = payloadObj;
      return;
    }
    const json = JSON.stringify(payloadObj);
    const topicBytes = encodeMqttString(topicName());
    const msgBytes = encoder.encode(json);
    // 0x31 = PUBLISH QoS 0 with RETAIN = 1
    ws.send(buildPacket(0x31, concatBytes([topicBytes, msgBytes])));
  }

  function handleIncomingPacket(buf) {
    let offset = 0;
    while (offset < buf.length) {
      const header = buf[offset];
      const pktType = header >> 4;
      const rem = decodeRemainingLength(buf, offset + 1);
      if (!rem) break;
      const pktEnd = rem.nextOffset + rem.value;
      if (pktEnd > buf.length) break;

      if (pktType === 2) {
        // CONNACK
        const returnCode = buf[rem.nextOffset + 1];
        if (returnCode === 0) {
          connected = true;
          setStatus('Live sync active');
          sendSubscribe();
          if (pendingPublish && !watchMode) {
            const p = pendingPublish;
            pendingPublish = null;
            sendPublish(p);
          }
          clearInterval(pingTimer);
          pingTimer = setInterval(() => {
            if (ws && ws.readyState === WebSocket.OPEN) {
              ws.send(new Uint8Array([0xc0, 0x00]));
            }
          }, 35000);
        }
      } else if (pktType === 3) {
        // PUBLISH
        const qos = (header >> 1) & 0x03;
        let p = rem.nextOffset;
        const tLen = (buf[p] << 8) | buf[p + 1];
        p += 2 + tLen;
        if (qos > 0) p += 2; // Packet ID for QoS 1/2
        const msgStr = decoder.decode(buf.subarray(p, pktEnd));
        try {
          const parsed = JSON.parse(msgStr);
          if (parsed && typeof parsed.totalRevised === 'number') {
            if (!latestRemoteSnapshot || parsed.updatedAt >= latestRemoteSnapshot.updatedAt || parsed.reset) {
              latestRemoteSnapshot = parsed;
              if (onRemoteUpdateCb) onRemoteUpdateCb(parsed);
            }
          }
        } catch {}
      }
      offset = pktEnd;
    }
  }

  function connect() {
    if (typeof WebSocket === 'undefined') {
      setStatus('Local only');
      return;
    }
    try {
      if (ws) {
        try { ws.close(); } catch {}
      }
      const url = BROKERS[brokerIdx % BROKERS.length];
      setStatus('Connecting...');
      ws = new WebSocket(url, 'mqtt');
      ws.binaryType = 'arraybuffer';

      ws.addEventListener('open', () => {
        sendConnect();
      });

      ws.addEventListener('message', (ev) => {
        if (ev.data instanceof ArrayBuffer) {
          handleIncomingPacket(new Uint8Array(ev.data));
        } else if (ev.data && ev.data.arrayBuffer) {
          ev.data.arrayBuffer().then(ab => handleIncomingPacket(new Uint8Array(ab)));
        }
      });

      ws.addEventListener('close', () => {
        connected = false;
        clearInterval(pingTimer);
        setStatus('Reconnecting...');
        brokerIdx += 1;
        clearTimeout(reconnectTimer);
        reconnectTimer = setTimeout(connect, 4000);
      });

      ws.addEventListener('error', () => {
        connected = false;
        setStatus('Local backup');
      });
    } catch {
      setStatus('Local backup');
    }
  }

  function init({ roomCode, isWatch, onRemoteUpdate, onStatusChange }) {
    room = (roomCode || DEFAULT_ROOM).replace(/[^a-zA-Z0-9_-]/g, '');
    watchMode = Boolean(isWatch);
    onRemoteUpdateCb = onRemoteUpdate || null;
    onStatusChangeCb = onStatusChange || null;

    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel(`preeti_cat_live_${room}`);
      bc.addEventListener('message', (ev) => {
        const parsed = ev.data;
        if (parsed && typeof parsed.totalRevised === 'number') {
          latestRemoteSnapshot = parsed;
          if (onRemoteUpdateCb) onRemoteUpdateCb(parsed);
        }
      });
    }

    connect();
  }

  function publish(snapshot) {
    if (watchMode) return;
    latestRemoteSnapshot = snapshot;
    if (bc) {
      try { bc.postMessage(snapshot); } catch {}
    }
    sendPublish(snapshot);
  }

  function setWatchMode(val) {
    watchMode = Boolean(val);
  }

  function getWatchMode() {
    return watchMode;
  }

  function getRoom() {
    return room;
  }

  function getStatus() {
    return { text: statusText, connected };
  }

  function getLatestRemote() {
    return latestRemoteSnapshot;
  }

  return {
    DEFAULT_ROOM,
    init,
    publish,
    setWatchMode,
    getWatchMode,
    getRoom,
    getStatus,
    getLatestRemote
  };
})();
