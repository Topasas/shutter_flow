"""Tests for setting up and unloading Shutter Flow."""

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant

from custom_components.shutter_flow.const import DOMAIN
from pytest_homeassistant_custom_component.common import MockConfigEntry


async def test_entry_setup_and_unload(hass: HomeAssistant) -> None:
    """Test that a config entry can be set up and unloaded."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Shutter Flow",
        data={"name": "Shutter Flow"},
    )
    entry.add_to_hass(hass)

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.state is ConfigEntryState.LOADED

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.state is ConfigEntryState.NOT_LOADED
