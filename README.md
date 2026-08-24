# Alexa Control for Raycast

Run Alexa-compatible smart-home routines and actions from Raycast without depending on an unsupported direct Alexa API.

The first backend is Home Assistant. It discovers Home Assistant scripts and scenes, can optionally show enabled automations, and supports explicit REST service calls and webhooks. This works especially well when Alexa and Home Assistant expose the same devices, or when Alexa routines are mirrored as Home Assistant scripts.

## Requirements

- macOS with [Raycast](https://www.raycast.com/) installed
- Node.js 22.14 or newer and npm 7 or newer
- A reachable Home Assistant instance
- A Home Assistant long-lived access token

## Install on macOS

1. In Home Assistant, open your profile, scroll to **Long-Lived Access Tokens**, and create a token.
2. Open Terminal and run:

   ```bash
   cd /Users/bradenpowers/Development/raycast-alexa
   npm install
   npm run dev
   ```

3. Raycast imports the development extension. Open **Run Alexa Action**.
4. When prompted, set:
   - **Home Assistant URL** — for example `http://homeassistant.local:8123` or your HTTPS URL.
   - **Long-Lived Access Token** — the token created in step 1.
5. Search for a script or scene and press Return to run it.

Keep the development command running while editing. You can stop it after Raycast has imported the extension; run `npm run dev` again when you want hot reloads.

## What appears in Raycast

- Home Assistant `script.*` entities, executed with `script.turn_on`
- Home Assistant `scene.*` entities, executed with `scene.turn_on`
- Enabled `automation.*` entities, if **Include enabled Home Assistant automations** is selected, executed with `automation.trigger`
- Optional custom service and webhook actions defined in the extension preferences

## Custom actions

Paste a JSON array into **Custom Actions (JSON)** in Raycast’s Alexa Control extension preferences.

### Home Assistant service example

```json
[
  {
    "id": "office-lights-30",
    "name": "Office Lights 30%",
    "type": "service",
    "domain": "light",
    "service": "turn_on",
    "data": {
      "entity_id": "light.office",
      "brightness_pct": 30
    }
  }
]
```

### Home Assistant webhook example

Create a Home Assistant automation with a webhook trigger, then add:

```json
[
  {
    "id": "movie-time",
    "name": "Movie Time",
    "type": "webhook",
    "webhookId": "movie_time_from_raycast",
    "body": {
      "source": "raycast"
    }
  }
]
```

Webhook calls intentionally do not send the Home Assistant token, matching Home Assistant’s webhook endpoint model. Treat webhook IDs as secrets and use HTTPS when accessing Home Assistant over the internet.

## Alexa integration patterns

Amazon does not offer a general-purpose public desktop API for running arbitrary Alexa routines. Practical options are:

1. Recreate the desired routine as a Home Assistant script or scene and expose the same devices to both systems.
2. Trigger a Home Assistant automation from Raycast; let that automation control Alexa-compatible devices through installed Home Assistant integrations.
3. Use a carefully secured Home Assistant webhook for actions that do not need entity discovery.

Exact Alexa-to-Home Assistant capabilities depend on your devices and integrations. Avoid putting Amazon session cookies or unofficial Alexa credentials into this extension.

## Architecture

```text
src/run-actions.tsx             Raycast list, actions, toasts, and errors
src/backends/index.ts           Backend factory
src/backends/home-assistant.ts  Discovery and execution through Home Assistant
src/lib/http.ts                 HTTP and normalized backend errors
src/types.ts                    Backend/action contracts and configuration types
```

The UI only depends on the `ActionBackend` interface. To add another reliable bridge later, implement `listActions()`, add it to the backend factory, and expose any required preferences. Device controls can use the existing custom service action format immediately, or become a separate command backed by the same Home Assistant client.

## Validation

```bash
npm run typecheck
npm run lint
npm run build
```

The extension is intended for local development. The manifest uses the valid example author `thomas` so Raycast's local validator can run. Before submitting it to the Raycast Store, replace that value in `package.json` with your own Raycast username and review Raycast’s current store guidelines.

## Security

- The access token is declared as a Raycast password preference.
- Do not commit tokens or webhook IDs to source control.
- Prefer HTTPS for remote Home Assistant instances.
- Give the Home Assistant user behind the token only the access it needs.

## License

MIT
