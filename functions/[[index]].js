import { renderComment } from '../templates/comment/.js'
import { renderBlog } from '../templates/blog/.js'

export async function httpFetch(env, route, method, body, responseType) {
    let link
    if (env && env.LOCAL && (env.LOCAL==true)) {
        link = 'http://localhost:8787'
    } else {
        link = 'https://db.souple.workers.dev'
    }

    try {
        var json = {}
        json.method = method || "GET"
        json.headers = {}
        if (!(method=="GET") && !(method=="HEAD")) {
            if (responseType=='formdata') {
                json.body = body
            } else {
                json.body = JSON.stringify(body) || {}
            }
        }
        var response = await fetch(link + route, json)
        if (responseType == 'text') {
            return await response.text()
        } else {
            return await response.json()
        }
    } catch (error) {
        console.error(error)
    }
}

export async function onRequest(context) {
    const { request, env } = context
    const assetUrl = new URL('/home.html', request.url);
    let response = await env.ASSETS.fetch(assetUrl);
    const path = context.functionPath
    const rewriter = new HTMLRewriter()
    const timezone = request.cf.timezone
    const searchParams = new URLSearchParams(request.url)

    String.prototype.startsWith = function( str ){
        return ( this.indexOf( str ) === 0 );
    };

    if (path) {
        switch(true) {
            case path.startsWith('/api/comment/create'):
                let result = await httpFetch(env, '/comment', 'POST', {
                    author: searchParams.get('name'),
                    website: searchParams.get('url'),
                    message: searchParams.get('message')
                }, 'json')

                console.log(result)
                if (result.error && (result.error==true)) {
                    return new Response('error', {headers: {'Content-Type': 'text/html'}})
                }
                return new Response(await renderComment(result.data, timezone, 1), {headers: {'Content-Type': 'text/html'}})
                break;
            case path.startsWith('/api/blog/create'):
                if (!( env && env.DEV_MODE )) {
                    return new Response('Only I can make blogs lol', {headers: {'Content-Type': 'text/html'}})
                }

                let blogData = await request.formData()
                let blogCreateResult = await httpFetch(env, '/blog', 'POST', {
                    title: blogData.get('title'),
                    content: blogData.get('blog-content'),
                    category: blogData.get('category'),
                }, 'json')
                console.log(blogCreateResult)

                return new Response('Successfully created blog', {headers: {'Content-Type': 'text/html'}})
                break;
            case path == '/':
                let comments = await httpFetch(env, '/comments', 'GET', null, 'json')
                let blogs = await httpFetch(env, '/blogs', 'GET', null, 'json')
                let views = await httpFetch(env, '/views', 'GET', null, 'json')

                await httpFetch(env, '/view', 'POST', { 
                    page: 'index' 
                }, 'text')

                rewriter
                    .on('.view-count', {
                        element(el) {
                            console.log(views)
                            el.setInnerContent(views.views)
                        }
                    })
                    .on('#comments', {
                        async element(el) {
                            for (let i = 0; i < comments.length; i++) {
                                var c = comments[i]
                                el.prepend(await renderComment(c, timezone, i), 
                                { html: true })
                            }

                        }
                    })
                    .on('#blogs', {
                        async element(el) {
                            for (let i = 0; i < blogs.length; i++) {
                                var b = blogs[i]
                                el.prepend(await renderBlog(b, timezone), { html: true, contentOptions: 'after' })
                            }

                            if (( env && env.DEV_MODE )) {
                                el.append(`<br><form action="/api/blog/create" method="post" autocomplete="off" onsubmit="window.location.href='/'"> 
                                                <label for="blog-content">Submit:</label><br>
                                                <input id="title" name="title" placeholder="title"><br>
                                                <input id="category" name="category" placeholder="category"><br>
                                                <textarea id="blog-content" name="blog-content" rows="6" cols="40" required="" style="width: 100%;"></textarea><br>

                                                <button type="submit">Submit</button>
                                            </form>`
                                , { html: true, contentOptions: 'after' })
                            }
                        }
                    })
                break;
        }
    }

    return rewriter.transform(response)
}