import { Hono } from "hono";
import { trimTrailingSlash } from 'hono/trailing-slash'

const app = new Hono<{ Bindings: Bindings }>;
app
  .use(trimTrailingSlash())

  // Comments
  .get('/comments', async (c) => {
    try {
      const { results } = await c.env.DB.prepare('SELECT * FROM comments ORDER BY created_at DESC').run()
      return c.json(results)
    } catch (err) {
      console.error(err)
    }
  })
	.post("/comment", async (c) => {
    try {
      const { author, url, message } = await c.req.json()
      console.log(author, url, message)

      if (!author || !message) {
        return c.json({
          message: "Missing author or body for new comment",
          error: true,
          status: 400
        })
      }
      
      const new_date = new Date().toISOString()
      const { success } = await c.env.DB.prepare("INSERT INTO comments (author, website, message, created_at) VALUES (?, ?, ?, ?)")
        .bind(author, url, message, new_date)
        .run()
      if (success) {
        return c.json({
          message: "Successfully created comment!",
          data: {
            author, 
            url, 
            message,
            created_at: new_date
          },
          error: false,
          status: 201
        })
      }
    } catch (err) {
      console.error(err)
      return c.json({
          message: "Something went wrong while trying to create this comment",
          error: true,
          status: 500
      })
    }
  })

  
  // Blog-related shenanigans
  .get('/blogs', async (c) => {
    try {
      const { results } = await c.env.DB.prepare('SELECT * FROM blogs ORDER BY created_at DESC').run()
      return c.json(results)
    } catch (err) {
      console.error(err)
    }
  })
  .get('/blog/:id', async (c) => {
    try {
      const id = c.req.param('id')
      const { results } = await c.env.DB.prepare('SELECT * FROM blogs WHERE id = ?').bind(id).run()
      return c.json(results[0])
    } catch (err) {
      console.error(err)
    }
  })
  .post("/blog", async (c) => {
    try {
      const { title, content, category } = await c.req.json()
      console.log(title, content, category)

      if (!content || !title || !category) {
        return c.json({
          message: "Missing content, title, or category",
          error: true,
          status: 400
        })
      }
      
      const new_date = new Date().toISOString()
      const { success } = await c.env.DB.prepare("INSERT INTO blogs (title, category, content, created_at) VALUES (?, ?, ?, ?)")
        .bind(title, category, content, new_date)
        .run()
      if (success) {
        return c.json({
          message: "Successfully created blog!",
          data: {
            content,
            created_at: new_date
          },
          error: false,
          status: 201
        })
      }
    } catch (err) {
      console.error(err)
      return c.json({
          message: "Something went wrong while trying to create this comment",
          error: true,
          status: 500
      })
    }
  })
  .get('/latest/blog', async (c) => {
    try {
      const result = await c.env.DB.prepare('SELECT * FROM blogs ORDER BY created_at DESC').first()
      return c.json(result)
    } catch (err) {
      console.error(err)
    }
  })


  // Views
  .get('/views', async (c) => {
    try {
      const { results } = await c.env.DB.prepare('SELECT COUNT(*) as views FROM page_views').run()
      return c.json({
        views: results[0].views
      })
    } catch (err) {
      console.error(err)
    }
  })
  .post("/view", async (c) => {
    const { page } = await c.req.json()

      try {
        await c.env.DB.prepare("INSERT INTO page_views (page, time) VALUES (?, ?)")
        .bind(page || 'index', new Date().toISOString())
        .run()

        return c.text('Success!')
      } catch (err) {
        console.log(err)
      }
  })


export default app;