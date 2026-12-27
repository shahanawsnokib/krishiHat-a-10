# Beginner’s guide

Read the [frontend README](../README.md) for live links, demo logins, and setup commands. Use the [frontend structure](PROJECT_STRUCTURE.md) when you need to find a file.

## Follow a feature through the app

1. Open `src/app/batches/page.tsx` to see how URL filters drive the harvest list.
2. Open `src/lib/server-batches.ts` to see the request to Express. The server’s batches service builds the MongoDB query and returns a page of results.
3. Open `src/components/sandbox-checkout.tsx` to see the pre-order form. It displays an estimate while the API calculates the authoritative total.
4. Open `src/lib/auth-client.ts` to see how the logged-in client attaches a JWT to protected requests.
5. Open the [backend architecture guide](https://github.com/shahanawsnokib/a-10-server/blob/main/docs/ARCHITECTURE.md) to follow the payment and fulfilment states.

Start with a small change, run the [development checks](WORKFLOW.md), and test the affected role in the browser.
