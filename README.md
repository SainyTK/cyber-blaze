# CYBER BLAZE

![Kestrel, Cinder, Oryx and Nettle in front of the Hearth Core](docs/media/wallpaper.jpg)

A 1 to 4 player co-op side-view action tower defense game for the browser.
Four combat androids defend the Hearth Core against the machine armies of the Kiln, fighting in the lanes themselves and raising turrets on build sockets.
It plays offline with up to four players on one screen, or online in a room one player hosts.

Play it at [cb.sainytk.com](https://cb.sainytk.com).

<table>
  <tr>
    <td><img src="docs/media/deepwell-cinder.png" alt="Cinder fights a squad in Deepwell Seven while a thunder chain arcs through it"></td>
    <td><img src="docs/media/meridian-kestrel.png" alt="Kestrel slashes near a wrecked car in Meridian Sink as raiders march along the girder above"></td>
  </tr>
  <tr>
    <td align="center">Deepwell Seven</td>
    <td align="center">Meridian Sink</td>
  </tr>
  <tr>
    <td><img src="docs/media/verdigris-nettle.png" alt="Nettle holds the lane in Verdigris Works next to a Pulse Gun"></td>
    <td><img src="docs/media/coop-game.png" alt="An online room with two players, seen from the guest's screen"></td>
  </tr>
  <tr>
    <td align="center">Verdigris Works</td>
    <td align="center">Online co-op</td>
  </tr>
</table>

## Requirements

Node 22 or newer and a browser with WebGL2.

## Run it

```
npm install
npm run dev
```

Open http://localhost:5173.

`npm run build` writes a static site to `dist/`, and `npm run preview` serves it.
The game needs no server of its own, so `dist/` can go on any static host.

## Playing

Offline: choose PLAY, pick a hero and ready up.
More players join the lobby by pressing a button on a second keyboard scheme or a gamepad.

Online: one player chooses CREATE ROOM and shares the five letter code or the link.
That player's browser tab hosts the room.
Others choose JOIN ROOM, or open the link.
A device that joins online can carry more than one local player, up to four players in the room.

![An online lobby with room code DQJVN, where Player 1 picked Kestrel and Player 2 picked Cinder](docs/media/coop-lobby.png)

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

| Path         | Contents                                                                                                       |
| ------------ | -------------------------------------------------------------------------------------------------------------- |
| `shared/`    | Simulation, room logic, stage data, constants and the network codec.                                           |
| `client/`    | Vite client: WebGL2 renderer, game view, room hosting, session and prediction, input, audio and the Preact UI. |
| `tools/art/` | The art pipeline that turns generated sheets into sprite atlases with normal and emissive maps.                |
| `art/raw/`   | The generated source images.                                                                                   |
| `.agents/`   | Briefs for the agents that produce art.                                                                        |
| `docs/media` | Wallpaper and screenshots for this file.                                                                       |

## Commands

| Command                        | Purpose                                                     |
| ------------------------------ | ----------------------------------------------------------- |
| `npm run dev`                  | Vite dev server with hot reload                             |
| `npm run build`                | Static production build in `dist/`                          |
| `npm run preview`              | Serve the production build locally                          |
| `npm run typecheck`            | Type-check every package                                    |
| `npm run lint`                 | Biome lint and format check                                 |
| `npm run format`               | Apply Biome formatting and safe fixes                       |
| `npm run art:gen -- <job ids>` | Generate raw images with the Codex CLI                      |
| `npm run art:build`            | Rebuild atlases, stage layers and portraits from `art/raw/` |

## How online play works

The player who creates a room hosts it in their own browser tab.
The host's tab runs the authoritative simulation at 60 ticks per second, the same room code that offline play runs.
Guests connect to the host over WebRTC through [PeerJS](https://peerjs.com), whose free public broker only introduces the players.
After that, game traffic flows directly between the browsers, so the game is a static site with no game server.

Each guest opens two data channels to the host.
A reliable channel carries lobby actions, room state, pings and the join handshake.
An unreliable, ordered channel carries input frames from the guest and binary snapshots from the host 30 times per second, so a lost packet never stalls newer ones.
Each client predicts its own heroes with the same simulation code and replays unacknowledged input on every snapshot, with a decaying visual offset so corrections never snap.
Other heroes, enemies and projectiles are interpolated about 100 ms behind the newest snapshot.

A guest whose connection drops reconnects to the same seat, and a reload in the same tab does too.
While a guest is away, a simple AI drives their hero.
When the host's tab goes to the background, a worker timer keeps the room ticking, so the others keep playing.
When the host leaves or closes the tab, the room closes for everyone.
Offline play runs the same room code in the page through a loopback transport.

Known limits: the public PeerJS broker can be slow or down, and two players behind strict NATs may only connect through PeerJS's TURN relay.
