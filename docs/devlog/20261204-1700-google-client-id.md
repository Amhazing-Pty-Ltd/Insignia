- 20261204 @1700 — Google OAuth client ID (public) added to the `vars` of both
  environments in `wrangler.jsonc`, and dev redeployed. Sign-in stays off
  (`"google":false`) until `GOOGLE_CLIENT_SECRET` is set as a secret per
  environment; Harry sets that himself, never through chat. Next: once the
  dev secret exists, check health says `"google":true` and the sign-in
  redirect reaches Google with `insignia-dev.amhazing.com` as the callback.
