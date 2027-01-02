class ChessClock extends HTMLElement {
    constructor() {
        super();

        this.attachShadow({ mode: "open" });

        console.log("ChessClock element created");
    }

    connectedCallback() {
        console.log("ChessClock added to the document");

        const template = document.getElementById("clock-template");
        const clone = template.content.cloneNode(true);

        this.shadowRoot.appendChild(clone);
    }

    disconnectedCallback() {
        console.log("ChessClock removed from the document");
    }
}

customElements.define("chess-clock", ChessClock);