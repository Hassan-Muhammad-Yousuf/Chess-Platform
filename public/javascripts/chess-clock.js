class ChessClock extends HTMLElement {
    connectedCallback() {
        const template = document.getElementById("clock-template");

        const clone = template.content.cloneNode(true);

        this.appendChild(clone);
    }
}

customElements.define("chess-clock", ChessClock);
