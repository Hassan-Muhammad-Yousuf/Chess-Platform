async function loadData() {
    try {
        const response = await fetch("/ajax-test");

        if(!response.ok){
            throw new Error("HTTP error:" + response.status);
        }

        const data = await response.json();
        console.log("Response from server: ",data);
        
    } catch(error) {
        console.error("AJAX error:", error.message)
    }
}

loadData();