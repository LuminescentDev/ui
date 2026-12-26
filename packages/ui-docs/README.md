## Cloudflare Workers

The docs Worker uses the [workspace Wrangler configuration](../../wrangler.jsonc). Both a preview run from the repository root and the docs package's deploy script use the same Worker and assets.

Run these commands from the repository root to build the docs and check the Worker bundle without uploading it.

```sh
vp run build
pnpm --dir packages/ui-docs exec wrangler versions upload --dry-run
```

To serve the built site at [http://localhost:8787/](http://localhost:8787/), run `pnpm --dir packages/ui-docs run serve`.

### Deployments

After authenticating with Cloudflare, run `pnpm run deploy` from the repository root to deploy the built site.

### Configuration

The Worker entry point is `packages/ui-docs/dist/_worker.js`. Wrangler serves the remaining files in `packages/ui-docs/dist` through the `ASSETS` binding.

After changing bindings in the root `wrangler.jsonc`, run `pnpm --dir packages/ui-docs run cf-typegen` to regenerate `worker-configuration.d.ts`.

For more details, see the [Wrangler configuration documentation](https://developers.cloudflare.com/workers/wrangler/configuration/).

### Bindings

Cloudflare Workers can interact with various Cloudflare resources through bindings:

- **KV**: Key-value storage
- **R2**: Object storage
- **D1**: SQL database
- **Durable Objects**: Strongly consistent storage
- **Queues**: Message queues
- **AI**: AI inference

Configure bindings in your `wrangler.jsonc` file. See the [bindings documentation](https://developers.cloudflare.com/workers/runtime-apis/bindings/) for more information.
