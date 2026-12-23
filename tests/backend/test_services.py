"""Tests for shutter control services."""

import pytest

from homeassistant.components.cover import CoverDeviceClass
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_mock_service,
)

from custom_components.shutter_flow.const import DOMAIN


@pytest.fixture
async def configured_integration(hass: HomeAssistant) -> MockConfigEntry:
    """Set up the Shutter Flow integration."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Shutter Flow",
        data={"name": "Shutter Flow"},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


@pytest.mark.parametrize(
    ("command", "cover_service", "extra_data"),
    [
        ("open", "open_cover", {}),
        ("close", "close_cover", {}),
        ("stop", "stop_cover", {}),
        ("set_position", "set_cover_position", {"position": 35}),
    ],
)
async def test_control_forwards_cover_commands(
    hass: HomeAssistant,
    configured_integration: MockConfigEntry,
    command: str,
    cover_service: str,
    extra_data: dict[str, int],
) -> None:
    """Forward each supported command to the Home Assistant cover service."""
    assert configured_integration.title == "Shutter Flow"
    hass.states.async_set(
        "cover.living_room",
        "closed",
        {"device_class": CoverDeviceClass.SHUTTER},
    )
    calls = async_mock_service(hass, "cover", cover_service)
    service_data = {
        "entity_id": ["cover.living_room"],
        "command": command,
        **extra_data,
    }

    await hass.services.async_call(
        DOMAIN,
        "control",
        service_data,
        blocking=True,
    )

    assert len(calls) == 1
    assert calls[0].data == {
        "entity_id": ["cover.living_room"],
        **extra_data,
    }


async def test_control_rejects_non_cover_entities(
    hass: HomeAssistant,
    configured_integration: MockConfigEntry,
) -> None:
    """Reject entities outside Home Assistant's cover domain."""
    assert configured_integration.title == "Shutter Flow"
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            DOMAIN,
            "control",
            {"entity_id": ["light.living_room"], "command": "open"},
            blocking=True,
        )


async def test_position_is_required_for_position_command(
    hass: HomeAssistant,
    configured_integration: MockConfigEntry,
) -> None:
    """Require a target position for set_position."""
    assert configured_integration.title == "Shutter Flow"
    hass.states.async_set(
        "cover.living_room",
        "closed",
        {"device_class": CoverDeviceClass.SHUTTER},
    )
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            DOMAIN,
            "control",
            {"entity_id": ["cover.living_room"], "command": "set_position"},
            blocking=True,
        )


async def test_control_rejects_non_shutter_covers(
    hass: HomeAssistant,
    configured_integration: MockConfigEntry,
) -> None:
    """Reject other cover device classes."""
    assert configured_integration.title == "Shutter Flow"
    hass.states.async_set(
        "cover.garage_door",
        "closed",
        {"device_class": CoverDeviceClass.GARAGE},
    )

    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            DOMAIN,
            "control",
            {"entity_id": ["cover.garage_door"], "command": "open"},
            blocking=True,
        )
