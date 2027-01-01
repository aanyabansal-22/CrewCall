# CrewCall API

This example asks “Are we still in Room 12?” on a running CrewCall server. The same handler is used by the local Node server, Cloudflare Worker build and Vercel function adapter.

```http
POST /api/arena
Content-Type: application/json

{"mode":"auto","sample":3}
```

Sample numbers start at zero, so `3` selects the fourth question. Keep the sample fixed and change `mode` to compare the same question across setups.

| Mode | Who runs |
| --- | --- |
| `solo` | Solver only |
| `full` | Researcher, Solver and Critic |
| `auto` | CrewCall chooses based on the question |

## Reading the response

The server streams one JSON object per line. Each agent sends a `start` event and a `done` event. Agent IDs are `0` for Researcher, `1` for Solver and `2` for Critic.

The final `result` includes the answer, source passages in `refs` and a `verdict`. For this sample in automatic mode, the answer quotes line 1 and the verdict is “Room changed”.

For your own question, replace `sample` with `q` and `doc`. `GET /api/arena` reports whether Gemini is configured without returning any secret. The browser can opt into server-side Gemini with `"model":true`; same-origin calls are rate limited. A trusted server caller may use `Authorization: Bearer <ARENA_TOKEN>` if configured. Never send the key or bearer token from browser code.

```json
{"mode":"auto","q":"Where is the pitch?","doc":"The pitch is in Lab 3."}
```

Custom questions have no answer key, so `correct` is `null`.

[Back to CrewCall](./README.md)
