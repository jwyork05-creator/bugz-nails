# Bugz Nailz for Shopify

## Recommended: single-file install

1. Open `/downloads/bugz-home.liquid` on the Make preview or published site, or copy `public/downloads/bugz-home.liquid` directly from the project.
2. In Shopify, duplicate your Online Store 2.0 theme. Use **Edit code** on the copy to create `sections/bugz-home.liquid`, paste the entire file, and save.
3. In **Customize**, open a supported template and add **Bugz Nailz homepage**. The preset creates the archive, filmstrip, pricing, and FAQ blocks. Add photos with the Hero photo setting and the individual block pickers. Until added, the section shows placeholders. The original photos are available in the legacy ZIP below; only the images are needed from it.
4. Select the Shopify product in each pricing block to use the product's URL and starting price. The preset links and prices are used when no product is selected. Preview and test on the duplicate theme before publishing.

The single file has its own scoped HTML, CSS, and JavaScript. It does not require the older CSS/JS files, a build command, or a new theme. The original Google Fonts are requested with a fallback to system fonts. Shopify handles the product pages, cart, and checkout.

## Legacy: separate-file package

The older ZIP is still available if you prefer to install separate code and photo assets. Its instructions follow.

### Install on a duplicate theme first

1. Download `bugz-nailz-shopify.zip` from `/downloads/bugz-nailz-shopify.zip` on the Make preview or published site, then unzip it. **Do not** upload the ZIP as a Shopify theme.
2. In Shopify admin, go to **Online Store → Themes**, duplicate your current theme, and open **Edit code** on the copy.
3. Create `sections/bugz-home.liquid` in the **Sections** folder and paste in the matching file. In **Assets**, add `bugz-home.css` and `bugz-home.js` with the matching contents, and upload the supplied `.webp` photos with their filenames unchanged. These are *theme assets*, not files under Shopify's Content menu. If your editor doesn't support uploading binary theme assets, either upload the files with Shopify CLI to the duplicate theme, or upload the 14 original display photos to **Content → Files** and select each one using the section's photo pickers. In the latter case, the extra `bugz-home-bugz-apparition.webp` is only the backup for the hero image and isn't required when the hero loads.
4. Open **Customize → Home page → Add section → Bugz Nailz homepage**. Drag it into place. Hide old homepage content if you're replacing it. The section has its own navigation and footer; the theme's header and footer are left in place. Only hide those if your theme offers a homepage-only setting and you don't need its cart/account links there.
5. Select your three existing products in the section settings. If you leave them unset, the cards use the original product URLs and starting prices. A selected product uses its Shopify product URL and lowest variant price. The buttons take customers to product pages to select options; they don't skip to checkout. Make sure the products are available on the Online Store channel.
6. Preview the duplicate theme on desktop and mobile. Check the Shop and custom-order links, archive filters, filmstrip arrows/swipe, FAQ, Instagram, and a product's path to cart before publishing.

Use **Customize** to change the intro, studio quote, email, Instagram, hero and gallery photos, FAQ text, and connected products. The archive card titles, tier descriptions, and layout are part of the section code.

### Regenerate the legacy bundle from the Make project

With Node, pnpm, and Python 3 installed, run `pnpm build && node shopify/export.mjs` from the project root. This uses the current homepage and its compiled CSS, writes an unpacked copy in `dist/bugz-shopify/`, and refreshes `public/downloads/bugz-nailz-shopify.zip`. The installed section doesn't need a React runtime or a build step. Reinstall the updated section and assets if you want later Make site edits to carry over to Shopify.
