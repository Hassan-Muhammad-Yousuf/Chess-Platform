fetch("/ajax-test").then(function(response) {
    return response.json()
    ;
})
.then(function(data){
    console.log("Response from server:", data)
})
.catch(function(error){
    console.error("AJAX error:", error)
})