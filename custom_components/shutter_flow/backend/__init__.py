"""Backend setup helpers for the Shutter Flow integration."""

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from ..const import DOMAIN


async def async_setup_backend(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Initialize backend runtime state for a config entry."""
    hass.data.setdefault(DOMAIN, {})
    hass.data[DOMAIN][entry.entry_id] = {}
    return True


async def async_unload_backend(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Release backend runtime state for a config entry."""
    domain_data = hass.data.get(DOMAIN)
    if domain_data is not None:
        domain_data.pop(entry.entry_id, None)
    return True
