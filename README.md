# @viclafouch/plutot-config

The rules that my projects share for [plutot](https://viclafouch.github.io/plutot/), which refuses a package during the install and names what to use instead.

> [!WARNING]
> **These are my choices, and not advice.** They refuse excellent packages only because I like another one. Copy the repository, and write your own.

## Make yours

1. Click **Use this template** on GitHub.
2. Put your name in `package.json`, such as `@acme/plutot-config`.
3. Empty [`rules.json`](rules.json), and write your rules in it:

   ```json
   {
     "replace": {
       "axios": { "with": "@acme/http", "why": "Our client adds the login." }
     },
     "block": { "left-pad": "Write it yourself." },
     "allow": ["ts-node"]
   }
   ```

4. Publish it on npm, or on the registry of your company.

The tests keep the list in order, and each reason true. [Every field of a rule](https://viclafouch.github.io/plutot/docs/config/)

## Follow it

```bash
pnpm add -D @acme/plutot-config
```

```ts
// plutot.config.ts
import { defineConfig } from 'plutot'

export default defineConfig({
  extends: ['@acme/plutot-config']
})
```

A project keeps in its own config what its stack or its product forces, and it wins over the list.
