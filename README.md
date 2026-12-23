# Grand6 examples

Three small programs that use the [Grand6 API](https://developers.grand6.dev), the API for GTA 6 data. All of them run without an account.

| Folder | What it is | Start it |
| --- | --- | --- |
| [map-embed](map-embed) | The hotels of GTA 6 on a Leaflet map, in one HTML file | Open `map-embed/index.html` in a browser |
| [safe-finder](safe-finder) | A search field for safe codes, in one HTML file | Open `safe-finder/index.html` in a browser |
| [discord-command](discord-command) | A Discord bot that answers `/gta coupe` | See below |

## Discord command

You need Node.js 22 or newer.

1. Create an application in the [Discord developer portal](https://discord.com/developers/applications), open "Bot" and copy the token.
2. Under "OAuth2" choose the scopes `bot` and `applications.commands`, open the address it gives you and add the bot to your server.
3. Start the bot:

```sh
npm install
DISCORD_TOKEN=your-token npm run bot
```

## Limits and keys

Without a key you have 60 requests an hour per IP address. The two pages need no key, because each visitor uses their own limit. For the bot, [make a free key](https://developers.grand6.dev/account/keys) and set it as `GRAND6_KEY`. Never put a key into a page: everybody who opens it can read it.

## More

- [Recipes](https://developers.grand6.dev/recipes) explain the map, the bot and two more programs step by step
- [@grand6/client](https://github.com/Grand6-dev/grand6-js) is the TypeScript client
- [The MCP server](https://github.com/Grand6-dev/grand6-mcp) connects AI assistants to the same data

## Licence

The code is under the [MIT licence](LICENSE), so take what you need. The data has its own licences. Keep the "Data by Grand6" link where people see the data. The [licence page](https://developers.grand6.dev/licence) has the details.

Grand6 is a fan project. It is not connected to Rockstar Games or Take-Two Interactive.
