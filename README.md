# Shutter Flow

A Home Assistant custom integration with a separate frontend.

## Project structure

```text
custom_components/shutter_flow/
  backend/       Python domain, API, services, and entity platforms
  frontend/      Files bundled for delivery to the Home Assistant frontend
  translations/
frontend/
  src/           TypeScript/Lit frontend source
  public/        Static assets used by the frontend build
tests/
  backend/       Backend and config-flow tests
  frontend/      Frontend tests
```

## Development setup

1. Create a virtual environment with Python 3.13 or newer.
2. Install test dependencies:

   ```powershell
   python -m pip install -r requirements_test.txt
   ```

3. Run the tests:

   ```powershell
   python -m pytest
   ```

Frontend dependencies and build commands are managed separately:

```powershell
cd frontend
npm install
npm run build
```

The build output is copied into `custom_components/shutter_flow/frontend/`, keeping
the source and the packaged distribution separate.

## Installation

Copy `custom_components/shutter_flow` into your Home Assistant configuration directory, restart Home Assistant, then add **Shutter Flow** from **Settings > Devices & services**.
