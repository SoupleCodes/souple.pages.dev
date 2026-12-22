import html from "../comment/.html";

// De-html-ifying text
function deHTML(t) {
    if (!t) {
        return '';
    }
    t = t.replaceAll("&", "&gt;")
    t = t.replaceAll("<", "&lt;")
    return t
}

export async function renderComment(data, tmz, i) {
    const response = new Response(html)

    return new HTMLRewriter()
        .on('.comment', {
            element(el) {
                if (i%2) {
                    el.setAttribute("class","comment white")
                }
            }
        })
        .on('.comment-content', {
            element(el) {
                el.setInnerContent(deHTML(data.message))
            }
        })
        .on('.comment-author-wrapper', {
            element(el) {
                let w = data.website
                if (!w.includes('@') && !w.startsWith('https://')) {
                    w = 'https://' + w
                }
                el.setAttribute("href", w)
            }
        })
        .on('.comment-author', {
            element(el) {
                el.setInnerContent(data.author + ": ")
            }
        })
        .on('.comment-date', {
            element(el) {
                el.append(
                    new Date(data.created_at).toLocaleString([], 
                        { timeZone: tmz }), 
                    { contentOptions: 'after' }
                )
            }
        })
        .transform(response).text()
}