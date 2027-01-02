class ChessClock extends HTMLElement {
    constructor() {
        super();

        this.attachShadow({ mode: "open" });
    }

    static get observedAttributes() {
        return ["time"];
    }

    get time(){
        return Number(this.getAttribute("time"))
    }
    set time(value){
        this.setAttribute("time", String(value))
    }

    connectedCallback() {
        const template = document.getElementById("clock-template");
        const clone = template.content.cloneNode(true);

        this.shadowRoot.appendChild(clone);

        this.updateDisplay(this.getAttribute("time"));
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (name === "time" && oldValue !== newValue) {
            this.updateDisplay(newValue);
        }
    }

    updateDisplay(seconds) {
        const minutes = Math.floor(Number(seconds) / 60);
        const remainingSeconds = Number(seconds) % 60;

        const formattedTime =
            String(minutes).padStart(2, "0") +
            ":" +
            String(remainingSeconds).padStart(2, "0");

        const white = this.shadowRoot.querySelector("#whiteTime");
        const black = this.shadowRoot.querySelector("#blackTime");

        if (white && black) {
            white.textContent = "White: " + formattedTime;
            black.textContent = "Black: " + formattedTime;
        }
    }

    dispatchTimeUp(player){
        this.dispatchEvent(
            new CustomEvent("timesup", {
                detail: {
                    player: player,
                },
                bubbles: true,
                composed: true
            })
        )
    }
}

customElements.define("chess-clock", ChessClock);