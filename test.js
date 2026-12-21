fetch('http://localhost:5000/generate', {
    method: 'POST',

    headers: {
        'Content-Type': 'application/json'
    },

    body: JSON.stringify({
    text: 'https://www.youtube.com'
})

})
.then(response => response.json())
.then(data => console.log(data))
.catch(error => console.log(error));