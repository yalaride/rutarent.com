# Sanity

RutaRent uses Sanity for the blog. Catalog, search, and supplier inventory stay on the marketplace repository and NestJS.

The Sanity project is **RutaRent** (`cn41cc6s`). It has two datasets:

| Dataset | Used by |
| --- | --- |
| `staging` | Local development and the staging deploy |
| `production` | The live site |

Studio has one workspace per dataset. Open `/studio` to land on the dataset named by `NEXT_PUBLIC_SANITY_DATASET`. Switch workspaces from the Studio menu, or go to `/studio/staging` and `/studio/production`.

## Local setup

1. Copy the project ID into `.env` if it is missing:

```bash
NEXT_PUBLIC_SANITY_PROJECT_ID=cn41cc6s
NEXT_PUBLIC_SANITY_DATASET=staging
NEXT_PUBLIC_SANITY_API_VERSION=2026-03-01
```

2. Restart `npm run dev`.
3. Open [http://localhost:3010/studio](http://localhost:3010/studio). Studio lands on the Blog page.
4. CORS already allows `http://localhost:3010`. Add any other origin in [Sanity Manage](https://www.sanity.io/manage/project/cn41cc6s).

On a production deploy, set `NEXT_PUBLIC_SANITY_DATASET=production`.

Studio opens on one **Blog** page. Countries, categories, authors, and posts all live there:

1. Create a **Country**.
2. Open that country and create **Categories**, or create a category from the Categories list and pick its country. Add an **Image** on each category. That image is the thumbnail on the `/blog` category card.
3. Open a category and create **Blog** posts. Turn on **Feature this blog** for every post that should appear in the `/blog` hero slider.
4. Create **Authors**, add a photo, role, bio, and social links, then assign one author to each blog post.
5. On a blog post, add **FAQs**. Those questions appear under the article. Other posts in the same category and country follow that FAQ section.

A blog post belongs to one country, one category in that country, and one author. Reads go through `src/server/sanity/blogs.ts` and use the dataset from the environment. The public blog shows posts for the country selected in the header. A city change inside the same country keeps the same posts.

When a signed-in editor opens the **staging** workspace, Studio writes mock blog data once: the eight marketplace countries, two categories per country, three authors, and two posts per country. Every mock post is assigned to the United Kingdom. Studio then adds six more United Kingdom categories and ten long-form United Kingdom posts. Studio also uploads a category image for every category that does not already have one, and adds the staging FAQs to any post that does not already have them. Production is left empty.

## Routes

- `/studio` is the embedded editor. It sits outside the locale prefix.
- Public pages keep using `src/app/[locale]`.
- `/blog` lists published posts. Search uses `?q=`. The hero slider shows every published post with **Feature this blog** turned on.
- `/blog/category/[slug]` is the category page. A category card on `/blog` opens that page.
- `/blog/[slug]` is the article page. Homepage View All and the teaser cards use these routes. The page shows the post FAQs from Sanity, then related posts in the same category for the selected country.
- `/blog/author/[slug]` is the author page. It shows the name, photo, role, bio, social links, and that author's published posts.
- `/sitemap/blog.xml` lists the blog listing, category pages, published articles, and author pages for every locale.
