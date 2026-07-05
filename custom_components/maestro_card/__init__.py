from __future__ import annotations

from pathlib import Path
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.storage import Store

from .const import CARD_RESOURCE_ID, CARD_URL, DOMAIN, STORAGE_KEY, STORAGE_VERSION


async def async_setup_entry(hass: HomeAssistant, entry) -> bool:
    path = Path(__file__).parent / "www" / "maestro-card.js"
    await hass.http.async_register_static_paths(
        [StaticPathConfig("/maestro-card/maestro-card.js", str(path), False)]
    )
    await _ensure_lovelace_resource(hass)
    _register_ws(hass)
    return True


async def async_unload_entry(hass: HomeAssistant, entry) -> bool:
    return True


async def _ensure_lovelace_resource(hass: HomeAssistant) -> None:
    """Add the card as a Lovelace resource when storage mode is available."""
    try:
        lovelace = hass.data.get("lovelace")
        resources = getattr(lovelace, "resources", None)
        if resources is None:
            return

        if getattr(resources, "loaded", False):
            items = resources.async_items()
            if any(item.get("url") == CARD_URL for item in items):
                return

        await resources.async_create_item(
            {
                "id": CARD_RESOURCE_ID,
                "res_type": "module",
                "url": CARD_URL,
            }
        )
    except Exception:
        # YAML mode or duplicate resources should not block the integration.
        return


def _register_ws(hass: HomeAssistant) -> None:
    if hass.data.setdefault(DOMAIN, {}).get("ws_registered"):
        return
    websocket_api.async_register_command(hass, websocket_get_profiles)
    websocket_api.async_register_command(hass, websocket_save_profile)
    websocket_api.async_register_command(hass, websocket_delete_profile)
    websocket_api.async_register_command(hass, websocket_favorites)
    websocket_api.async_register_command(hass, websocket_search)
    hass.data[DOMAIN]["ws_registered"] = True


def _store(hass: HomeAssistant) -> Store:
    return Store(hass, STORAGE_VERSION, STORAGE_KEY)


async def _load_profiles(hass: HomeAssistant) -> dict[str, Any]:
    return await _store(hass).async_load() or {"profiles": {}}


async def _save_profiles(hass: HomeAssistant, data: dict[str, Any]) -> None:
    await _store(hass).async_save(data)


@websocket_api.websocket_command({vol.Required("type"): "maestro_card/profiles"})
@callback
def websocket_get_profiles(hass: HomeAssistant, connection, msg) -> None:
    async def handle():
        connection.send_result(msg["id"], await _load_profiles(hass))

    hass.async_create_task(handle())


@websocket_api.websocket_command(
    {
        vol.Required("type"): "maestro_card/profile/save",
        vol.Required("name"): str,
        vol.Required("config"): dict,
    }
)
@callback
def websocket_save_profile(hass: HomeAssistant, connection, msg) -> None:
    async def handle():
        data = await _load_profiles(hass)
        data.setdefault("profiles", {})[msg["name"]] = msg["config"]
        await _save_profiles(hass, data)
        connection.send_result(msg["id"], {"ok": True, "profiles": data["profiles"]})

    hass.async_create_task(handle())


@websocket_api.websocket_command(
    {
        vol.Required("type"): "maestro_card/profile/delete",
        vol.Required("name"): str,
    }
)
@callback
def websocket_delete_profile(hass: HomeAssistant, connection, msg) -> None:
    async def handle():
        data = await _load_profiles(hass)
        data.setdefault("profiles", {}).pop(msg["name"], None)
        await _save_profiles(hass, data)
        connection.send_result(msg["id"], {"ok": True, "profiles": data["profiles"]})

    hass.async_create_task(handle())


@websocket_api.websocket_command(
    {
        vol.Required("type"): "maestro_card/favorites",
        vol.Optional("entity_id"): str,
    }
)
@callback
def websocket_favorites(hass: HomeAssistant, connection, msg) -> None:
    entity_id = msg.get("entity_id")
    state = hass.states.get(entity_id) if entity_id else None
    attrs = state.attributes if state else {}
    items = []

    for key in ("mass_favorites", "favorites", "media_library_favorites", "radio_favorites"):
        raw = attrs.get(key)
        if isinstance(raw, list):
            items.extend(_normalize_media_item(item) for item in raw)

    connection.send_result(msg["id"], {"items": [item for item in items if item.get("media_id") or item.get("name")]})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "maestro_card/search",
        vol.Required("query"): str,
        vol.Optional("entity_id"): str,
        vol.Optional("media_types"): list,
    }
)
@callback
def websocket_search(hass: HomeAssistant, connection, msg) -> None:
    query = msg["query"].lower()
    entity_id = msg.get("entity_id")
    state = hass.states.get(entity_id) if entity_id else None
    attrs = state.attributes if state else {}
    candidates = []

    for key in ("mass_favorites", "favorites", "media_library_favorites", "radio_favorites", "queue", "mass_queue"):
        raw = attrs.get(key)
        if isinstance(raw, list):
            candidates.extend(_normalize_media_item(item) for item in raw)

    items = [
        item
        for item in candidates
        if query in " ".join(str(item.get(key, "")) for key in ("name", "subtitle", "media_type")).lower()
    ]
    connection.send_result(msg["id"], {"items": items[:20]})


def _normalize_media_item(item: Any) -> dict[str, Any]:
    if not isinstance(item, dict):
        return {"name": str(item), "media_id": str(item), "media_type": "music"}

    media_type = item.get("media_type") or item.get("type") or "music"
    return {
        "name": item.get("name") or item.get("title") or item.get("media_title") or "Favorite",
        "subtitle": item.get("artist") or item.get("provider") or item.get("album") or media_type,
        "logo": item.get("image") or item.get("thumbnail") or item.get("logo") or "",
        "media_id": item.get("media_id") or item.get("uri") or item.get("item_id") or item.get("id") or "",
        "media_type": media_type,
        "icon": _icon_for_type(media_type),
    }


def _icon_for_type(media_type: str) -> str:
    value = str(media_type).lower()
    if "radio" in value:
        return "mdi:radio"
    if "playlist" in value:
        return "mdi:playlist-music"
    if "album" in value:
        return "mdi:album"
    if "artist" in value:
        return "mdi:account-music"
    return "mdi:music-note"
