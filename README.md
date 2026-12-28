# glsl-ray-marching

This is a POC for a configurators which stores it's whole state in the URL.
An antd based UI is used to handle the url-safe-bitpacking StateDataModel.

## Pattern Generator

This the latest iteration on a SDF based pattern generator.

A pattern is made of up to three nested methods. There are two ways to control them:

- **Explore**: one slider along a loop of presets, with separate settings to fine-tune it.
- **Edit by hand**: every setting of every layer, starting from what is on screen.

The same goes for the **tiling** (pre-processing) that repeats the pattern, and the **bands** (post-processing) it can be turned into.

### Links

Links store a version, so older ones keep working. Before changing what is stored, keep in mind that:

- the definitions in `src/modelDefinition/types/version*.ts` and the loops in `src/pattern/loops` are never changed, only added to
- links of older versions are converted step by step to the current version in `src/modelDefinition/parseLink.ts`

Run the tests with `bun run test`.
