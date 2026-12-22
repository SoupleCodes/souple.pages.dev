import { Hono } from 'hono'
import { handle } from 'hono/cloudflare-pages'

import { renderComment } from '../templates/comment/.js'
import { renderBlog } from '../templates/blog/.js'
import { renderItem } from '../templates/archive-item/.js'

import html from '../public/index.html'
import archive from '../public/archive.html'
import comments_html from '../public/comments.html'
import blog_html from '../public/blog.html'

import api from '../pages_routes/api.ts'


export async function httpFetch(env, route, method, body, responseType) {
    let link
    if (1==1) {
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

function toResponse(s) {
    const response = new Response(s)

    return response
}

const app = new Hono();

app
    .route('/api', api)

    .get('/', async (c) => {
        let comments = await httpFetch(c.env, '/comments', 'GET', null, 'json')
        let blog = await httpFetch(c.env, '/latest/blog', 'GET', null, 'json')
        let views = await httpFetch(c.env, '/views', 'GET', null, 'json')

        await httpFetch(c.env, '/view', 'POST', { 
            page: 'index' 
        }, 'text')

        return c.html(
            new HTMLRewriter()
                .on('.view-count',{element(el){el.setInnerContent(views.views)}})
                .on('#curr-blog .content', {
                    async element(el) {
                        if (blog) {
                            el.append(await renderBlog(blog, c.timezone), 
                            { 
                                html: true, 
                                contentOptions: 'after' 
                            }
                        )
                        }
                    }
                })

                .transform( 
                    toResponse(html) 
                ).text()
        )
    })

    .get('/archive', async (c) => {
        let views = await httpFetch(c.env, '/views', 'GET', null, 'json')

        await httpFetch(c.env, '/view', 'POST', { 
            page: 'archive' 
        }, 'text')


        return c.html(
            new HTMLRewriter()
                .on('.view-count',{element(el){el.setInnerContent(views.views)}})
                .on('#archive', {
                    async element(el) {
                        let blogs = await httpFetch(c.env, '/blogs', 'GET', null, 'json')

                        for (let i = 0; i < blogs.length; i++) {
                            var b = blogs[i]
                            el.append(await renderItem(b, c.timezone), 
                            { html: true })
                        }

                    }
                })

                .transform( 
                    toResponse(archive) 
                ).text()
        )
    })

    .get('/comments', async (c) => {
        let views = await httpFetch(c.env, '/views', 'GET', null, 'json')
        
        await httpFetch(c.env, '/view', 'POST', { 
            page: 'comments' 
        }, 'text')


        return c.html(
            new HTMLRewriter()
                .on('.view-count',{element(el){el.setInnerContent(views.views)}})
                .on('#comments', {
                    async element(el) {
                        let comments = await httpFetch(c.env, '/comments', 'GET', null, 'json')

                        for (let i = 0; i < comments.length; i++) {
                            var child = comments[i]
                            el.append(await renderComment(child, c.timezone), 
                            { html: true })
                        }

                    }
                })

                .transform( 
                    toResponse(comments_html) 
                ).text()
        )
    })

    .get('/blog/:id', async (c) => {
        const id = c.req.param('id')

        let views = await httpFetch(c.env, '/views', 'GET', null, 'json')
        let blog = await httpFetch(c.env, '/blog/' + id, 'GET', null, 'json')
        
        await httpFetch(c.env, '/view', 'POST', { 
            page: 'blog' 
        }, 'text')


        return c.html(
            new HTMLRewriter()
                .on('.view-count',{element(el){el.setInnerContent(views.views)}})
                .on('h1',{element(el){el.setInnerContent(blog.title)}})
                .on('p',{element(el){el.setInnerContent(blog.content)}})

                .transform( 
                    toResponse(blog_html) 
                ).text()
        )
    })

export const onRequest = handle(app)