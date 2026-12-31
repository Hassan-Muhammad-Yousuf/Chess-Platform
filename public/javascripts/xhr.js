const xhr = new XMLHttpRequest();

xhr.open("GET", "/ajax-test", true);

xhr.onload = function () {
    // console.log("XHR status:", xhr.status);

    if (xhr.status >= 200 && xhr.status < 300) {
        const data = JSON.parse(xhr.responseText);

        console.log("XHR response:", data);
    } else {
        console.error("HTTP error:", xhr.status);
    }
};

xhr.onerror = function () {
    console.error("Network error");
};

xhr.send();
