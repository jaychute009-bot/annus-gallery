# Annu's Gallery

A personal photo and video gallery, hosted free on GitHub Pages.
Upload photos into the `media` folder and the website updates by itself in about a minute.

## Before you start: know these limits
- **Public:** on a free GitHub account, this repository and every photo in it can be seen by anyone.
  Only upload photos you're happy for anyone to see.
- **25 MB per file** when uploading through the GitHub website. Most iPhone photos are 2–5 MB;
  videos longer than about 10–15 seconds are usually bigger than 25 MB.
- **1 GB in total** for the whole site.

## The website
**https://jaychute009-bot.github.io/annus-gallery/**

It's already set up: Pages publishes from GitHub Actions (**Settings → Pages → Source: GitHub Actions**),
and the **Publish gallery** workflow in the **Actions** tab runs after every upload.

## Adding photos and videos
1. In the repository, open the `media` folder.
2. Click **Add file → Upload files**, drag photos and videos in, and click **Commit changes**.
3. About a minute later, refresh the website. The new items appear first.

**Albums:** on a computer, put the photos in a folder (for example `Goa trip`) and drag the whole
folder into **Add file → Upload files** while you're inside `media`. Each folder inside `media`
becomes an album button.

**Captions** come from the file name: `beach-sunset.jpg` shows as "Beach sunset".

**From an iPhone:** open github.com in Safari (sign in), go to the `media` folder,
then **Add file → Upload files** and choose from Photos. If the upload option is missing,
tap **aA → Request Desktop Website** in Safari's address bar.

## iPhone photo formats
Set **Settings → Camera → Formats → Most Compatible** so new photos save as JPG and videos as H.264.
HEIC photos don't show in most browsers other than Safari.

Supported files: jpg, jpeg, png, gif, webp, avif, mp4, webm, mov, m4v.

## Removing a photo
Open it in the `media` folder, click **⋯ → Delete file**, and commit. Note: GitHub keeps old
versions in the repository's history, so deleting from the site doesn't erase every copy.

## Changing the name
Edit `index.html` (click it, then the pencil icon) and change `Annu&#39;s Gallery` in the three places
it appears (`&#39;` is how the apostrophe is written there).

## If something goes wrong
- **Site shows "404":** check **Settings → Pages** (Source must be **GitHub Actions**) and that the
  latest run in the **Actions** tab has a green tick. To re-publish by hand: **Actions → Publish gallery
  → Run workflow**.
- **New photos don't appear:** wait a minute, then refresh. Check the **Actions** tab for a red cross;
  click it to see what went wrong.
- **"File too large":** the file is over 25 MB. Upload a shorter or smaller video.
