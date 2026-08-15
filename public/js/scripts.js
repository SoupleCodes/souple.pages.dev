function playSfx(file) {
    var audio = new Audio(file);
    audio.play();
}


function updateComments() {
    setTimeout(function() {
        var frameContent = document.all.submitpost.contentDocument.body.innerHTML
        if (frameContent == 'error') {

        } else {
            document.all['guestbook-comments'].innerHTML += frameContent
        }
    }, 500)
}

document.addEventListener("DOMContentLoaded", function(){
    document.all['comment-submit'].addEventListener("click", function(e) {
        e.preventDefault()

        var url = '/api/comment/create'
        var commentsEl = document.all['comments']
        var messageEl = document.all['message']
        url += '&name=' + document.all['username'].value
        url += '&url=' + escape(document.all['url'].value)
        url += '&message=' + escape(messageEl.value)

        http("POST", url, null, function(response) {
            if (commentsEl.innerHTML=='') {
                commentsEl.innerHTML = response
            } else {
                commentsEl.insertAdjacentHTML("afterbegin", response)
            }

            var c = commentsEl.children
            if (c) {
                if (c.length%2) {
                    c[0].classList.remove('white')
                }
            }

            messageEl.value = ''
        })
    })

})