"""Service registration for the Shutter Flow integration."""

from typing import Final

import voluptuous as vol

from homeassistant.components.cover import CoverDeviceClass
from homeassistant.const import ATTR_DEVICE_CLASS, ATTR_ENTITY_ID
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv

from ..const import DOMAIN

SERVICE_CONTROL: Final = "control"
CONF_COMMAND: Final = "command"
CONF_POSITION: Final = "position"

_COMMAND_SERVICES: Final = {
    "open": "open_cover",
    "close": "close_cover",
    "stop": "stop_cover",
    "set_position": "set_cover_position",
}

CONTROL_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_ENTITY_ID): cv.entity_ids,
        vol.Required(CONF_COMMAND): vol.In(_COMMAND_SERVICES),
        vol.Optional(CONF_POSITION): vol.All(
            vol.Coerce(int), vol.Range(min=0, max=100)
        ),
    }
)


def register_services(hass: HomeAssistant) -> None:
    """Register shutter control services."""

    async def async_control(call: ServiceCall) -> None:
        """Forward a shutter command to Home Assistant's cover platform."""
        entity_ids = call.data[ATTR_ENTITY_ID]
        for entity_id in entity_ids:
            state = hass.states.get(entity_id)
            if (
                not entity_id.startswith("cover.")
                or state is None
                or state.attributes.get(ATTR_DEVICE_CLASS)
                != CoverDeviceClass.SHUTTER
            ):
                raise ServiceValidationError(
                    translation_domain=DOMAIN,
                    translation_key="shutters_only",
                )

        command = call.data[CONF_COMMAND]
        has_position = CONF_POSITION in call.data
        if command == "set_position" and not has_position:
            raise ServiceValidationError(
                translation_domain=DOMAIN,
                translation_key="position_required",
            )
        if command != "set_position" and has_position:
            raise ServiceValidationError(
                translation_domain=DOMAIN,
                translation_key="position_unexpected",
            )

        service_data: dict[str, str | list[str] | int] = {
            ATTR_ENTITY_ID: entity_ids,
        }
        if has_position:
            service_data[CONF_POSITION] = call.data[CONF_POSITION]

        await hass.services.async_call(
            "cover",
            _COMMAND_SERVICES[command],
            service_data,
            blocking=True,
        )

    hass.services.async_register(
        DOMAIN,
        SERVICE_CONTROL,
        async_control,
        CONTROL_SCHEMA,
    )


def unregister_services(hass: HomeAssistant) -> None:
    """Unregister shutter control services."""
    hass.services.async_remove(DOMAIN, SERVICE_CONTROL)

