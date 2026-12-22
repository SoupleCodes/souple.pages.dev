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
    var cSubmit = document.all['comment-submit']
    if (cSubmit) {
        cSubmit.addEventListener("click", function(e) {
        e.preventDefault()

        var url = '/api/comment/create'
        var commentsEl = document.all['comments']
        var messageEl = document.all['message']
        url += '?author=' + document.all['username'].value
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
    }

    var contentCol = document.getElementById('content-column')
    if (contentCol) {
        contentCol.addEventListener("click", function(e) {
        var targ = e.target
        if (!targ.classList.contains('box')) { return null }
        
        if (targ.classList.contains('curr')) {
            targ.classList.remove('curr')
            return null
        }

        var children = contentCol.children
        for (let i = 0; i < children.length; i++) {
            children[i].classList.remove('curr')
        }
        targ.classList.add('curr')
    })
    }

})