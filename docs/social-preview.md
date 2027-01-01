# AllyWorld social preview

The homepage title is **AllyWorld | Apps for everyday, music and play**. Other pages retain their own app, support, or privacy title. All pages provide their description, the shared brand image, and its actual dimensions in static Open Graph and X metadata.

The primary sharing origin is `https://allyworld.netlify.app/`, configured in `site_content.py`. GitHub Pages remains available; its share metadata points to the same Netlify canonical page and public image.

## Publish and verify

```bash
python3 scripts/build.py
python3 scripts/check_site.py
npx --yes netlify-cli deploy --site allyworld --dir dist --no-build --prod
```

The Netlify project uses manual deployments. Source changes also need to be pushed to `main` for the existing GitHub Pages deployment.

Facebook and X may retain an earlier preview. For Facebook, enter the page URL in the [Sharing Debugger](https://developers.facebook.com/tools/debug/) and request a fresh scrape. Existing posts may retain their original card. This update does not edit or create social posts.

## Image provenance

- Asset: `assets/social/allyworld-share-v2.png`, 1200 × 630 pixels
- Drawn by `scripts/brand_art.py`: the AllyWorld logo on its yellow (`#fdd903`) with "Make time for what you love." and "Everyday tools. Music. Games." in Arial Rounded MT Bold, ink `#0a0a3a`.
- It replaced `allyworld-share-v1.png`, the earlier card with the "a." mark (January 1, 2027).
- Use a new versioned filename when replacing the artwork so image caches can distinguish the revision.

Metadata references: [Open Graph protocol](https://ogp.me/), [Meta sharing documentation](https://developers.facebook.com/docs/sharing/webmasters/).
