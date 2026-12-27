# Development workflow

1. Start the [Express backend](https://github.com/shahanawsnokib/a-10-server#run-locally), then start the frontend using the [local setup](../README.md#run-locally).
2. Identify the affected role and API contract. Use a small development dataset to cover loading, empty, success, and failure states.
3. Run `npm test`, `npm run lint`, `npm run typecheck`, and `npm run build`. When an API contract changes, run server tests too.
4. Verify the changed workflow in a browser. Check a narrow and a wide viewport, a refreshed private route, and access from a different role. Use SSLCommerz sandbox test data for payment changes.
5. Commit the work with a descriptive message. Use the [release checklist](https://github.com/shahanawsnokib/a-10-server/blob/main/docs/OPERATIONS.md#release-checklist) when publishing both applications.

The buyer journey is browse, pre-order, sandbox checkout, and order tracking. The operator journey is register, wait for verification, publish a harvest, review orders, and fulfil it. The admin journey is create or maintain the crop list, verify operators, and inspect platform activity.
