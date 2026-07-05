# MA Radiocard / Maestro Card

Music-Assistant-optimierte Lovelace Custom Card fuer Home Assistant.

Die Karte bietet einen visuellen Editor mit vielen Anpassungen fuer Player, Favoriten, Wiedergabe, Queue, Suche, Layout, Design, Aktionen und Experten-CSS. Sie kann direkt als Lovelace Resource genutzt werden oder optional mit der Companion-Integration unter `custom_components/maestro_card`.

## Schnellstart

1. `maestro-card.js` nach `/config/www/maestro-card/maestro-card.js` kopieren.
2. Lovelace Resource hinzufuegen:

```yaml
url: /local/maestro-card/maestro-card.js
type: module
```

3. Karte verwenden:

```yaml
type: custom:maestro-card
entity: media_player.wohnzimmer
presets:
  source: music_assistant_favorites
```

## Optional: Companion Integration

Kopiere `custom_components/maestro_card` nach `/config/custom_components/maestro_card`, starte Home Assistant neu und fuege die Integration **Maestro Card** hinzu.

Die Integration liefert die JS-Datei unter `/maestro-card/maestro-card.js` aus und stellt WebSocket-Endpunkte fuer Profile, Favoriten und Suche bereit.

## Beispiele

Siehe `custom_cards/maestro-card/examples`.

## Dokumentation

Die ausfuehrlichere Card-Dokumentation liegt in `custom_cards/maestro-card/README.md`.
