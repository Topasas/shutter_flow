class ShutterFlowCard extends HTMLElement {
  setConfig(config) {
    this._config = config;
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  getCardSize() {
    return 1;
  }

  _render() {
    if (!this._hass) {
      return;
    }

    if (!this._card) {
      this._card = document.createElement("ha-card");
      this._content = document.createElement("div");
      this._content.style.padding = "16px";
      this._card.append(this._content);
      this.replaceChildren(this._card);
    }

    this._card.header = this._config?.title ?? "Shutter Flow";
    this._content.textContent = "Shutter Flow is ready.";
  }
}

customElements.define("shutter-flow-card", ShutterFlowCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "shutter-flow-card",
  name: "Shutter Flow",
  description: "Control Shutter Flow from a dashboard."
});
