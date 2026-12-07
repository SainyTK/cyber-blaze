# CYBER BLAZE

A 1 to 4 player co-op side-view action tower defense game for the browser.
Four combat androids defend the Hearth Core against the machine armies of the Kiln, fighting in the lanes themselves and raising turrets on build sockets.
It plays offline with up to four players on one screen, or online through a room code.

## Requirements

Node 22 or newer and a browser with WebGL2.

## Run it

```
npm install
npm run dev
```

`npm run dev` starts the game server on port 8787 and the Vite client on port 5173.
Open http://localhost:5173.

For a production build:

```
npm run build
npm start
```

`npm start` serves the built client and the WebSocket server together on port 8787.
Set `CYBER_BLAZE_PORT` to change the port.
Set `CYBER_BLAZE_LAG_MS` to add artificial latency in each direction when testing netcode.

## Playing

Offline: choose PLAY, pick a hero and ready up.
More players join the lobby by pressing a button on a second keyboard scheme or a gamepad.

Online: one player chooses CREATE ROOM and shares the five letter code or the link.
Others choose JOIN ROOM, or open the link.
A device that joins online can carry more than one local player, up to four players in the room.

Default keyboard controls for player one:

| Action                  | Key                 |
| ----------------------- | ------------------- |
| Move                    | A / D or arrow keys |
| Jump                    | Space               |
| Dash                    | Shift               |
| Attack                  | J                   |
| Shoot (hold to charge)  | K                   |
| Skills                  | U and I             |
| Build menu (hold)       | E                   |
| Build a turret directly | 1 to 4              |
| Pause                   | Escape              |

Gamepads use the standard layout, and touch devices get a virtual stick and buttons.
Every binding can be changed in SETTINGS.

## The game

Heroes share one moveset: run, ground and air dash, wall slide and wall jump, a three-hit melee combo, and a shot that charges through two levels while held.
Each hero adds a main weapon and two skills on cooldowns.

| Hero    | Role       | Weapon       | Skills                      |
| ------- | ---------- | ------------ | --------------------------- |
| Kestrel | Duelist    | Arc Edge     | Gale Rush, Skybreak         |
| Cinder  | Gunner     | Repeater     | Suppressor, Shrapnel Charge |
| Oryx    | Lancer     | Sun Pike     | Lance Drive, Vault Breaker  |
| Nettle  | Controller | Thorn Lashes | Reel, Maelstrom             |

Enemies drop crystals, which go into one pool shared by the squad.
Crystals buy turrets on sockets: Pulse Gun, Mortar, Arc Coil and Barrier Node, each with three levels.
The builder can sell a turret for a full refund within eight seconds.
A downed hero leaves a beacon, and a teammate standing on it for two seconds revives them.
Standing by the core restores health.

The campaign has six stages, each with a mid-boss and a stage boss that is weak to one elemental chip.

| Stage           | Mid-boss        | Boss        | Weak to |
| --------------- | --------------- | ----------- | ------- |
| Meridian Sink   | Sandsaw         | Dustmaw     | Ice     |
| Tern Station    | Rimehound       | Glacis      | Fire    |
| Deepwell Seven  | Sluicer         | Undertow    | Thunder |
| Skyhook Spindle | Gantry Hawk     | Zenith      | Ice     |
| Verdigris Works | Mulcher         | Thornmother | Fire    |
| The Kiln        | Crucible Knight | Magistrate  | Thunder |

After each stage the squad gets a rank from S to D for clear time, damage taken, core health and enemies destroyed.
The rank pays skill points for hero upgrades, and each player picks a fire, ice or thunder chip that changes their charged attacks.

## Project layout

| Path         | Contents                                                                                                              |
| ------------ | --------------------------------------------------------------------------------------------------------------------- |
| `shared/`    | Simulation, room logic, stage data, constants and the network codec. Runs unchanged in the browser and on the server. |
| `client/`    | Vite client: WebGL2 renderer, game view, session and prediction, input, audio and the Preact UI.                      |
| `server/`    | Node server: WebSocket rooms on a fixed 60 tick loop, plus static file serving for the built client.                  |
| `tools/art/` | The art pipeline that turns generated sheets into sprite atlases with normal and emissive maps.                       |
| `art/raw/`   | The generated source images.                                                                                          |
| `.agents/`   | Briefs for the agents that produce art.                                                                               |

## Commands

| Command                        | Purpose                                                     |
| ------------------------------ | ----------------------------------------------------------- |
| `npm run dev`                  | Server and client in watch mode                             |
| `npm run build`                | Production client and server bundle in `dist/`              |
| `npm start`                    | Run the production server                                   |
| `npm run typecheck`            | Type-check every package                                    |
| `npm run lint`                 | Biome lint and format check                                 |
| `npm run format`               | Apply Biome formatting and safe fixes                       |
| `npm run art:gen -- <job ids>` | Generate raw images with the Codex CLI                      |
| `npm run art:build`            | Rebuild atlases, stage layers and portraits from `art/raw/` |

## How online play works

The server owns the simulation and steps it at 60 ticks per second.
Clients send their input every tick and receive a binary snapshot 30 times per second.
Each client predicts its own heroes with the same simulation code and replays unacknowledged input on every snapshot, with a decaying visual offset so corrections never snap.
Other heroes, enemies and projectiles are interpolated about 100 ms behind the newest snapshot.
A disconnected player's hero is driven by a simple AI until that player reconnects with the same browser tab session.
Offline play runs the same room code in the page through a loopback transport, so both modes share one code path.
