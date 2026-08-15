import html from "../blog/.html";

// De-html-ifying text
function deHTML(t) {
    if (!t) {
        return '';
    }
    t = t.replaceAll("&", "&gt;")
    t = t.replaceAll("<", "&lt;")
    return t
}

export async function renderBlog(data, tmz) {
    const response = new Response(html)

    return new HTMLRewriter()
        .on('.box', {
            element(el) {
                if (data.id%2) {
                    el.setAttribute("class", "box blue")
                }
            }
        })
        .on('.entry-content p', {
            element(el) {
                el.setInnerContent(
                    deHTML(
                        data.content
                    ).replaceAll('\n', '<br>'),

                    { html: true }
                )
            }
        })
        .on('.entry-title', {
            element(el) {
                el.setInnerContent(data.title)
            }
        })
        .on('.entry-info', {
            element(el) {
                var temp = new Date(data.created_at).toLocaleTimeString([], { timeZone: tmz }).split(' ')
                var temp2 = temp[0].split(':')
                el.setInnerContent('Filed under ' + data.category + ' ~ ' + temp2[0] + ':' + temp2[1] + ' ' + temp[1].toLowerCase(), { contentOptions: 'after' })
            }
        })
        .transform(response).text()
}