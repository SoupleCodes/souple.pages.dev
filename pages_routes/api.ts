import { Hono } from 'hono'

import { httpFetch } from '../functions/[[index]].js'
import { renderComment } from '../templates/comment/.js'


const api = new Hono()

api
    .post('/comment/create', async(c) => {
        const { author, url, message } = c.req.query()

        // Get server response
        const api_res = await httpFetch(c.env, '/comment', 'POST', 
            {
                author,
                url,
                message
            }
        , 'json')
        if (api_res.status !== 201) {
            c.header('Content-Type', 'text/html; charset=utf-8')
            return c.text(api_res?.message || 'Server error', 400)
        }


        return c.text(await renderComment(api_res.data, "America/New_York", 1), 200, {
            'Content-Type': 'text/html'
        })
    })


export default api