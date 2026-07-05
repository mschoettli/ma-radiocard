# Maestro Card

Maestro Card ist eine Music-Assistant-optimierte Lovelace Custom Card fuer Home Assistant. Sie ist als Radio-, Player-, Queue-, Multiroom- und Wallpanel-Karte gedacht und bringt einen eigenen visuellen Editor mit.

## Was enthalten ist

- `custom:maestro-card` als buildfreie Lovelace-Karte
- Editor-Tabs fuer Player, Favoriten, Wiedergabe, Queue, Suche, Layout, Design, Aktionen und Expertenmodus
- Music-Assistant-Fokus mit Favoriten, Provider-Anzeige, Queue-Modus und Artwork
- Manuelle Presets mit Logo, Icon, Media-ID, Media-Type oder eigenem Service-Call
- Now-Playing mit Cover, Titel, Kuenstler, Album, Fortschritt, Qualitaet und Provider
- Controls fuer Power, Play/Pause, Zurueck, Weiter, Stop, Mute, Lauter/Leiser, Shuffle und Repeat
- Responsive Layouts fuer Desktop, Tablet, Wanddisplay, Handy und die Home-Assistant-Editor-Vorschau
- Optionale Companion-Integration fuer Profil-Speicher, Resource-Registrierung, Favoriten- und Such-Endpunkte

## Installation als einfache Custom Card

1. Kopiere `custom_cards/maestro-card/maestro-card.js` nach:

   `/config/www/maestro-card/maestro-card.js`

2. Fuege in Home Assistant eine Lovelace Resource hinzu:

   URL: `/local/maestro-card/maestro-card.js`

   Typ: `JavaScript Module`

3. Nutze die Karte:

```yaml
type: custom:maestro-card
entity: media_player.wohnzimmer
presets:
  source: music_assistant_favorites
```

## Installation mit Companion-Integration

Kopiere `custom_components/maestro_card` nach:

`/config/custom_components/maestro_card`

Danach Home Assistant neu starten und die Integration **Maestro Card** unter Integrationen hinzufuegen. Die Integration stellt die Karte unter `/maestro-card/maestro-card.js` bereit und versucht, die Lovelace Resource automatisch zu registrieren.

## Music Assistant

Die Karte nutzt normale `media_player` Services und Attribute. Dadurch funktioniert sie mit Music Assistant Playern, ohne zwingend private APIs zu brauchen.

Optimierte Bereiche:

- `media_player.play_media` mit `enqueue`
- Music-Assistant-artige Favoritenattribute wie `mass_favorites`, `favorites`, `media_library_favorites`, `radio_favorites`
- Queue-Attribute wie `queue`, `mass_queue`, `media_queue`
- Artwork aus `entity_picture`, `media_image_url` oder `album_art`
- Provider aus `provider`, `media_provider`, `mass_provider` oder `app_name`

## Wichtige Optionen

```yaml
music_assistant:
  enabled: true
  auto_favorites: true
  prefer_ma_artwork: true
  show_provider: true
  queue_mode: replace
```

`queue_mode` kann je nach Player/Integration `replace`, `play`, `next` oder `add` sein.

## Presets

Automatisch aus Music Assistant:

```yaml
presets:
  source: music_assistant_favorites
  columns: 3
```

Manuell:

```yaml
presets:
  source: manual
  items:
    - name: SRF 3
      subtitle: Radio
      logo: /local/radio/srf3.png
      media_id: radio://srf3
      media_type: radio
```

Mit eigenem Service:

```yaml
presets:
  items:
    - name: Abend Playlist
      icon: mdi:playlist-music
      service: script.turn_on
      service_data:
        entity_id: script.abend_playlist_starten
```

## Editor

Der visuelle Editor wird im Home-Assistant-Dashboard-Editor automatisch angezeigt. Er bietet:

- Entity-Auswahl fuer Media Player
- Music-Assistant-Optionen
- Preset-Liste mit Hinzufuegen, Entfernen und Sortieren
- Cover-, Status-, Queue- und Suchoptionen
- Slider/Zahlenfelder fuer Hoehe, Abstaende, Cover und Presets
- Farbfelder und Theme-Auswahl
- Button-Reihenfolge und Experten-CSS

## Dateien

- `custom_cards/maestro-card/maestro-card.js`: eigenstaendige Lovelace Card
- `custom_components/maestro_card/www/maestro-card.js`: gleiche Karte fuer die Integration
- `custom_components/maestro_card`: optionale Companion-Integration
- `custom_cards/maestro-card/examples`: Beispielkonfigurationen
