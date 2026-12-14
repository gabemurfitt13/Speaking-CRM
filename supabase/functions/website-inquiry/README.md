# website-inquiry

Receives signed contact-form submissions from the WordPress plugin in `wordpress/clear-crm/`
and stores them through the `receive_website_inquiry` database function.

`index.ts` is copied from the deployed function (version 4). Deploy with `verify_jwt = false`:
the plugin authenticates with an HMAC signature instead of a Supabase login.

The deployed function also has a `private-config.ts` that exports `SIGNING_KEY`. That file
is **not** in this repository and is ignored by git, because this repository is public.
To redeploy, create it next to `index.ts`:

```ts
export const SIGNING_KEY = "<same value as CLEAR_CRM_SIGNING_KEY in WordPress>";
```

A safer long-term setup is to store the key as a function secret
(`npx supabase secrets set CLEAR_CRM_SIGNING_KEY=...`) and read it with
`Deno.env.get('CLEAR_CRM_SIGNING_KEY')`, so no key file is needed at all.
