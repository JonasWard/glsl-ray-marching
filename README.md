# glsl-ray-marching

This is a POC for a configurators which stores it's whole state in the URL.
An antd based UI is used to handle the url-safe-bitpacking StateDataModel.

## Pattern Generator

This the latest iteration on a SDF based pattern generator.

A pattern is made of up to three nested methods. There are two ways to control them:

- **Explore**: one slider along a loop of presets, with separate settings to fine-tune it.
- **Edit by hand**: every setting of every layer, starting from what is on screen.

### Links

Links store a version, so older ones keep working. Before changing what is stored, keep in mind that:

- the definitions in `src/modelDefinition/types/version*.ts` and the loops in `src/pattern/loops` are never changed, only added to
- version 0 links are converted to the current version in `src/modelDefinition/convertVersion0.ts`

Run the tests with `bun run test`.
