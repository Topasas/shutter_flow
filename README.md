# Shutter Flow

A Home Assistant custom integration with a Lovelace dashboard card.

## Project structure

```text
custom_components/shutter_flow/
  backend/       Python domain, API, services, and entity platforms
  frontend/      Lovelace card, loaded by Home Assistant
  translations/
tests/
  backend/       Backend and config-flow tests
```

## Development setup

1. Create a virtual environment with a Python version supported by your target Home Assistant release.
2. Install test dependencies:

   ```powershell
   python -m pip install -r requirements_test.txt
   ```

3. Run the tests:

   ```powershell
   python -m pytest
   ```

## Installation

Copy `custom_components/shutter_flow` into your Home Assistant configuration directory, restart Home Assistant, then add **Shutter Flow** from **Settings > Devices & services**.

The integration loads the card in the Home Assistant frontend automatically.
After setup, add the **Shutter Flow** card from the dashboard card picker and
select a shutter, or configure it in YAML:

```yaml
type: custom:shutter-flow-card
entity: cover.living_room
```

The `shutter_flow.control` service supports `open`, `close`, `stop`, and
`set_position` for existing cover entities with the `shutter` device class.
Positions use Home Assistant's percentage scale: `0` is closed and `100` is
fully open.
