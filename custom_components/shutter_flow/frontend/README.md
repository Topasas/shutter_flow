# Packaged frontend

This directory receives the production frontend bundle, such as
`shutter-flow-panel.js`, before release.

Do not edit generated build output here. Modify TypeScript source under
`frontend/src/`. Backend integration code should communicate with the frontend
through the modules in `../backend/` rather than importing frontend files.
