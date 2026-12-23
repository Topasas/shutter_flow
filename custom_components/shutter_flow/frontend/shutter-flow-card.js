const DOMAIN = "shutter_flow";
const CARD_TAG = "shutter-flow-card";
const EDITOR_TAG = "shutter-flow-card-editor";

const COVER_FEATURES = {
  OPEN: 1,
  CLOSE: 2,
  SET_POSITION: 4,
  STOP: 8,
};

class ShutterFlowCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._busy = false;
    this._error = "";
  }

  static getConfigElement() {
    return document.createElement(EDITOR_TAG);
  }

  static getStubConfig(hass) {
    const shutter = Object.values(hass.states).find(
      (state) =>
        state.entity_id.startsWith("cover.") &&
        state.attributes.device_class === "shutter",
    );
    return shutter ? { entity: shutter.entity_id } : {};
  }

  setConfig(config) {
    if (!config || typeof config !== "object") {
      throw new Error("The shutter card configuration must be an object.");
    }
    if (config.entity !== undefined && typeof config.entity !== "string") {
      throw new Error("The shutter card entity must be an entity ID.");
    }
    if (config.title !== undefined && typeof config.title !== "string") {
      throw new Error("The shutter card title must be text.");
    }

    this._config = { ...config };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  getCardSize() {
    return 2;
  }

  _render() {
    if (!this._hass) {
      return;
    }

    const style = document.createElement("style");
    style.textContent = `
      :host { container-type: inline-size; display: block; }
      ha-card { overflow: hidden; }
      .content { display: grid; gap: 16px; padding: 16px; }
      .overview { align-items: center; display: flex; gap: 12px; min-width: 0; }
      .glyph {
        align-items: center;
        background: color-mix(in srgb, var(--primary-color) 12%, var(--card-background-color));
        border: 1px solid color-mix(in srgb, var(--primary-color) 22%, transparent);
        border-radius: 14px;
        color: var(--primary-color);
        display: flex;
        flex: 0 0 48px;
        height: 48px;
        justify-content: center;
      }
      .glyph ha-icon { --mdc-icon-size: 25px; }
      .summary { display: grid; gap: 5px; min-width: 0; }
      .state {
        color: var(--primary-text-color);
        font-size: 15px;
        font-weight: 600;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .position-current { color: var(--secondary-text-color); font-size: 13px; }
      .status {
        align-items: center;
        background: var(--secondary-background-color);
        border-radius: 999px;
        color: var(--secondary-text-color);
        display: inline-flex;
        font-size: 12px;
        font-weight: 600;
        gap: 5px;
        margin-left: auto;
        padding: 5px 9px;
        white-space: nowrap;
      }
      .status ha-icon { --mdc-icon-size: 14px; }
      .status[data-state="open"] { color: var(--success-color, var(--primary-color)); }
      .status[data-state="opening"],
      .status[data-state="closing"] { color: var(--primary-color); }
      .position {
        background: color-mix(in srgb, var(--primary-text-color) 4%, var(--card-background-color));
        border: 1px solid var(--divider-color);
        border-radius: 14px;
        display: grid;
        gap: 12px;
        padding: 13px 14px 10px;
      }
      .position-heading { align-items: center; display: flex; justify-content: space-between; }
      .position-label { color: var(--secondary-text-color); font-size: 13px; }
      output {
        background: color-mix(in srgb, var(--primary-color) 12%, transparent);
        border-radius: 999px;
        color: var(--primary-color);
        font-size: 13px;
        font-variant-numeric: tabular-nums;
        font-weight: 700;
        min-width: 42px;
        padding: 4px 8px;
        text-align: center;
      }
      input[type="range"] {
        appearance: none;
        background: linear-gradient(90deg, var(--primary-color) 0 var(--value), var(--divider-color) var(--value) 100%);
        border-radius: 999px;
        cursor: pointer;
        height: 5px;
        margin: 4px 0;
        outline: none;
        width: 100%;
      }
      input[type="range"]::-webkit-slider-thumb {
        appearance: none;
        background: var(--primary-color);
        border: 2px solid var(--card-background-color);
        border-radius: 50%;
        box-shadow: 0 1px 4px rgb(0 0 0 / 25%);
        height: 18px;
        width: 18px;
      }
      input[type="range"]::-moz-range-thumb {
        background: var(--primary-color);
        border: 2px solid var(--card-background-color);
        border-radius: 50%;
        box-shadow: 0 1px 4px rgb(0 0 0 / 25%);
        height: 14px;
        width: 14px;
      }
      input[type="range"]:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 5px; }
      .actions { display: flex; gap: 8px; }
      button {
        align-items: center;
        background: color-mix(in srgb, var(--primary-text-color) 4%, var(--card-background-color));
        border: 1px solid var(--divider-color);
        border-radius: 12px;
        color: var(--primary-text-color);
        cursor: pointer;
        display: inline-flex;
        flex: 1;
        font: inherit;
        font-size: 14px;
        font-weight: 600;
        gap: 8px;
        justify-content: center;
        min-height: 44px;
        padding: 0 12px;
        transition: background 120ms ease, border-color 120ms ease, transform 120ms ease;
      }
      button.primary {
        background: color-mix(in srgb, var(--primary-color) 10%, var(--card-background-color));
        border-color: color-mix(in srgb, var(--primary-color) 28%, var(--divider-color));
        color: var(--primary-color);
      }
      button:hover:not(:disabled) {
        background: color-mix(in srgb, var(--primary-color) 16%, var(--card-background-color));
        border-color: color-mix(in srgb, var(--primary-color) 45%, var(--divider-color));
      }
      button:active:not(:disabled) { transform: scale(.97); }
      button:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
      button:disabled, input:disabled { cursor: default; opacity: .45; }
      button ha-icon { --mdc-icon-size: 18px; }
      .message { color: var(--secondary-text-color); margin: 0; }
      .error { color: var(--error-color); }
      @container (max-width: 360px) {
        .content { gap: 12px; padding: 14px; }
        .actions { gap: 6px; }
        button { gap: 5px; padding: 0 8px; }
        .status { padding: 5px 7px; }
      }
    `;

    const card = document.createElement("ha-card");
    const entityId = this._config.entity;
    const state = entityId ? this._hass.states[entityId] : undefined;
    card.header =
      this._config.title ||
      state?.attributes?.friendly_name ||
      "Shutter";

    const content = document.createElement("div");
    content.className = "content";
    card.append(content);

    const addMessage = (text, className = "message") => {
      const message = document.createElement("div");
      message.className = className;
      message.textContent = text;
      content.append(message);
    };

    if (!entityId) {
      addMessage("Choose a shutter in the card settings.");
    } else if (!entityId.startsWith("cover.")) {
      addMessage("Select a cover entity with the shutter device class.");
    } else if (!state) {
      addMessage("The selected shutter is not available.");
    } else if (state.attributes.device_class !== "shutter") {
      addMessage("This card only controls shutter cover entities.");
    } else {
      const available = !["unavailable", "unknown"].includes(state.state);
      const features = Number(state.attributes.supported_features || 0);
      const currentPosition = state.attributes.current_position;
      const hasPosition =
        typeof currentPosition === "number" &&
        Number.isFinite(currentPosition);
      const overview = document.createElement("div");
      overview.className = "overview";
      const glyph = document.createElement("div");
      glyph.className = "glyph";
      const shutterIcon = document.createElement("ha-icon");
      shutterIcon.setAttribute("icon", "mdi:window-shutter");
      shutterIcon.setAttribute("aria-hidden", "true");
      glyph.append(shutterIcon);

      const summary = document.createElement("div");
      summary.className = "summary";
      const stateLabel = document.createElement("div");
      stateLabel.className = "state";
      const readableState = state.state.replace(/_/g, " ");
      stateLabel.textContent =
        readableState.charAt(0).toUpperCase() + readableState.slice(1);
      const current = document.createElement("div");
      current.className = "position-current";
      current.textContent = hasPosition
        ? `Current position · ${currentPosition}%`
        : "Current position · unavailable";
      summary.append(stateLabel, current);

      const status = document.createElement("span");
      status.className = "status";
      status.dataset.state = state.state;
      const statusIcon = document.createElement("ha-icon");
      statusIcon.setAttribute(
        "icon",
        available ? "mdi:check-circle-outline" : "mdi:alert-circle-outline",
      );
      statusIcon.setAttribute("aria-hidden", "true");
      status.append(
        statusIcon,
        document.createTextNode(available ? "Connected" : "Unavailable"),
      );
      overview.append(glyph, summary, status);
      content.append(overview);

      const actions = document.createElement("div");
      actions.className = "actions";
      const addAction = (label, command, feature, icon, primary = false) => {
        if (!(features & feature)) {
          return;
        }
        const button = document.createElement("button");
        button.type = "button";
        button.disabled = this._busy || !available;
        const actionIcon = document.createElement("ha-icon");
        actionIcon.setAttribute("icon", icon);
        actionIcon.setAttribute("aria-hidden", "true");
        button.append(actionIcon, document.createTextNode(label));
        if (primary) {
          button.className = "primary";
        }
        button.addEventListener("click", () => {
          void this._send(command);
        });
        actions.append(button);
      };

      addAction("Open", "open", COVER_FEATURES.OPEN, "mdi:arrow-up", true);
      addAction("Stop", "stop", COVER_FEATURES.STOP, "mdi:stop");
      addAction("Close", "close", COVER_FEATURES.CLOSE, "mdi:arrow-down", true);
      if (actions.childElementCount) {
        content.append(actions);
      }

      if (features & COVER_FEATURES.SET_POSITION) {
        const position = document.createElement("div");
        position.className = "position";

        const heading = document.createElement("span");
        heading.className = "position-heading";
        const label = document.createElement("span");
        label.className = "position-label";
        label.textContent = "Target position";
        const output = document.createElement("output");
        const slider = document.createElement("input");
        slider.type = "range";
        slider.min = "0";
        slider.max = "100";
        slider.step = "1";
        slider.value = String(hasPosition ? currentPosition : 50);
        slider.disabled = this._busy || !available;
        slider.style.setProperty("--value", `${slider.value}%`);
        output.textContent = `${slider.value}%`;
        heading.append(label, output);
        slider.setAttribute("aria-label", "Target position");
        position.append(heading, slider);

        slider.addEventListener("input", () => {
          output.textContent = `${slider.value}%`;
          slider.style.setProperty("--value", `${slider.value}%`);
        });
        slider.addEventListener("change", () => {
          void this._send("set_position", Number(slider.value));
        });
        content.append(position);
      }

      if (!actions.childElementCount && !(features & COVER_FEATURES.SET_POSITION)) {
        addMessage("This shutter reports no supported movement controls.");
      }
    }

    if (this._busy) {
      addMessage("Sending command…");
    }
    if (this._error) {
      addMessage(this._error, "message error");
    }

    this.shadowRoot.replaceChildren(style, card);
  }

  async _send(command, position) {
    if (this._busy || !this._config.entity || !this._hass) {
      return;
    }

    this._busy = true;
    this._error = "";
    this._render();
    try {
      const data = {
        entity_id: this._config.entity,
        command,
      };
      if (position !== undefined) {
        data.position = position;
      }
      await this._hass.callService(DOMAIN, "control", data);
    } catch (error) {
      this._error = error instanceof Error ? error.message : String(error);
    } finally {
      this._busy = false;
      this._render();
    }
  }
}

class ShutterFlowCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
  }

  setConfig(config) {
    this._config = { ...config };
    this._render();
  }

  set hass(hass) {
    const firstUpdate = !this._hass;
    this._hass = hass;
    if (firstUpdate) {
      this._render();
    }
  }

  _render() {
    if (!this._hass) {
      return;
    }

    const style = document.createElement("style");
    style.textContent = `
      :host { display: block; }
      .editor { display: grid; gap: 14px; }
      label {
        color: var(--secondary-text-color);
        display: grid;
        font-size: 13px;
        font-weight: 600;
        gap: 7px;
      }
      select, input {
        background: var(--primary-background-color);
        border: 1px solid var(--outline-color, var(--divider-color));
        border-radius: 10px;
        box-sizing: border-box;
        color: var(--primary-text-color);
        font: inherit;
        min-height: 40px;
        padding: 0 8px;
        width: 100%;
      }
      select:focus-visible, input:focus-visible {
        border-color: var(--primary-color);
        outline: 2px solid color-mix(in srgb, var(--primary-color) 30%, transparent);
      }
    `;

    const editor = document.createElement("div");
    editor.className = "editor";

    const entityLabel = document.createElement("label");
    entityLabel.textContent = "Shutter";
    const select = document.createElement("select");
    select.setAttribute("aria-label", "Shutter");

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Select a shutter";
    select.append(placeholder);

    const shutters = Object.values(this._hass.states)
      .filter(
        (state) =>
          state.entity_id.startsWith("cover.") &&
          state.attributes.device_class === "shutter",
      )
      .sort((a, b) =>
        (a.attributes.friendly_name || a.entity_id).localeCompare(
          b.attributes.friendly_name || b.entity_id,
        ),
      );
    for (const shutter of shutters) {
      const option = document.createElement("option");
      option.value = shutter.entity_id;
      option.textContent =
        shutter.attributes.friendly_name || shutter.entity_id;
      select.append(option);
    }

    if (
      this._config.entity &&
      !shutters.some((shutter) => shutter.entity_id === this._config.entity)
    ) {
      const missing = document.createElement("option");
      missing.value = this._config.entity;
      missing.textContent = `${this._config.entity} (not available)`;
      select.append(missing);
    }
    select.value = this._config.entity || "";
    select.addEventListener("change", () => {
      this._config.entity = select.value;
      this._emitConfig();
    });
    entityLabel.append(select);

    const titleLabel = document.createElement("label");
    titleLabel.textContent = "Title (optional)";
    const title = document.createElement("input");
    title.type = "text";
    title.value = this._config.title || "";
    title.addEventListener("change", () => {
      this._config.title = title.value;
      this._emitConfig();
    });
    titleLabel.append(title);

    editor.append(entityLabel, titleLabel);
    this.shadowRoot.replaceChildren(style, editor);
  }

  _emitConfig() {
    const config = { type: `custom:${CARD_TAG}` };
    if (this._config.entity) {
      config.entity = this._config.entity;
    }
    if (this._config.title?.trim()) {
      config.title = this._config.title.trim();
    }

    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config },
        bubbles: true,
        composed: true,
      }),
    );
  }
}

if (!customElements.get(EDITOR_TAG)) {
  customElements.define(EDITOR_TAG, ShutterFlowCardEditor);
}
if (!customElements.get(CARD_TAG)) {
  customElements.define(CARD_TAG, ShutterFlowCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === CARD_TAG)) {
  window.customCards.push({
    type: CARD_TAG,
    name: "Shutter Flow",
    description: "Open, stop, close, and position a shutter.",
  });
}
