class ChessClock extends HTMLElement {
    constructor() {
        super();

        this.attachShadow({ mode: "open" });
        this.whiteTime = 600;
        this.blackTime = 600;
        this.activePlayer = "white";
        this.timer = null;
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
        this.updateClockDisplay();
        this.shadowRoot
            .querySelector("#startButton")
            .addEventListener("click", () => this.startClock());

        this.shadowRoot
            .querySelector("#pauseButton")
            .addEventListener("click", () => this.pauseClock());

        this.shadowRoot
            .querySelector("#resetButton")
            .addEventListener("click", () => this.resetClock());

        this.shadowRoot
            .querySelector("#switchButton")
            .addEventListener("click", () => this.switchPlayer());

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

    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        return (
            String(minutes).padStart(2, "0") +
            ":" +
            String(remainingSeconds).padStart(2, "0")
        );
    }

    updateClockDisplay() {
        this.shadowRoot.querySelector("#whiteTime").textContent =
            "White: " + this.formatTime(this.whiteTime);

        this.shadowRoot.querySelector("#blackTime").textContent =
            "Black: " + this.formatTime(this.blackTime);
    }

    startClock() {
        if (this.timer !== null) {
            return;
        }

        this.timer = setInterval(() => {
            this.tick();
        }, 1000);
    }

    pauseClock() {
        clearInterval(this.timer);
        this.timer = null;
    }

    resetClock() {
        this.pauseClock();

        this.whiteTime = Number(this.getAttribute("time")) || 600;
        this.blackTime = Number(this.getAttribute("time")) || 600;

        this.activePlayer = "white";

        this.updateClockDisplay();
    }

    switchPlayer() {
        this.activePlayer =
            this.activePlayer === "white" ? "black" : "white";

        this.updateClockDisplay();
    }

    tick() {
        if (this.activePlayer === "white") {
            this.whiteTime--;
        } else {
            this.blackTime--;
        }

        this.updateClockDisplay();

        const remainingTime =
            this.activePlayer === "white"
                ? this.whiteTime
                : this.blackTime;

        if (remainingTime <= 0) {
            this.pauseClock();
            this.dispatchTimeUp(this.activePlayer);
        }
    }
}

customElements.define("chess-clock", ChessClock);