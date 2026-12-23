import { LitElement, css, html } from "lit";
import { customElement } from "lit/decorators.js";
import "./shutter-flow-card";

@customElement("shutter-flow-panel")
export class ShutterFlowPanel extends LitElement {
  static styles = css`
    :host {
      display: block;
    }
  `;

  render() {
    return html`<div>Shutter Flow</div>`;
  }
}
