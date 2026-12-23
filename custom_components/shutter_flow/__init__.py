"""The Shutter Flow integration."""

from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url, remove_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.typing import ConfigType

from .backend import async_setup_backend, async_unload_backend
from .backend.services import register_services, unregister_services
from .const import DOMAIN

PLATFORMS: list[str] = []
CARD_URL = f"/{DOMAIN}/shutter-flow-card.js"


async def async_setup(hass: HomeAssistant, _config: ConfigType) -> bool:
    """Set up static frontend assets."""
    del _config
    card_path = Path(__file__).parent / "frontend" / "shutter-flow-card.js"
    await hass.http.async_register_static_paths(
        [StaticPathConfig(CARD_URL, str(card_path), cache_headers=False)]
    )
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up Shutter Flow from a config entry."""
    if not await async_setup_backend(hass, entry):
        return False

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    register_services(hass)
    add_extra_js_url(hass, CARD_URL)
    entry.async_on_unload(lambda: remove_extra_js_url(hass, CARD_URL))
    entry.async_on_unload(entry.add_update_listener(async_reload_entry))
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a Shutter Flow config entry."""
    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok:
        unload_ok = await async_unload_backend(hass, entry)
    if unload_ok:
        unregister_services(hass)
    return unload_ok


async def async_reload_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Reload Shutter Flow when the config entry changes."""
    await hass.config_entries.async_reload(entry.entry_id)
