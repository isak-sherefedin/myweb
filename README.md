# Isak Sherefedin's portfolio

Static, responsive portfolio with a Git-backed content editor.

## Enable the admin editor

The admin editor uses Decap CMS with Decap Turbo's GitHub backend. Portfolio content stays in `content/portfolio.json`; saved edits are commits to this repository's `main` branch. No GitHub token or database credential is exposed in the public site.

1. Enable GitHub Pages for `isak-sherefedin/myweb` from **Settings → Pages**, deploying `main` from the repository root. The default site URL is `https://isak-sherefedin.github.io/myweb/`.
2. Sign up at [Decap Turbo](https://turbo.decapcms.org/signup), connect GitHub, and install its GitHub App for the `isak-sherefedin/myweb` repository.
3. Create a Decap Turbo site with repository `isak-sherefedin/myweb`, branch `main`, config path `admin/config.yml`, and admin interface URL `https://isak-sherefedin.github.io/myweb/admin/`.
4. Copy the Site ID shown in Decap Turbo and replace `YOUR_DECAP_TURBO_SITE_ID` in `admin/config.yml`. Commit and push that configuration change.
5. Open `https://isak-sherefedin.github.io/myweb/admin/` and sign in to edit the portfolio. Saved changes are committed to `main` and published by GitHub Pages.

If you use a custom domain, use its `/admin/` URL as the admin interface URL in Decap Turbo.
