<h1>
  <img width="32" height="32" src="icons/icon_128.png">
  Dev Profile Icons
</h1>

<p>
  <picture>
    <a href="https://chromewebstore.google.com/detail/ledidlccnpfooopagmkgihgibfbnbbnp">
      <img src="https://img.shields.io/badge/Chrome-in%20review-lightgrey?style=flat-square&logo=google-chrome&logoColor=white" alt="Chrome Web Store: in review">
    </a>
  </picture>
  <picture>
    <a href="https://addons.mozilla.org/firefox/addon/2910927/">
      <img src="https://img.shields.io/amo/users/2910927?style=flat-square&logo=firefox&logoColor=white&label=Firefox%20users&color=%23FF7139" alt="Firefox add-ons">
    </a>
  </picture>
</p>

This extension prettifies the social links on developer profiles. It replaces generic links with recognisable icons and short usernames, making it easier to identify social profiles.

## Support

**Currently Supported**

- [x] StackOverflow
- [x] Observable
- [x] Telegram
- [x] Threads
- [x] Steam
- [x] Behance
- [x] Figma
- [x] ResearchGate
- [x] Dev.to
- [x] Discord
- [x] Flickr
- [x] Matrix
- [x] TikTok
- [x] Pintrest
- [x] Itch.io
- [x] Linktree
- [x] Spotify
- [x] Medium
- [x] Nuget
- [x] Docker Hub
- [x] Gravatar
- [x] Twitter - *Not supported when used at the main link*
- [x] OpenStreetMap
- [x] Codeberg
- [x] Warpcast/Farcaster
- [x] Tangled

**Considering Adding**

- [ ] YouTube - *A few URL formats aren't supported e.g. ThePrimeagen's profile*
- [ ] Twitch - *Not supported when used in the main link*
- [ ] Bilibili
- [ ] Hubzilla
- [ ] Leetcode

## Development

Built using [Node 22 LTS](https://nodejs.org/en/download). May work fine with earlier versions but I haven't checked them.

Install required libraries
```sh
npm install
```

Compile TypeScript and copy over required files
```sh
npm run watch
```

Launch the extension using Mozilla's `web-ext`
```sh
npm run test:firefox
npm run test:chrome
```

### Package

```sh
npm run package
npm run package:src
```

`package` builds one zip for each browser. The Firefox build keeps the add-on ID so existing users get updates, and the Chrome build leaves it out.

### Store listings

The listing text is in [docs/description.md](docs/description.md). The icons and store images are generated from [docs/source](docs/source):

```sh
npm run images          # Render the icons and store images
npm run images:capture  # Re-take the profile screenshots used in them
```

## Contributing

Contributions are welcome! If you have suggestions or improvements, feel free to open an issue or submit a pull request.
