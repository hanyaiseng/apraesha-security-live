# APRAESHA SECURITY — Live Camera (consent-based demo)

A two-device WebRTC demo. The camera device must explicitly press **Izinkan & mulai kamera** and accept the browser camera permission prompt. The viewer can only see the stream after the camera owner starts it.

## Run locally (Windows 11)
1. Install Node.js 18+ from https://nodejs.org/.
2. Extract this folder.
3. Open PowerShell in this folder.
4. Run `npm install`.
5. Run `npm start`.
6. Open `http://localhost:3000` on the same computer. Camera permission is allowed on localhost by modern browsers.

For testing on two phones or publishing publicly, deploy the app to a host that supports Node.js and WebSockets and provides HTTPS/WSS. GitHub Pages alone cannot host the signaling server required by this demo. Set the host's start command to `npm start`.

## Use
- On both devices, enter the same phone-number digits and same six-digit PIN.
- Choose **HP ini sebagai KAMERA** on the camera owner's device and **HP ini sebagai PEMANTAU** on the viewer device.
- Connect both devices.
- On the camera owner's device, press **Izinkan & mulai kamera** and accept the browser prompt.
- Press **STOP CAMERA** to stop the stream.

## Security notes
- The phone number is only used as a room identifier, not verified. The server keeps the room key in memory only and does not write it to disk.
- Do not use a real phone number if you do not want it processed by the server; use a dedicated non-personal room identifier instead.
- The six-digit PIN is not a strong authentication factor. Share it only with the intended viewer and use a fresh PIN for each session.
- This demo has no account system, OTP, recording, or covert access. Do not expose it as a production surveillance service.
- Video is peer-to-peer WebRTC; signaling is relayed by the server. STUN is configured; some networks may require a TURN service for reliable connectivity.
- Use HTTPS/WSS for public deployment. GitHub Pages cannot run this Node.js WebSocket signaling server by itself.
