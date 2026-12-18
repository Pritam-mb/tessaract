import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { realms } from './eventData';

/** Parses QR JSON generated on participant ticket passes or raw TSR ticket strings. */
export function parseTicketQrPayload(rawValue) {
  const raw = String(rawValue || '').trim();
  if (!raw) return { ticketCode: '', raw: '' };

  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      const code = String(parsed.ticket || parsed.ticket_code || parsed.ticketCode || '')
        .trim()
        .toUpperCase();
      if (code) {
        return {
          ticketCode: code,
          eventHint: String(parsed.event || '').trim(),
          nameHint: String(parsed.name || '').trim(),
          raw,
        };
      }
    }
  } catch {
    // Plain string QR or manually typed ticket ID
  }

  const codeMatch = raw.toUpperCase().match(/TSR-[A-Z0-9]+-[A-Z0-9]+/);
  return {
    ticketCode: codeMatch ? codeMatch[0] : raw.toUpperCase(),
    raw,
  };
}

function playBeep(kind) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (kind === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(760, ctx.currentTime);
      osc.frequency.setValueAtTime(1040, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } else if (kind === 'warn') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.setValueAtTime(160, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.start();
      osc.stop(ctx.currentTime + 0.31);
    }
    setTimeout(() => ctx.close().catch(() => {}), 450);
  } catch {
    // Ignore audio context restriction errors
  }
}

