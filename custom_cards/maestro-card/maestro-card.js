/* Maestro Card - Music Assistant optimized Lovelace card */
(function () {
  const CARD_VERSION = "0.1.0";
  const DEFAULT_CONFIG = {
    type: "custom:maestro-card",
    entity: "",
    name: "Maestro",
    mode: "wallpanel",
    music_assistant: {
      enabled: true,
      auto_favorites: true,
      prefer_ma_artwork: true,
      show_provider: true,
      queue_mode: "none",
      favorite_types: ["radio", "playlist", "album", "track"],
    },
    player: {
      allow_grouping: true,
      show_sync_state: true,
      show_power: true,
      show_source: true,
      volume_step: 0.04,
      max_volume: 1,
      start_volume: null,
      join_targets: [],
    },
    presets: {
      source: "source_list",
      columns: 2,
      show_subtitle: true,
      show_state: true,
      logo_shape: "rounded",
      logo_size: 70,
      active_highlight: true,
      items: [
        { name: "Radio", subtitle: "Music Assistant", icon: "mdi:radio", source: "", media_id: "", media_type: "radio" },
        { name: "Playlist", subtitle: "Music Assistant", icon: "mdi:playlist-music", source: "", media_id: "", media_type: "playlist" },
        { name: "Album", subtitle: "Music Assistant", icon: "mdi:album", source: "", media_id: "", media_type: "album" },
      ],
    },
    controls: {
      show_power: true,
      show_previous: true,
      show_play_pause: true,
      show_next: true,
      show_stop: false,
      show_mute: true,
      show_volume_buttons: true,
      show_shuffle: false,
      show_repeat: false,
      labels: false,
      order: ["power", "previous", "play_pause", "next", "volume_down", "volume_up", "mute", "shuffle", "repeat"],
    },
    volume: {
      show_slider: true,
      show_percent: true,
      orientation: "horizontal",
      gradient: true,
    },
    now_playing: {
      show_cover: true,
      cover_shape: "rounded",
      cover_size: 176,
      cover_spin: false,
      cover_pulse: true,
      blur_background: true,
      fallback_image: "",
      show_title: true,
      show_artist: true,
      show_album: true,
      show_progress: true,
      show_quality: true,
      show_provider: true,
      marquee: true,
    },
    queue: {
      show: false,
      limit: 4,
      actions: true,
    },
    search: {
      enabled: false,
      types: ["radio", "playlist", "album", "artist", "track"],
      placeholder: "Musik suchen",
    },
    layout: {
      height: 500,
      min_height: 360,
      max_width: "100%",
      preset_width: 190,
      gap: 18,
      padding: 22,
      columns: "minmax(150px, 190px) minmax(230px, 1fr) minmax(150px, 190px)",
      controls_position: "bottom",
      compact_breakpoint: 980,
      mobile_hide_cover: false,
      mobile_presets: "scroll",
    },
    style: {
      theme: "graphite",
      background: "linear-gradient(145deg, rgba(27,31,36,.96), rgba(8,10,14,.98))",
      accent: "#ffc108",
      active: "#00a188",
      inactive: "rgba(255,255,255,.44)",
      text: "#ffffff",
      muted: "rgba(255,255,255,.64)",
      border: "rgba(255,255,255,.12)",
      radius: 18,
      button_radius: 16,
      shadow: 0.42,
      glass: true,
      typography: {
        font_family: "inherit",
        title_size: 38,
        artist_size: 18,
        meta_size: 12,
        preset_name_size: 12,
        weight: 740,
      },
    },
    actions: {
      tap_action: { action: "more-info" },
      hold_action: { action: "none" },
      double_tap_action: { action: "none" },
    },
    expert: {
      custom_css: "",
      show_debug: false,
    },
  };

  const CONTROL_META = {
    power: ["mdi:power", "Power"],
    previous: ["mdi:skip-previous", "Zurück"],
    play_pause: ["mdi:play-pause", "Play"],
    next: ["mdi:skip-next", "Weiter"],
    stop: ["mdi:stop", "Stop"],
    volume_down: ["mdi:volume-minus", "Leiser"],
    volume_up: ["mdi:volume-plus", "Lauter"],
    mute: ["mdi:volume-mute", "Mute"],
    shuffle: ["mdi:shuffle", "Shuffle"],
    repeat: ["mdi:repeat", "Repeat"],
  };

  const THEMES = {
    graphite: {
      background: "linear-gradient(145deg, rgba(27,31,36,.96), rgba(8,10,14,.98))",
      accent: "#ffc108",
      active: "#00a188",
      border: "rgba(255,255,255,.12)",
    },
    broadcast: {
      background: "linear-gradient(145deg, rgba(38,28,22,.96), rgba(10,11,12,.98))",
      accent: "#ff7a3d",
      active: "#34d399",
      border: "rgba(255,122,61,.18)",
    },
    studio: {
      background: "linear-gradient(145deg, rgba(18,28,33,.96), rgba(7,10,13,.98))",
      accent: "#7dd3fc",
      active: "#facc15",
      border: "rgba(125,211,252,.16)",
    },
    minimal: {
      background: "var(--ha-card-background, var(--card-background-color, #fff))",
      accent: "var(--primary-color)",
      active: "var(--success-color, #00a188)",
      border: "var(--divider-color)",
    },
  };

  const clone = (value) => JSON.parse(JSON.stringify(value));
  const merge = (base, patch) => {
    if (!patch || typeof patch !== "object" || Array.isArray(patch)) return patch ?? clone(base);
    const out = clone(base);
    Object.entries(patch).forEach(([key, value]) => {
      if (value && typeof value === "object" && !Array.isArray(value) && out[key] && typeof out[key] === "object" && !Array.isArray(out[key])) {
        out[key] = merge(out[key], value);
      } else {
        out[key] = value;
      }
    });
    return out;
  };
  const fire = (node, type, detail = {}) => {
    node.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
  };
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
  const pct = (value) => `${Math.round(Number(value || 0) * 100)}%`;
  const entityName = (state) => state?.attributes?.friendly_name || state?.entity_id || "";
  const stateAttr = (state, ...keys) => keys.map((key) => state?.attributes?.[key]).find((value) => value !== undefined && value !== null && value !== "");
  const imageUrl = (hass, src) => {
    if (!src) return "";
    if (src.startsWith("http") || src.startsWith("/")) return src;
    return hass?.hassUrl ? hass.hassUrl(src) : src;
  };

  class MaestroCard extends HTMLElement {
    static getConfigElement() {
      return document.createElement("maestro-card-editor");
    }

    static getStubConfig(hass) {
      const entity = Object.keys(hass?.states || {}).find((id) => id.startsWith("media_player."));
      return merge(DEFAULT_CONFIG, { entity });
    }

    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._hass = null;
      this._config = clone(DEFAULT_CONFIG);
      this._searchResults = [];
      this._profileStatus = "";
    }

    setConfig(config) {
      if (!config) throw new Error("Maestro Card braucht eine Konfiguration.");
      this._config = merge(DEFAULT_CONFIG, config);
      this.render();
    }

    set hass(hass) {
      this._hass = hass;
      this.render();
    }

    getCardSize() {
      return Math.max(4, Math.ceil((this._config.layout?.height || 500) / 50));
    }

    get stateObj() {
      return this._hass?.states?.[this._config.entity];
    }

    render() {
      if (!this.shadowRoot || !this._config) return;
      const cfg = this._config;
      const st = this.stateObj;
      const attrs = st?.attributes || {};
      const title = stateAttr(st, "media_title", "media_content_id") || entityName(st) || cfg.name;
      const artist = stateAttr(st, "media_artist", "media_channel", "source") || "";
      const album = stateAttr(st, "media_album_name", "app_name", "media_content_type") || "";
      const provider = this.providerName(st);
      const cover = cfg.now_playing.show_cover ? this.coverUrl(st) : "";
      const playing = st?.state === "playing";
      const volume = Number(attrs.volume_level || 0);
      const muted = attrs.is_volume_muted === true;
      const presets = this.presets(st);
      const queue = this.queueItems(st);
      const theme = THEMES[cfg.style.theme] || {};
      const style = merge(cfg.style, theme);
      const activePreset = this.activePreset(presets, st);

      this.shadowRoot.innerHTML = `
        <style>${this.styles(style, cover)}</style>
        <ha-card class="maestro ${playing ? "is-playing" : ""}" @click="">
          <section class="shell" data-mode="${esc(cfg.mode)}">
            <div class="cover-pane ${cfg.now_playing.blur_background ? "has-blur" : ""}">
              ${cover ? `<img class="cover ${cfg.now_playing.cover_spin && playing ? "spin" : ""}" src="${esc(cover)}" alt="">` : `<div class="cover fallback"><ha-icon icon="mdi:music-circle"></ha-icon></div>`}
              <div class="status-line">
                <span>${esc(st?.state || "unavailable")}</span>
                ${cfg.music_assistant.show_provider && provider ? `<span>${esc(provider)}</span>` : ""}
              </div>
            </div>

            <main class="now">
              <div class="topbar">
                <button class="icon-button" data-action="more" title="Details"><ha-icon icon="mdi:dots-horizontal"></ha-icon></button>
                ${cfg.player.show_power ? `<button class="icon-button ${st?.state !== "off" ? "active" : ""}" data-control="power" title="Power"><ha-icon icon="mdi:power"></ha-icon></button>` : ""}
              </div>
              ${cfg.now_playing.show_title ? `<h2 class="${cfg.now_playing.marquee ? "marquee" : ""}"><span>${esc(title)}</span></h2>` : ""}
              ${cfg.now_playing.show_artist ? `<p class="artist">${esc(artist || cfg.name)}</p>` : ""}
              ${cfg.now_playing.show_album ? `<p class="album">${esc(album)}</p>` : ""}
              ${cfg.now_playing.show_progress ? this.renderProgress(st) : ""}
              ${cfg.now_playing.show_quality || cfg.player.show_source || cfg.player.show_sync_state ? this.renderChips(st, provider) : ""}
              ${cfg.volume.show_slider ? this.renderVolume(volume, muted) : ""}
              ${this.renderControls(st)}
              ${cfg.search.enabled ? this.renderSearch() : ""}
              ${cfg.queue.show ? this.renderQueue(queue) : ""}
            </main>

            <aside class="presets">
              <div class="preset-head">
                <span>Favoriten</span>
                <button class="icon-button small" data-refresh-favorites title="Neu laden"><ha-icon icon="mdi:refresh"></ha-icon></button>
              </div>
              <div class="preset-grid">
                ${presets.map((preset, index) => this.renderPreset(preset, index, activePreset === preset)).join("")}
              </div>
            </aside>
          </section>
          ${cfg.expert.show_debug ? `<pre class="debug">${esc(JSON.stringify({ entity: cfg.entity, state: st?.state, attributes: attrs }, null, 2))}</pre>` : ""}
        </ha-card>
      `;
      this.bind();
    }

    styles(style, cover) {
      const cfg = this._config;
      const layout = cfg.layout;
      const typo = cfg.style.typography;
      const shadow = Number(cfg.style.shadow || 0);
      return `
        :host {
          display: block;
          container-type: inline-size;
          --mc-background: ${style.background};
          --mc-accent: ${style.accent};
          --mc-active: ${style.active};
          --mc-inactive: ${style.inactive};
          --mc-text: ${style.text};
          --mc-muted: ${style.muted};
          --mc-border: ${style.border};
          --mc-radius: ${Number(cfg.style.radius)}px;
          --mc-button-radius: ${Number(cfg.style.button_radius)}px;
          --mc-padding: ${Number(layout.padding)}px;
          --mc-gap: ${Number(layout.gap)}px;
          --mc-cover-size: ${Number(cfg.now_playing.cover_size)}px;
          --mc-preset-width: ${Number(layout.preset_width)}px;
          --mc-shadow: 0 ${Math.round(24 * shadow)}px ${Math.round(70 * shadow)}px rgba(0,0,0,${Math.min(0.55, shadow)});
          font-family: ${typo.font_family || "inherit"};
        }
        ha-card {
          overflow: hidden;
          min-height: ${Number(layout.min_height)}px;
          height: min(${Number(layout.height)}px, 78vh);
          max-width: ${esc(layout.max_width)};
          border-radius: var(--mc-radius);
          border: 1px solid var(--mc-border);
          background: var(--mc-background);
          color: var(--mc-text);
          box-shadow: var(--mc-shadow), inset 0 1px 0 rgba(255,255,255,.06);
          position: relative;
        }
        ha-card::before {
          content: "";
          position: absolute;
          inset: 0;
          background:
            ${cover ? `radial-gradient(circle at 18% 26%, rgba(255,255,255,.10), transparent 28%),` : ""}
            linear-gradient(90deg, rgba(255,255,255,.04), transparent 42%);
          pointer-events: none;
        }
        .shell {
          position: relative;
          z-index: 1;
          box-sizing: border-box;
          height: 100%;
          display: grid;
          grid-template-columns: ${esc(layout.columns)};
          gap: var(--mc-gap);
          padding: var(--mc-padding);
        }
        .cover-pane, .now, .presets { min-width: 0; overflow: hidden; }
        .cover-pane {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 16px;
          position: relative;
        }
        .cover {
          width: min(var(--mc-cover-size), 100%);
          max-height: min(var(--mc-cover-size), 26vh);
          aspect-ratio: 1;
          object-fit: cover;
          border-radius: ${cfg.now_playing.cover_shape === "circle" ? "50%" : cfg.now_playing.cover_shape === "square" ? "4px" : "22px"};
          box-shadow: 0 18px 46px rgba(0,0,0,.34);
          border: 1px solid rgba(255,255,255,.12);
        }
        .cover.fallback {
          display: grid;
          place-items: center;
          background: rgba(255,255,255,.08);
        }
        .cover.fallback ha-icon { --mdc-icon-size: 86px; color: var(--mc-accent); }
        .is-playing .cover { animation: ${cfg.now_playing.cover_pulse ? "pulse 3.6s ease-in-out infinite" : "none"}; }
        .cover.spin { animation: spin 18s linear infinite; }
        .status-line {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 8px;
          color: var(--mc-muted);
          font-size: ${Number(typo.meta_size)}px;
          text-transform: uppercase;
          letter-spacing: 0;
        }
        .status-line span {
          border: 1px solid var(--mc-border);
          border-radius: 999px;
          padding: 5px 9px;
          background: rgba(255,255,255,.05);
        }
        .now { display: flex; flex-direction: column; justify-content: center; gap: 9px; overflow: hidden; }
        .topbar { display: flex; justify-content: flex-end; gap: 8px; min-height: 36px; }
        h2 {
          margin: 0;
          color: var(--mc-text);
          font-size: ${Number(typo.title_size)}px;
          line-height: 1.02;
          letter-spacing: 0;
          font-weight: ${Number(typo.weight)};
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .marquee span { display: inline-block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
        .artist, .album {
          margin: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .artist { font-size: ${Number(typo.artist_size)}px; color: var(--mc-text); }
        .album { font-size: ${Number(typo.meta_size)}px; color: var(--mc-muted); }
        .chips, .controls, .queue-actions { display: flex; flex-wrap: wrap; gap: 8px; }
        .chip {
          font-size: ${Number(typo.meta_size)}px;
          color: var(--mc-muted);
          border: 1px solid var(--mc-border);
          border-radius: 999px;
          padding: 6px 10px;
          background: rgba(255,255,255,.05);
        }
        .progress, .volume-wrap { display: grid; gap: 7px; }
        .bar {
          height: 6px;
          overflow: hidden;
          border-radius: 999px;
          background: rgba(255,255,255,.12);
        }
        .bar span {
          display: block;
          height: 100%;
          width: var(--value);
          border-radius: inherit;
          background: linear-gradient(90deg, var(--mc-accent), var(--mc-active));
        }
        .progress meta, .volume-meta {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          font-size: ${Number(typo.meta_size)}px;
          color: var(--mc-muted);
        }
        .volume-meta span { white-space: nowrap; }
        input[type="range"] {
          width: 100%;
          accent-color: var(--mc-accent);
        }
        button {
          border: 0;
          color: var(--mc-text);
          background: none;
          font: inherit;
          cursor: pointer;
        }
        .icon-button, .control {
          display: inline-grid;
          place-items: center;
          width: 42px;
          height: 42px;
          border-radius: var(--mc-button-radius);
          border: 1px solid var(--mc-border);
          background: rgba(255,255,255,.065);
          transition: transform .16s ease, border-color .16s ease, background .16s ease;
        }
        .icon-button:hover, .control:hover, .preset:hover { transform: translateY(-1px); border-color: color-mix(in srgb, var(--mc-accent), white 8%); }
        .icon-button:active, .control:active, .preset:active { transform: scale(.98); }
        .icon-button.active, .control.active { color: var(--mc-accent); border-color: color-mix(in srgb, var(--mc-accent), transparent 42%); }
        .icon-button.small { width: 32px; height: 32px; border-radius: 11px; }
        .control.primary {
          width: 72px;
          color: #101214;
          background: linear-gradient(135deg, var(--mc-accent), var(--mc-active));
          border-color: transparent;
        }
        .control span { display: none; }
        .controls.labels .control {
          width: auto;
          grid-template-columns: 24px auto;
          gap: 6px;
          padding: 0 12px;
        }
        .controls.labels .control span { display: block; font-size: 12px; }
        .search { display: grid; gap: 8px; margin-top: 4px; }
        .search input {
          box-sizing: border-box;
          width: 100%;
          height: 38px;
          border-radius: 14px;
          border: 1px solid var(--mc-border);
          color: var(--mc-text);
          background: rgba(255,255,255,.07);
          padding: 0 12px;
          outline: none;
        }
        .search-results, .queue-list {
          display: grid;
          gap: 6px;
          max-height: 112px;
          overflow: auto;
        }
        .result, .queue-item {
          display: grid;
          grid-template-columns: 24px minmax(0, 1fr) auto;
          align-items: center;
          gap: 8px;
          min-height: 32px;
          color: var(--mc-muted);
          border: 1px solid var(--mc-border);
          border-radius: 12px;
          background: rgba(255,255,255,.045);
          padding: 5px 8px;
          text-align: left;
        }
        .result ha-icon, .queue-item ha-icon { --mdc-icon-size: 20px; }
        .queue-item button ha-icon { --mdc-icon-size: 18px; }
        .queue-title, .result-title { color: var(--mc-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .queue-subtitle, .result-subtitle { font-size: 11px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .presets { display: flex; flex-direction: column; min-width: 0; }
        .preset-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
          color: var(--mc-muted);
          font-size: ${Number(typo.meta_size)}px;
          text-transform: uppercase;
        }
        .preset-grid {
          display: grid;
          grid-template-columns: repeat(${Number(cfg.presets.columns)}, minmax(0, 1fr));
          gap: 8px;
          overflow: auto;
          padding-right: 2px;
        }
        .preset {
          min-height: 86px;
          display: grid;
          grid-template-rows: 1fr auto auto;
          justify-items: center;
          gap: 4px;
          border-radius: ${cfg.style.button_radius}px;
          border: 1px solid var(--mc-border);
          background: rgba(255,255,255,.06);
          color: var(--mc-text);
          padding: 9px 7px;
          text-align: center;
          overflow: hidden;
        }
        .preset.active {
          border-color: color-mix(in srgb, var(--mc-active), white 10%);
          box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--mc-active), transparent 58%);
        }
        .preset-logo {
          width: ${Number(cfg.presets.logo_size)}px;
          max-width: 100%;
          height: 36px;
          object-fit: contain;
          border-radius: ${cfg.presets.logo_shape === "circle" ? "50%" : cfg.presets.logo_shape === "square" ? "4px" : "10px"};
        }
        .preset ha-icon { color: var(--mc-accent); --mdc-icon-size: 32px; }
        .preset-name {
          width: 100%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: ${Number(typo.preset_name_size)}px;
          font-weight: ${Number(typo.weight)};
        }
        .preset-subtitle {
          width: 100%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 10px;
          color: var(--mc-muted);
        }
        .debug {
          position: absolute;
          inset: auto 10px 10px 10px;
          max-height: 180px;
          overflow: auto;
          padding: 10px;
          border-radius: 10px;
          background: rgba(0,0,0,.72);
          color: #fff;
          z-index: 2;
          font-size: 11px;
        }
        @container (max-width: 940px) {
          ha-card { height: auto; min-height: ${Number(layout.min_height)}px; }
          .shell {
            grid-template-columns: minmax(120px, 170px) minmax(210px, 1fr);
            grid-template-areas:
              "cover now"
              "presets presets";
            align-content: start;
          }
          .cover-pane { grid-area: cover; justify-content: start; }
          .now { grid-area: now; justify-content: start; }
          .presets { grid-area: presets; min-height: 0; }
          .cover { width: min(150px, 100%); max-height: 150px; }
          .preset-grid {
            grid-template-columns: repeat(auto-fit, minmax(112px, 1fr));
            max-height: 124px;
          }
          .preset { min-height: 78px; }
          h2 { font-size: min(${Number(typo.title_size)}px, 28px); white-space: normal; }
        }
        @media (max-width: ${Number(layout.compact_breakpoint)}px) {
          ha-card { height: auto; min-height: ${Number(layout.min_height)}px; }
          .shell {
            grid-template-columns: 1fr;
            grid-template-rows: ${cfg.layout.mobile_hide_cover ? "" : "auto"} auto auto;
          }
          ${cfg.layout.mobile_hide_cover ? ".cover-pane { display: none; }" : ""}
          .preset-grid {
            grid-template-columns: ${cfg.layout.mobile_presets === "scroll" ? "repeat(6, minmax(118px, 1fr))" : `repeat(${Math.min(2, Number(cfg.presets.columns))}, minmax(0,1fr))`};
            overflow-x: auto;
          }
          h2 { font-size: min(${Number(typo.title_size)}px, 32px); }
        }
        @keyframes pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.025); } }
        @keyframes spin { to { transform: rotate(360deg); } }
        ${cfg.expert.custom_css || ""}
      `;
    }

    bind() {
      this.shadowRoot.querySelectorAll("[data-control]").forEach((button) => {
        button.addEventListener("click", (ev) => {
          ev.stopPropagation();
          this.control(button.dataset.control);
        });
      });
      this.shadowRoot.querySelectorAll("[data-preset]").forEach((button) => {
        button.addEventListener("click", (ev) => {
          ev.stopPropagation();
          this.playPreset(this.presets(this.stateObj)[Number(button.dataset.preset)]);
        });
      });
      const slider = this.shadowRoot.querySelector("[data-volume]");
      if (slider) slider.addEventListener("change", () => this.setVolume(Number(slider.value) / 100));
      const search = this.shadowRoot.querySelector("[data-search]");
      if (search) search.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") this.search(search.value);
      });
      this.shadowRoot.querySelectorAll("[data-result]").forEach((button) => {
        button.addEventListener("click", () => this.playPreset(this._searchResults[Number(button.dataset.result)]));
      });
      this.shadowRoot.querySelector("[data-action='more']")?.addEventListener("click", (ev) => {
        ev.stopPropagation();
        fire(this, "hass-more-info", { entityId: this._config.entity });
      });
      this.shadowRoot.querySelector("[data-refresh-favorites]")?.addEventListener("click", (ev) => {
        ev.stopPropagation();
        this.refreshFavorites();
      });
    }

    renderControls(st) {
      const cfg = this._config.controls;
      const visible = new Set(Object.entries(cfg).filter(([key, value]) => key.startsWith("show_") && value).map(([key]) => key.replace("show_", "")));
      if (cfg.show_volume_buttons) {
        visible.add("volume_down");
        visible.add("volume_up");
      }
      const order = cfg.order || DEFAULT_CONFIG.controls.order;
      return `<div class="controls ${cfg.labels ? "labels" : ""}">
        ${order.filter((name) => visible.has(name) || name === "play_pause").map((name) => {
          const [icon, label] = CONTROL_META[name] || ["mdi:circle", name];
          const primary = name === "play_pause";
          const active = (name === "shuffle" && st?.attributes?.shuffle) || (name === "repeat" && st?.attributes?.repeat !== "off");
          return `<button class="control ${primary ? "primary" : ""} ${active ? "active" : ""}" data-control="${esc(name)}" title="${esc(label)}"><ha-icon icon="${esc(icon)}"></ha-icon><span>${esc(label)}</span></button>`;
        }).join("")}
      </div>`;
    }

    renderProgress(st) {
      const duration = Number(st?.attributes?.media_duration || 0);
      const position = Number(st?.attributes?.media_position || 0);
      const value = duration > 0 ? Math.min(100, Math.round((position / duration) * 100)) : 0;
      return `<div class="progress">
        <div class="bar" style="--value:${value}%"><span></span></div>
        <meta><span>${this.formatTime(position)}</span><span>${duration ? this.formatTime(duration) : ""}</span></meta>
      </div>`;
    }

    renderChips(st, provider) {
      const chips = [];
      if (this._config.player.show_source && st?.attributes?.source) chips.push(st.attributes.source);
      if (this._config.now_playing.show_quality) {
        const quality = stateAttr(st, "media_bitrate", "audio_format", "sample_rate", "bit_depth");
        if (quality) chips.push(quality);
      }
      if (this._config.now_playing.show_provider && provider) chips.push(provider);
      if (this._config.player.show_sync_state) {
        const group = stateAttr(st, "group_members", "mass_player_group");
        if (Array.isArray(group) && group.length > 1) chips.push(`${group.length} Player`);
      }
      return chips.length ? `<div class="chips">${chips.map((chip) => `<span class="chip">${esc(chip)}</span>`).join("")}</div>` : "";
    }

    renderVolume(volume, muted) {
      return `<div class="volume-wrap">
        <input data-volume type="range" min="0" max="${Math.round((this._config.player.max_volume || 1) * 100)}" value="${Math.round(volume * 100)}" title="Lautstärke">
        <div class="volume-meta"><span>${muted ? "Stumm" : "Lautstärke"}</span><span>${pct(volume)}</span></div>
      </div>`;
    }

    renderSearch() {
      return `<div class="search">
        <input data-search placeholder="${esc(this._config.search.placeholder)}">
        ${this._searchResults.length ? `<div class="search-results">${this._searchResults.map((item, index) => `
          <button class="result" data-result="${index}">
            <ha-icon icon="${esc(item.icon || this.iconForType(item.media_type))}"></ha-icon>
            <span><span class="result-title">${esc(item.name)}</span><span class="result-subtitle">${esc(item.subtitle || item.media_type || "")}</span></span>
            <ha-icon icon="mdi:play"></ha-icon>
          </button>`).join("")}</div>` : ""}
      </div>`;
    }

    renderQueue(items) {
      if (!items.length) return "";
      return `<div class="queue-list">${items.slice(0, this._config.queue.limit).map((item) => `
        <div class="queue-item">
          <ha-icon icon="${esc(item.icon || "mdi:music-note")}"></ha-icon>
          <span><span class="queue-title">${esc(item.title || item.name)}</span><span class="queue-subtitle">${esc(item.artist || item.subtitle || "")}</span></span>
          ${this._config.queue.actions ? `<button data-control="next" title="Weiter"><ha-icon icon="mdi:skip-next"></ha-icon></button>` : ""}
        </div>`).join("")}</div>`;
    }

    renderPreset(preset, index, active) {
      const logo = imageUrl(this._hass, preset.logo || preset.image || "");
      return `<button class="preset ${active ? "active" : ""}" data-preset="${index}" title="${esc(preset.name)}">
        ${logo ? `<img class="preset-logo" src="${esc(logo)}" alt="">` : `<ha-icon icon="${esc(preset.icon || this.iconForType(preset.media_type))}"></ha-icon>`}
        <span class="preset-name">${esc(preset.name)}</span>
        ${this._config.presets.show_subtitle ? `<span class="preset-subtitle">${esc(preset.subtitle || preset.media_type || "")}</span>` : ""}
      </button>`;
    }

    presets(st) {
      const manual = this._config.presets.items || [];
      if (this._config.presets.source === "source_list") {
        const sources = st?.attributes?.source_list;
        if (Array.isArray(sources) && sources.length) {
          return sources.map((source) => ({
            name: source,
            subtitle: "Quelle",
            source,
            media_type: "source",
            icon: this.iconForType(source),
          }));
        }
        return manual;
      }
      if (this._config.presets.source !== "music_assistant_favorites") return manual;
      const attrs = st?.attributes || {};
      const candidates = [attrs.mass_favorites, attrs.favorites, attrs.media_library_favorites, attrs.radio_favorites].find(Array.isArray) || [];
      const auto = candidates.map((item) => ({
        name: item.name || item.title || item.media_title || "Favorite",
        subtitle: item.artist || item.provider || item.media_type || "",
        logo: item.image || item.thumbnail || item.logo || "",
        source: item.source || "",
        media_id: item.media_id || item.uri || item.item_id || item.id || "",
        media_type: item.media_type || item.type || "music",
        icon: this.iconForType(item.media_type || item.type),
      })).filter((item) => item.media_id || item.name);
      return auto.length ? auto : manual;
    }

    queueItems(st) {
      const attrs = st?.attributes || {};
      const queue = [attrs.queue, attrs.mass_queue, attrs.media_queue].find(Array.isArray) || [];
      return queue.map((item) => ({
        title: item.title || item.name || item.media_title,
        artist: item.artist || item.media_artist,
        icon: this.iconForType(item.media_type || item.type),
      }));
    }

    activePreset(presets, st) {
      const current = [stateAttr(st, "media_content_id", "source", "media_title"), stateAttr(st, "media_channel")].filter(Boolean).map(String);
      return presets.find((preset) => current.some((value) => [preset.media_id, preset.source, preset.name].filter(Boolean).some((candidate) => value.includes(String(candidate)))));
    }

    providerName(st) {
      return stateAttr(st, "provider", "media_provider", "mass_provider", "app_name") || (this._config.music_assistant.enabled ? "Music Assistant" : "");
    }

    coverUrl(st) {
      const src = stateAttr(st, "entity_picture", "media_image_url", "album_art") || this._config.now_playing.fallback_image;
      return imageUrl(this._hass, src);
    }

    iconForType(type = "") {
      const key = String(type).toLowerCase();
      if (key.includes("radio")) return "mdi:radio";
      if (key.includes("playlist")) return "mdi:playlist-music";
      if (key.includes("album")) return "mdi:album";
      if (key.includes("artist")) return "mdi:account-music";
      if (key.includes("track") || key.includes("song")) return "mdi:music-note";
      return "mdi:music";
    }

    formatTime(seconds) {
      const safe = Math.max(0, Math.floor(Number(seconds || 0)));
      const min = Math.floor(safe / 60);
      const sec = String(safe % 60).padStart(2, "0");
      return `${min}:${sec}`;
    }

    async callService(domain, service, serviceData = {}) {
      if (!this._hass || !this._config.entity) return;
      await this._hass.callService(domain, service, { entity_id: this._config.entity, ...serviceData });
    }

    control(name) {
      const st = this.stateObj;
      const step = Number(this._config.player.volume_step || 0.04);
      const volume = Number(st?.attributes?.volume_level || 0);
      const muted = st?.attributes?.is_volume_muted === true;
      const repeat = st?.attributes?.repeat || "off";
      const map = {
        power: () => this.callService("media_player", st?.state === "off" ? "turn_on" : "turn_off"),
        previous: () => this.callService("media_player", "media_previous_track"),
        play_pause: () => this.callService("media_player", "media_play_pause"),
        next: () => this.callService("media_player", "media_next_track"),
        stop: () => this.callService("media_player", "media_stop"),
        volume_down: () => this.setVolume(volume - step),
        volume_up: () => this.setVolume(volume + step),
        mute: () => this.callService("media_player", "volume_mute", { is_volume_muted: !muted }),
        shuffle: () => this.callService("media_player", "shuffle_set", { shuffle: !st?.attributes?.shuffle }),
        repeat: () => this.callService("media_player", "repeat_set", { repeat: repeat === "off" ? "all" : "off" }),
      };
      map[name]?.();
    }

    setVolume(value) {
      const max = Number(this._config.player.max_volume || 1);
      const level = Math.max(0, Math.min(max, value));
      this.callService("media_player", "volume_set", { volume_level: level });
    }

    async playPreset(preset) {
      if (!preset) return;
      if (Number.isFinite(Number(this._config.player.start_volume))) await this.setVolume(Number(this._config.player.start_volume));
      if (preset.service) {
        const [domain, service] = String(preset.service).split(".");
        if (domain && service) return this._hass.callService(domain, service, preset.service_data || {});
      }
      const source = preset.source || (!preset.media_id && this.isKnownSource(preset.name) ? preset.name : "");
      if (source) {
        await this.callService("media_player", "select_source", { source });
        return;
      }
      const media_content_id = preset.media_id || "";
      const media_content_type = preset.media_type || "music";
      if (!media_content_id) return;
      const data = { media_content_id, media_content_type };
      if (this._config.music_assistant.queue_mode && this._config.music_assistant.queue_mode !== "none") {
        data.enqueue = this._config.music_assistant.queue_mode;
      }
      await this.callService("media_player", "play_media", data);
    }

    async search(query) {
      const value = String(query || "").trim();
      if (!value) return;
      const manual = this.presets(this.stateObj).filter((item) => `${item.name} ${item.subtitle} ${item.media_type}`.toLowerCase().includes(value.toLowerCase()));
      this._searchResults = manual.slice(0, 8);
      this.render();
      try {
        const result = await this._hass.callWS({
          type: "maestro_card/search",
          query: value,
          media_types: this._config.search.types,
          entity_id: this._config.entity,
        });
        if (Array.isArray(result?.items)) {
          this._searchResults = result.items.slice(0, 8);
          this.render();
        }
      } catch (_err) {
        // Optional companion integration is not installed; manual search remains available.
      }
    }

    async refreshFavorites() {
      try {
        const result = await this._hass.callWS({ type: "maestro_card/favorites", entity_id: this._config.entity });
        if (Array.isArray(result?.items) && result.items.length) {
          this._config = merge(this._config, { presets: { source: "manual", items: result.items } });
          fire(this, "config-changed", { config: this._config });
        }
      } catch (_err) {
        this.render();
      }
    }

    isKnownSource(source) {
      return Array.isArray(this.stateObj?.attributes?.source_list) && this.stateObj.attributes.source_list.includes(source);
    }
  }

  class MaestroCardEditor extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._config = clone(DEFAULT_CONFIG);
      this._tab = "player";
    }

    setConfig(config) {
      this._config = merge(DEFAULT_CONFIG, config);
      this.render();
    }

    set hass(hass) {
      this._hass = hass;
      this.render();
    }

    render() {
      const tabs = [
        ["player", "Player"],
        ["favorites", "Favoriten"],
        ["playback", "Wiedergabe"],
        ["queue", "Queue"],
        ["search", "Suche"],
        ["layout", "Layout"],
        ["design", "Design"],
        ["actions", "Aktionen"],
        ["expert", "Experte"],
      ];
      this.shadowRoot.innerHTML = `
        <style>${this.editorStyles()}</style>
        <div class="editor">
          <label class="tab-picker">Bereich
            <select data-editor-tab>
              ${tabs.map(([id, label]) => `<option value="${id}" ${this._tab === id ? "selected" : ""}>${label}</option>`).join("")}
            </select>
          </label>
          <section>${this.renderTab()}</section>
        </div>
      `;
      this.shadowRoot.querySelector("[data-editor-tab]")?.addEventListener("change", (ev) => {
        this._tab = ev.target.value;
        this.render();
      });
      this.shadowRoot.querySelectorAll("[data-path]").forEach((input) => {
        input.addEventListener(input.type === "checkbox" ? "change" : "input", () => this.updateFromInput(input));
      });
      this.shadowRoot.querySelectorAll("[data-preset-action]").forEach((button) => {
        button.addEventListener("click", () => this.presetAction(button.dataset.presetAction, Number(button.dataset.index)));
      });
    }

    renderTab() {
      const c = this._config;
      const fields = {
        player: [
          this.entityPicker("entity", "Media Player Entity"),
          this.text("name", "Kartenname"),
          this.select("mode", "Modus", ["wallpanel", "radio", "album", "queue", "mini", "multiroom"]),
          this.details("Music Assistant & Player", [
            this.toggle("music_assistant.enabled", "Music Assistant Optimierung"),
            this.toggle("music_assistant.auto_favorites", "Favoriten automatisch nutzen"),
            this.select("music_assistant.queue_mode", "Queue Modus", ["none", "replace", "play", "next", "add"]),
            this.number("player.volume_step", "Lautstärke-Schritt", 0.01, 0.2, 0.01),
            this.number("player.max_volume", "Maximale Lautstärke", 0.1, 1, 0.01),
            this.number("player.start_volume", "Startlautstärke pro Preset", 0, 1, 0.01),
            this.toggle("player.allow_grouping", "Gruppieren erlauben"),
            this.toggle("player.show_sync_state", "Sync Status anzeigen"),
          ]),
        ],
        favorites: [
          this.select("presets.source", "Preset Quelle", ["source_list", "manual", "music_assistant_favorites"]),
          this.renderPresetEditor(c.presets.items || []),
          this.details("Darstellung", [
            this.number("presets.columns", "Preset Spalten", 1, 6, 1),
            this.number("presets.logo_size", "Logo Größe", 32, 140, 1),
            this.select("presets.logo_shape", "Logo Form", ["rounded", "square", "circle"]),
            this.toggle("presets.show_subtitle", "Untertitel anzeigen"),
            this.toggle("presets.active_highlight", "Aktiven Sender hervorheben"),
          ]),
        ],
        playback: [
          this.toggle("now_playing.show_cover", "Cover anzeigen"),
          this.toggle("now_playing.show_title", "Titel anzeigen"),
          this.toggle("now_playing.show_artist", "Künstler anzeigen"),
          this.toggle("now_playing.show_album", "Album anzeigen"),
          this.toggle("now_playing.show_progress", "Fortschritt anzeigen"),
          this.toggle("volume.show_slider", "Lautstärke Slider"),
          this.details("Cover & Details", [
            this.number("now_playing.cover_size", "Cover Größe", 80, 360, 1),
            this.select("now_playing.cover_shape", "Cover Form", ["rounded", "square", "circle"]),
            this.toggle("now_playing.cover_pulse", "Cover Puls bei Wiedergabe"),
            this.toggle("now_playing.cover_spin", "Cover rotieren"),
            this.toggle("now_playing.blur_background", "Artwork Hintergrund"),
            this.text("now_playing.fallback_image", "Fallback Bild"),
            this.toggle("now_playing.show_quality", "Qualität anzeigen"),
            this.toggle("volume.show_percent", "Prozent anzeigen"),
          ]),
        ],
        queue: [
          this.toggle("controls.show_previous", "Zurück Button"),
          this.toggle("controls.show_play_pause", "Play/Pause Button"),
          this.toggle("controls.show_next", "Weiter Button"),
          this.toggle("controls.show_mute", "Mute Button"),
          this.toggle("controls.show_volume_buttons", "Lautstärke Buttons"),
          this.details("Weitere Buttons & Queue", [
            this.toggle("controls.show_stop", "Stop Button"),
            this.toggle("controls.show_shuffle", "Shuffle Button"),
            this.toggle("controls.show_repeat", "Repeat Button"),
            this.toggle("controls.labels", "Button Labels"),
            this.toggle("queue.show", "Queue anzeigen"),
            this.number("queue.limit", "Queue Einträge", 1, 12, 1),
            this.toggle("queue.actions", "Queue Aktionen anzeigen"),
          ]),
        ],
        search: [
          this.toggle("search.enabled", "Suche aktivieren"),
          this.text("search.placeholder", "Suchfeld Text"),
          this.text("search.types", "Suchtypen, kommagetrennt"),
        ],
        layout: [
          this.number("layout.height", "Kartenhöhe", 260, 900, 1),
          this.number("layout.gap", "Abstand", 0, 60, 1),
          this.number("layout.padding", "Innenabstand", 0, 60, 1),
          this.details("Erweitertes Layout", [
            this.number("layout.min_height", "Mindesthöhe", 180, 700, 1),
            this.text("layout.max_width", "Max Breite"),
            this.text("layout.columns", "Desktop Spalten"),
            this.number("layout.preset_width", "Preset Breite", 120, 420, 1),
            this.number("layout.compact_breakpoint", "Mobile Breakpoint", 360, 1200, 1),
            this.toggle("layout.mobile_hide_cover", "Cover mobil ausblenden"),
            this.select("layout.mobile_presets", "Mobile Presets", ["scroll", "grid"]),
          ]),
        ],
        design: [
          this.select("style.theme", "Theme", Object.keys(THEMES)),
          this.color("style.accent", "Akzentfarbe"),
          this.color("style.active", "Aktivfarbe"),
          this.number("style.radius", "Kartenradius", 0, 40, 1),
          this.details("Farben & Schrift", [
            this.color("style.text", "Textfarbe"),
            this.color("style.muted", "Sekundärtext"),
            this.text("style.background", "Hintergrund"),
            this.text("style.border", "Rahmen"),
            this.number("style.button_radius", "Buttonradius", 0, 30, 1),
            this.number("style.shadow", "Schatten", 0, 1, 0.01),
            this.text("style.typography.font_family", "Schriftfamilie"),
            this.number("style.typography.title_size", "Titelgröße", 18, 72, 1),
            this.number("style.typography.artist_size", "Künstlergröße", 10, 32, 1),
            this.number("style.typography.meta_size", "Metagröße", 8, 20, 1),
            this.number("style.typography.preset_name_size", "Preset Textgröße", 8, 20, 1),
          ]),
        ],
        actions: [
          this.text("actions.tap_action.action", "Tap Action"),
          this.text("actions.hold_action.action", "Hold Action"),
          this.text("actions.double_tap_action.action", "Double Tap Action"),
          this.text("controls.order", "Button Reihenfolge, kommagetrennt"),
        ],
        expert: [
          this.toggle("expert.show_debug", "Debug anzeigen"),
          this.textarea("expert.custom_css", "Eigenes CSS"),
          `<details><summary>YAML Beispiel</summary><pre>${esc(this.yamlExample())}</pre></details>`,
        ],
      };
      return (fields[this._tab] || []).join("");
    }

    editorStyles() {
      return `
        .editor { display: grid; gap: 10px; color: var(--primary-text-color); }
        section { display: grid; gap: 8px; }
        label { display: grid; gap: 4px; font-size: 12px; color: var(--secondary-text-color); }
        input, select, textarea {
          box-sizing: border-box;
          width: 100%;
          min-height: 32px;
          border: 1px solid var(--divider-color);
          border-radius: 8px;
          padding: 5px 9px;
          background: var(--card-background-color);
          color: var(--primary-text-color);
        }
        textarea { min-height: 90px; font-family: monospace; }
        .toggle { grid-template-columns: auto 1fr; align-items: center; }
        .toggle input { width: auto; min-height: auto; }
        details {
          border: 1px solid var(--divider-color);
          border-radius: 8px;
          padding: 8px;
          background: var(--secondary-background-color);
        }
        summary { cursor: pointer; font-size: 13px; font-weight: 600; }
        .details-body { display: grid; gap: 8px; margin-top: 8px; }
        .preset-editor { display: grid; gap: 8px; }
        .preset-row { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; align-items: end; border: 1px solid var(--divider-color); border-radius: 8px; padding: 8px; }
        .preset-row button { min-width: 36px; }
        .preset-row button, .add {
          min-height: 32px;
          border: 1px solid var(--divider-color);
          border-radius: 8px;
          background: var(--secondary-background-color);
          color: var(--primary-text-color);
          cursor: pointer;
        }
        pre { white-space: pre-wrap; overflow: auto; }
      `;
    }

    field(path, label, type = "text", attrs = "") {
      const value = this.get(path);
      return `<label>${label}<input data-path="${esc(path)}" type="${type}" value="${esc(Array.isArray(value) ? value.join(", ") : value ?? "")}" ${attrs}></label>`;
    }
    text(path, label) { return this.field(path, label); }
    color(path, label) { return this.field(path, label, "color"); }
    number(path, label, min, max, step) { return this.field(path, label, "number", `min="${min}" max="${max}" step="${step}"`); }
    textarea(path, label) { return `<label>${label}<textarea data-path="${esc(path)}">${esc(this.get(path) ?? "")}</textarea></label>`; }
    toggle(path, label) { return `<label class="toggle"><input data-path="${esc(path)}" type="checkbox" ${this.get(path) ? "checked" : ""}>${label}</label>`; }
    details(label, fields) { return `<details><summary>${esc(label)}</summary><div class="details-body">${fields.join("")}</div></details>`; }
    select(path, label, options) {
      const value = this.get(path);
      return `<label>${label}<select data-path="${esc(path)}">${options.map((opt) => `<option value="${esc(opt)}" ${value === opt ? "selected" : ""}>${esc(opt)}</option>`).join("")}</select></label>`;
    }
    entityPicker(path, label) {
      const entities = Object.keys(this._hass?.states || {}).filter((id) => id.startsWith("media_player.")).sort();
      return `<label>${label}<select data-path="${esc(path)}"><option value="">Bitte wählen</option>${entities.map((id) => `<option value="${esc(id)}" ${this.get(path) === id ? "selected" : ""}>${esc(id)}</option>`).join("")}</select></label>`;
    }

    renderPresetEditor(items) {
      return `<div class="preset-editor">
        ${items.map((item, index) => `<div class="preset-row">
          <label>Name<input data-path="presets.items.${index}.name" value="${esc(item.name || "")}"></label>
          <label>Quelle<input data-path="presets.items.${index}.source" value="${esc(item.source || "")}"></label>
          <label>Media ID<input data-path="presets.items.${index}.media_id" value="${esc(item.media_id || "")}"></label>
          <label>Typ<input data-path="presets.items.${index}.media_type" value="${esc(item.media_type || "radio")}"></label>
          <button data-preset-action="up" data-index="${index}" title="Hoch">↑</button>
          <button data-preset-action="remove" data-index="${index}" title="Entfernen">×</button>
        </div>`).join("")}
        <button class="add" data-preset-action="add" data-index="-1">Preset hinzufügen</button>
      </div>`;
    }

    updateFromInput(input) {
      const path = input.dataset.path;
      let value = input.type === "checkbox" ? input.checked : input.value;
      if (input.type === "number") value = input.value === "" ? null : Number(input.value);
      if (["search.types", "controls.order"].includes(path)) value = String(value).split(",").map((part) => part.trim()).filter(Boolean);
      this.set(path, value);
      fire(this, "config-changed", { config: this._config });
    }

    presetAction(action, index) {
      const items = clone(this._config.presets.items || []);
      if (action === "add") items.push({ name: "Neues Preset", source: "", media_id: "", media_type: "radio", icon: "mdi:radio" });
      if (action === "remove") items.splice(index, 1);
      if (action === "up" && index > 0) [items[index - 1], items[index]] = [items[index], items[index - 1]];
      this.set("presets.items", items);
      fire(this, "config-changed", { config: this._config });
      this.render();
    }

    get(path) {
      return String(path).split(".").reduce((obj, key) => obj?.[key], this._config);
    }

    set(path, value) {
      const parts = String(path).split(".");
      let obj = this._config;
      while (parts.length > 1) {
        const key = parts.shift();
        if (!obj[key] || typeof obj[key] !== "object") obj[key] = {};
        obj = obj[key];
      }
      obj[parts[0]] = value;
    }

    yamlExample() {
      return `type: custom:maestro-card
entity: ${this._config.entity || "media_player.wohnzimmer"}
music_assistant:
  auto_favorites: true
  queue_mode: replace
presets:
  source: music_assistant_favorites
layout:
  mode: wallpanel
  height: ${this._config.layout.height}`;
    }
  }

  if (!customElements.get("maestro-card")) customElements.define("maestro-card", MaestroCard);
  if (!customElements.get("maestro-card-editor")) customElements.define("maestro-card-editor", MaestroCardEditor);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: "maestro-card",
    name: "Maestro Card",
    description: "Music Assistant optimierte Radio- und Player-Karte mit Editor.",
    preview: true,
    documentationURL: "https://github.com/local/maestro-card",
  });
  console.info(`%c MAESTRO-CARD %c v${CARD_VERSION} `, "color: white; background: #111; font-weight: 700;", "color: #111; background: #ffc108; font-weight: 700;");
})();
