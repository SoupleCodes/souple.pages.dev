import html from "../blog/.html";

export async function renderBlog(data, tmz) {
    const response = new Response(html)

    return new HTMLRewriter()
        .on('.entry-content', {
            element(el) {
                el.setInnerContent(
                    data.content
                    .replaceAll('\n', '<br>'),

                    { html: true }
                )
            }
        })
        .on('.entry-title', {
            element(el) {
                el.setInnerContent(data.title)
            }
        })
        .on('.entry-date', {
            element(el) {
                el.append( (new Date(data.created_at).toLocaleDateString([], { 
                    month: '2-digit', 
                    day: '2-digit', 
                    year: '2-digit', 
                    timeZone: tmz 
                }) ).replaceAll('/', '.'), { contentOptions: 'after' })
            }
        })
        .on('.entry-date-time', {
            element(el) {
                var temp = new Date(data.created_at).toLocaleTimeString([], { timeZone: tmz }).split(' ')
                var temp2 = temp[0].split(':')
                el.append(temp2[0] + ':' + temp2[1] + ' ' + temp[1].toLowerCase(), { contentOptions: 'after' })
            }
        })
        .transform(response).text()
}