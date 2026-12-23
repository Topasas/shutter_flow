import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";

@customElement("shutter-flow-card")
export class ShutterFlowCard extends LitElement {
  render() {
    return html`<ha-card header="Shutter Flow"></ha-card>`;
  }
}
