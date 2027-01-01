class ChessClock extends HTMLElement{
    connectedCallback(){
        this.textContent = "White: 10:00 | Black 10:00"
    }
}

customElements.define("chess-clock", ChessClock)