export default function DeskQrScanner({ rows, onCheckIn, busyId }) {
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [cameras, setCameras] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [selectedEventGate, setSelectedEventGate] = useState('');
  const [autoCheckIn, setAutoCheckIn] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [recentScans, setRecentScans] = useState([]);
  const [processingScan, setProcessingScan] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const lastDecodeRef = useRef({ text: '', at: 0 });
  const processingRef = useRef(false);

  const rowsRef = useRef(rows);
  rowsRef.current = rows;
  const eventGateRef = useRef(selectedEventGate);
  eventGateRef.current = selectedEventGate;
  const autoCheckInRef = useRef(autoCheckIn);
  autoCheckInRef.current = autoCheckIn;
  const onCheckInRef = useRef(onCheckIn);
  onCheckInRef.current = onCheckIn;

  const eventOptions = useMemo(() => {
    const names = new Set();
    realms.forEach((realm) => {
      realm.events.forEach((ev) => names.add(ev[0]));
    });
    rows.forEach((r) => {
      if (r.event_name) names.add(r.event_name);
    });
    return [...names];
  }, [rows]);

  const recordLog = useCallback((entry) => {
    setRecentScans((prev) => [{ ...entry, time: new Date().toLocaleTimeString() }, ...prev].slice(0, 6));
  }, []);

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const executeCheckIn = useCallback(
    async (reg, ticketCodeOverride) => {
      if (!onCheckInRef.current) return;
      setProcessingScan(true);
      processingRef.current = true;
      try {
        const res = await onCheckInRef.current(reg, eventGateRef.current, ticketCodeOverride);
        const latestReg = res.registration || reg;
        if (res.ok) {
          playBeep('success');
          setScanResult({
            state: 'checked_in_now',
            title: 'CHECKED IN — ENTRY GRANTED',
            message: `${latestReg?.participant_name || 'Participant'} is checked in for ${latestReg?.event_name || 'event'}. Re-entry is now locked.`,
            registration: latestReg,
            ticketCode: latestReg?.ticket_code || ticketCodeOverride,
          });
          recordLog({
            status: 'granted',
            ticketCode: latestReg?.ticket_code || ticketCodeOverride,
            name: latestReg?.participant_name || 'Participant',
            event: latestReg?.event_name || '',
            note: 'Checked in',
          });
        } else {
          playBeep('error');
          setScanResult({
            state: res.alreadyCheckedIn ? 'duplicate' : 'denied',
            title: res.alreadyCheckedIn
              ? 'ALREADY CHECKED IN — ENTRY BLOCKED'
              : res.wrongEvent
                ? 'WRONG EVENT GATE'
                : 'CHECK-IN DENIED',
            message: res.message || 'Unable to check in this ticket.',
            registration: latestReg,
            ticketCode: latestReg?.ticket_code || ticketCodeOverride,
          });
          recordLog({
            status: 'blocked',
            ticketCode: latestReg?.ticket_code || ticketCodeOverride,
            name: latestReg?.participant_name || 'Unknown',
            event: latestReg?.event_name || '',
            note: res.alreadyCheckedIn ? 'Duplicate blocked' : 'Denied',
          });
        }
      } finally {
        setProcessingScan(false);
        processingRef.current = false;
      }
    },
    [recordLog]
  );

  const handleDecodedRaw = useCallback(
    async (rawText) => {
      const parsed = parseTicketQrPayload(rawText);
      const code = parsed.ticketCode;
      if (!code) {
        playBeep('error');
        setScanResult({
          state: 'denied',
          title: 'UNREADABLE TICKET CODE',
          message: 'Scanned QR does not contain a valid Tesseract ticket ID.',
          ticketCode: rawText,
        });
        return;
      }

      const gate = eventGateRef.current;
      const match = rowsRef.current.find(
        (r) => String(r.ticket_code || '').trim().toUpperCase() === code
      );

      if (!match) {
        // Fallback: ask backend directly in case queue has not refreshed yet
        if (autoCheckInRef.current) {
          await executeCheckIn(null, code);
          return;
        }
        playBeep('error');
        setScanResult({
          state: 'denied',
          title: 'TICKET NOT FOUND',
          message: `No registration with ticket ${code} found in current queue. Click Refresh Queue or try checking in directly.`,
          ticketCode: code,
          canServerVerify: true,
        });
        recordLog({
          status: 'blocked',
          ticketCode: code,
          name: parsed.nameHint || 'Unknown',
          event: parsed.eventHint || '',
          note: 'Not in local list',
        });
        return;
      }

      if (match.status !== 'confirmed') {
        playBeep('error');
        setScanResult({
          state: 'denied',
          title: `PAYMENT NOT VERIFIED (${String(match.status).toUpperCase()})`,
          message: `Entry denied. Ticket status is ${match.status}.`,
          registration: match,
          ticketCode: code,
        });
        recordLog({
          status: 'blocked',
          ticketCode: code,
          name: match.participant_name,
          event: match.event_name,
          note: `Status: ${match.status}`,
        });
        return;
      }

      if (gate && gate.toLowerCase() !== String(match.event_name || '').trim().toLowerCase()) {
        playBeep('error');
        setScanResult({
          state: 'denied',
          title: 'WRONG EVENT GATE',
          message: `This pass is for "${match.event_name}", not "${gate}". Entry denied at this desk.`,
          registration: match,
          ticketCode: code,
        });
        recordLog({
          status: 'blocked',
          ticketCode: code,
          name: match.participant_name,
          event: match.event_name,
          note: `Wrong gate (${gate})`,
        });
        return;
      }

      if (match.checked_in_at) {
        playBeep('error');
        setScanResult({
          state: 'duplicate',
          title: 'ALREADY CHECKED IN — SECOND ENTRY BLOCKED',
          message: `Checked in earlier at ${new Date(match.checked_in_at).toLocaleString()} by ${match.checked_in_by || 'organizer'}.`,
          registration: match,
          ticketCode: code,
        });
        recordLog({
          status: 'blocked',
          ticketCode: code,
          name: match.participant_name,
          event: match.event_name,
          note: 'Duplicate entry blocked',
        });
        return;
      }

      if (autoCheckInRef.current) {
        await executeCheckIn(match, code);
        return;
      }

      playBeep('warn');
      setScanResult({
        state: 'ready',
        title: 'VALID CONFIRMED PASS — READY FOR CHECK-IN',
        message: 'Confirm entry below to mark this pass as used and block any second entry.',
        registration: match,
        ticketCode: code,
      });
    },
    [executeCheckIn, recordLog]
  );

  const scanFrame = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !streamRef.current) return;

    if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0 && !processingRef.current) {
      const targetWidth = Math.min(video.videoWidth, 720);
      const scale = targetWidth / video.videoWidth;
      const targetHeight = Math.round(video.videoHeight * scale);
      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
      }
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(video, 0, 0, targetWidth, targetHeight);
        const imageData = ctx.getImageData(0, 0, targetWidth, targetHeight);
        const decoded = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'attemptBoth',
        });
        if (decoded?.data) {
          const now = Date.now();
          const prev = lastDecodeRef.current;
          lastDecodeRef.current = { text: decoded.data, at: now };
          if (decoded.data !== prev.text) {
            handleDecodedRaw(decoded.data);
          }
        } else if (Date.now() - lastDecodeRef.current.at > 1000) {
          lastDecodeRef.current = { text: '', at: 0 };
        }
      }
    }

    rafRef.current = requestAnimationFrame(scanFrame);
  }, [handleDecodedRaw]);

  const startCamera = useCallback(
    async (deviceIdOverride) => {
      setCameraError('');
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Camera API unavailable here. Use HTTPS/localhost or upload a QR image below.');
        return;
      }

      stopCamera();
      try {
        const devId = deviceIdOverride ?? selectedDeviceId;
        const constraints = devId
          ? { video: { deviceId: { exact: devId }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }
          : { video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setCameraActive(true);

        const allDevices = await navigator.mediaDevices.enumerateDevices().catch(() => []);
        const videoInputs = allDevices.filter((d) => d.kind === 'videoinput');
        setCameras(videoInputs);
        const activeTrack = stream.getVideoTracks()[0];
        const activeId = activeTrack?.getSettings?.()?.deviceId;
        if (activeId && !devId) {
          setSelectedDeviceId(activeId);
        }

        rafRef.current = requestAnimationFrame(scanFrame);
      } catch (err) {
        stopCamera();
        setCameraError(
          err?.name === 'NotAllowedError'
            ? 'Camera permission denied. Allow camera access in browser settings, or upload a QR photo.'
            : err?.message || 'Could not start camera scanner.'
        );
      }
    },
    [scanFrame, selectedDeviceId, stopCamera]
  );

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCameraError('');
    try {
      const img = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = reject;
          el.src = reader.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const canvas = document.createElement('canvas');
      const maxDim = 1200;
      const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
      canvas.width = Math.max(1, Math.round(img.width * ratio));
      canvas.height = Math.max(1, Math.round(img.height * ratio));
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const decoded = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'attemptBoth',
      });

      if (!decoded?.data) {
        playBeep('error');
        setScanResult({
          state: 'denied',
          title: 'NO QR CODE DETECTED',
          message: 'Could not read a QR code from that image. Try zooming closer or entering the Ticket ID manually.',
        });
        return;
      }

      await handleDecodedRaw(decoded.data);
    } catch {
      setCameraError('Could not decode that image file.');
    }
  }

  function handleManualVerify(e) {
    e.preventDefault();
    if (!manualCode.trim()) return;
    lastDecodeRef.current = { text: manualCode.trim(), at: Date.now() };
    handleDecodedRaw(manualCode.trim());
  }

  // Keep visible scanResult synchronized when rows update (e.g., checked in from queue card below)
  const syncedReg = scanResult?.registration
    ? rows.find((r) => r.id === scanResult.registration.id) || scanResult.registration
    : null;

  return (
    <section className="desk-scanner-panel" aria-label="Venue QR scanner and participant check-in">
      <div className="desk-scanner-head">
        <div>
          <p className="portal-eyebrow">EVENT DAY DESK // ENTRY CONTROL</p>
          <h2>QR TICKET SCANNER &amp; <em>SINGLE-ENTRY CHECK-IN</em></h2>
        </div>
        <div className="desk-gate-controls">
          <label className="desk-gate-select">
            <span>EVENT DESK GATE</span>
            <select
              value={selectedEventGate}
              onChange={(e) => setSelectedEventGate(e.target.value)}
            >
              <option value="">All Events (Any Confirmed Pass)</option>
              {eventOptions.map((ev) => (
                <option key={ev} value={ev}>
                  {ev}
                </option>
              ))}
            </select>
          </label>
          <label className="desk-autocheck-toggle">
            <input
              type="checkbox"
              checked={autoCheckIn}
              onChange={(e) => setAutoCheckIn(e.target.checked)}
            />
            <span>Auto Check-In on valid scan</span>
          </label>
        </div>
      </div>

      <div className="desk-scanner-grid">
        <div className="desk-camera-col">
          <div className={`scanner-viewport ${cameraActive ? 'is-live' : ''}`}>
            <video ref={videoRef} playsInline muted aria-label="QR scanner camera feed" />
            <canvas ref={canvasRef} className="scanner-hidden-canvas" aria-hidden="true" />
            {!cameraActive && (
              <div className="scanner-standby">
                <span>QR SCANNER STANDBY</span>
                <p>Start camera to scan participant ticket QRs at the event gate</p>
              </div>
            )}
            <div className="scanner-reticle" aria-hidden="true">
              <i className="reticle-corner tl" />
              <i className="reticle-corner tr" />
              <i className="reticle-corner bl" />
              <i className="reticle-corner br" />
              {cameraActive && <span className="scanner-beam" />}
            </div>
          </div>

          <div className="scanner-btn-row">
            {cameraActive ? (
              <button type="button" className="portal-danger-btn" onClick={stopCamera}>
                STOP CAMERA
              </button>
            ) : (
              <button type="button" className="portal-primary-btn small" onClick={() => startCamera()}>
                START CAMERA SCANNER
              </button>
            )}

            <label className="portal-secondary-btn scanner-upload-btn">
              SCAN QR IMAGE
              <input type="file" accept="image/*" onChange={handleImageUpload} hidden />
            </label>

            {cameras.length > 1 && (
              <select
                aria-label="Choose camera"
                className="scanner-camera-select"
                value={selectedDeviceId}
                onChange={(e) => {
                  const id = e.target.value;
                  setSelectedDeviceId(id);
                  if (cameraActive) startCamera(id);
                }}
              >
                {cameras.map((cam, idx) => (
                  <option key={cam.deviceId || idx} value={cam.deviceId}>
                    {cam.label || `Camera ${idx + 1}`}
                  </option>
                ))}
              </select>
            )}
          </div>

          {cameraError && <p className="portal-alert warn">{cameraError}</p>}

          <form className="manual-ticket-form" onSubmit={handleManualVerify}>
            <input
              type="text"
              placeholder="Or enter / scan Ticket ID (e.g. TSR-26-A1B2C3)..."
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
            />
            <button type="submit" className="portal-secondary-btn">
              VERIFY CODE
            </button>
          </form>
        </div>

        <div className="desk-verdict-col">
          {!scanResult ? (
            <div className="scan-verdict-empty">
              <span>READY AT REGISTRATION DESK</span>
              <h3>Scan a participant&apos;s QR code or verify by Ticket ID</h3>
              <p>
                Participants show their QR pass from <strong>My Tickets</strong>. Checking someone in marks their pass as used so they cannot enter the same event a second time. You can also search by name in the queue below.
              </p>
            </div>
          ) : (
            <div className={`scan-verdict-card state-${scanResult.state}`}>
              <div className="scan-verdict-badge">{scanResult.title}</div>
              <p className="scan-verdict-msg">{scanResult.message}</p>

              {syncedReg && (
                <div className="scan-verdict-details">
                  <div><span>PARTICIPANT</span><strong>{syncedReg.participant_name}</strong></div>
                  <div><span>EVENT</span><strong>{syncedReg.event_name} ({syncedReg.tier_label})</strong></div>
                  <div><span>TICKET CODE</span><strong>{syncedReg.ticket_code || scanResult.ticketCode}</strong></div>
                  <div><span>COLLEGE</span><strong>{syncedReg.college}</strong></div>
                  <div><span>PHONE</span><strong>{syncedReg.phone}</strong></div>
                  {syncedReg.team_name && <div><span>TEAM</span><strong>{syncedReg.team_name}</strong></div>}
                  <div>
                    <span>CHECK-IN STATUS</span>
                    <strong>
                      {syncedReg.checked_in_at
                        ? `USED (${new Date(syncedReg.checked_in_at).toLocaleTimeString()})`
                        : 'NOT CHECKED IN YET'}
                    </strong>
                  </div>
                </div>
              )}

              <div className="scan-verdict-actions">
                {scanResult.state === 'ready' && syncedReg && !syncedReg.checked_in_at && (
                  <button
                    type="button"
                    className="portal-primary-btn small"
                    disabled={processingScan || busyId === syncedReg.id}
                    onClick={() => executeCheckIn(syncedReg, syncedReg.ticket_code)}
                  >
                    {processingScan || busyId === syncedReg.id
                      ? 'CHECKING IN...'
                      : 'CHECK IN PARTICIPANT ✓'}
                  </button>
                )}

                {scanResult.canServerVerify && scanResult.ticketCode && (
                  <button
                    type="button"
                    className="portal-primary-btn small"
                    disabled={processingScan}
                    onClick={() => executeCheckIn(null, scanResult.ticketCode)}
                  >
                    {processingScan ? 'VERIFYING...' : `CHECK IN ${scanResult.ticketCode} VIA SERVER`}
                  </button>
                )}

                <button
                  type="button"
                  className="portal-secondary-btn"
                  onClick={() => {
                    setScanResult(null);
                    setManualCode('');
                    lastDecodeRef.current = { text: '', at: 0 };
                  }}
                >
                  CLEAR / SCAN NEXT
                </button>
              </div>
            </div>
          )}

          {recentScans.length > 0 && (
            <div className="scan-recent-log">
              <span className="scan-log-title">RECENT DESK ACTIVITY</span>
              <ul>
                {recentScans.map((item, idx) => (
                  <li key={`${item.ticketCode}-${idx}`} className={`log-${item.status}`}>
                    <strong>{item.name}</strong>
                    <span>{item.ticketCode} · {item.event || '—'}</span>
                    <em>{item.note} ({item.time})</em>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
