"""Shared fixtures for Shutter Flow tests."""

import pytest

from homeassistant.core import HomeAssistant

pytest_plugins = "pytest_homeassistant_custom_component"


@pytest.fixture
def hass_fixture(hass: HomeAssistant) -> HomeAssistant:
    """Return the Home Assistant test instance."""
    return hass
