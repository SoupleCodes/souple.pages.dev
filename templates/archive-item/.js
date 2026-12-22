import html from "../archive-item/.html";

export async function renderItem(data, tmz) {
    const response = new Response(html)

    var date = new Date(data.created_at)
    var dateString = date.toDateString().split(' ')

    return new HTMLRewriter()
        .on('.entry-title', {element(el) {el.setInnerContent(data.title)}})
        .on('.entry-info a', {element(el) {el.setInnerContent(data.category)}})
        .on('.month', {element(el) {el.setInnerContent(dateString[1])}})
        .on('.day', {element(el) {el.setInnerContent(dateString[2])}})
        .on('.entry-link', {element(el) {el.setAttribute("href", '/blog/' + data.id)}})
        .on('.entry-datetime', {element(el) {
            var temp = date.toLocaleTimeString([], { timeZone: tmz }).split(' ')
            var temp2 = temp[0].split(':')

            el.setInnerContent(temp2[0] + ':' + temp2[1] + ' ' + temp[1].toLowerCase())
        }})
        .transform(response).text()
}