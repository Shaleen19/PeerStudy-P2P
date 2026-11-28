# PeerStudy - Decentralised P2P Study Room

**Student:** Shaleen Gangawat  
**SAP ID:** 590023832

## What it does
PeerStudy is a browser-based study room where two devices exchange chat messages and shared notes directly over WebRTC data channels. The application itself has no database or application server storing/forwarding chat data. PeerJS is used for WebRTC signalling and public STUN infrastructure may be used for NAT traversal.

## How to use
1. Open the deployed GitHub Pages link on two devices.
2. Enter a name and the exact same private room code on both devices.
3. Click **Create / Join Room**.
4. Send messages or edit Shared Notes and press **Sync Notes**.

## Technologies / services
- HTML5, CSS3, JavaScript
- WebRTC DataChannels
- PeerJS 1.5.5 (signalling abstraction)
- Browser localStorage for local persistence
- GitHub Pages for static hosting

## Decentralised-system problems solved
1. **Late joiners see no history:** a newly connected peer requests recent history from an online peer.
2. **Data lost on refresh:** recent chat and notes are stored locally in `localStorage` on each device.
3. **Messages in the wrong order:** messages carry timestamps and stable IDs and are rendered deterministically.
4. **Duplicate messages:** every message has a UUID; already-seen IDs are ignored.
5. **Malicious input:** received payload size is limited and user text is HTML-escaped before display.
6. **Strangers in your room:** room codes are user-selected and validated; users are instructed to use private, hard-to-guess codes.

## Five problems faced while building
### 1. Connecting two browsers without an application database
**Why:** normal chat apps send messages through a backend.  
**Tried:** a conventional server-based design.  
**Final solution:** WebRTC DataChannels via PeerJS so chat payloads travel peer-to-peer.

### 2. Refresh removed the conversation
**Why:** JavaScript arrays exist only in memory.  
**Tried:** keeping history only in the `history` array.  
**Final solution:** save the latest messages and notes to browser `localStorage`.

### 3. A late peer started with an empty chat
**Why:** old messages were transmitted before that peer existed.  
**Tried:** waiting only for new messages.  
**Final solution:** a `hello`/`history` synchronization handshake when a connection opens.

### 4. History synchronization could duplicate messages
**Why:** the same message can be received through live delivery and later history sync.  
**Tried:** comparing message text, which fails when identical text is intentionally sent twice.  
**Final solution:** assign every message a UUID and maintain a set of IDs already processed.

### 5. Peer content could inject unsafe HTML or oversized payloads
**Why:** data from another peer cannot automatically be trusted.  
**Tried:** inserting received text directly into the page.  
**Final solution:** escape HTML characters, limit message/note lengths, and reject oversized incoming payloads.

## Folder contents
- `index.html` - page structure
- `style.css` - responsive interface
- `app.js` - WebRTC/P2P logic, synchronization, validation and persistence
- `README.md` - documentation

## Deployment
Place this folder inside `submissions/shaleen-peerstudy/` in the assignment repository. Enable GitHub Pages on the fork and open the resulting `/submissions/shaleen-peerstudy/` URL.

## Testing checklist
- Open on two separate devices/browsers.
- Join with the same room code.
- Confirm messages travel between devices.
- Refresh one device and confirm its locally saved history remains.
- Send messages before the second device joins and confirm history sync after connection.
- Sync shared notes and confirm they appear on the connected device.
