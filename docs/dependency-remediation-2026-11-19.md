# Dependency remediation

Reviewed 19 November 2026 on Node 24.22.1 / npm 12.2.1. Fresh audit initially matched the independent report: **16 affected package entries (3 high, 12 moderate, 1 low), 13 distinct advisory IDs**. Following targeted updates and the two scoped overrides below, npm reports **0 entries and 0 distinct advisory IDs**. This is the current advisory feed, not a guarantee against undiscovered vulnerabilities.

## Compatible parent updates

`nuxt` now requires `^4.6.4`, locked to 4.6.4. Its [security release](https://github.com/nuxt/nuxt/releases/tag/v4.6.4) brings `nitropack` 2.13.6. Supported transitive updates include `@vercel/nft` 1.11.7, glob 14.0.6, minimatch 11.0.9, listhen 1.10.1 and node-forge 1.4.3. Vue, Vue Router, Prisma, Zod and the pinned Golar/TypeScript toolchain retain their existing application versions. No Prisma major migration or blanket audit-force update was used.

## Scoped overrides and compatibility basis

- `@prisma/config → deepmerge-ts@8.0.2`: Prisma 6.19.3 pins vulnerable 7.1.5; no fixed Prisma 6 parent is published. [The advisory](https://github.com/RebeccaStevens/deepmerge-ts/security/advisories/GHSA-ggr8-5vv4-36mx) fixes recursive graph handling in 8+. The [8.0 release changes](https://github.com/RebeccaStevens/deepmerge-ts/releases/tag/v8.0.0) concern deep Map merging, custom/Into metadata APIs and leak mutation. This consumer imports only `deepmerge`, passing it to c12 for trusted Prisma configuration with `dotenv`, RC, remote extensions and package lookup disabled. This project has no Prisma config using Maps/custom mergers. The focused regression loads a real temporary Prisma config, verifies nested plain-record merging/nonmutation and exercises a recursive graph without stack exhaustion. Schema generation/validation, fresh migration deployment/diff and actual persistence provide additional CLI/client compatibility evidence. Remove this override when a supported Prisma parent supplies the fixed dependency.
- `archiver → readdir-glob@4.0.0`: Nitro's supported archiver 8 still requests readdir-glob 3, which requests affected minimatch 10. The [readdir-glob 4 release](https://github.com/Yqnn/node-readdir-glob/releases/tag/v4.0.0) requests minimatch ^11.0.1, resolved to 11.0.9. Both versions use the named `Minimatch` constructor and `.match`; they do not use APIs removed in [minimatch 11](https://raw.githubusercontent.com/isaacs/minimatch/main/changelog.md). Node 24 satisfies its engine constraint. The focused regression traverses nested/brace/dotfile/ignored patterns through readdir-glob and independently lists the resulting archiver tar. The complete Nitro build and Docker build also exercise consumers. This override changes the parent within archiver only, not every minimatch consumer. Remove it when archiver supports the fixed parent range directly.

## Advisory reconciliation

All these IDs were present before and absent from the final audit:

| Family       | Distinct IDs                                                                                                                 | Closure                                                     |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Nuxt         | GHSA-r99w-jh2x-3mg9; GHSA-hf59-9xwc-2g4p; GHSA-f3x9-2chm-73c8; GHSA-mjrq-cffv-q4qc; GHSA-96x6-fvhx-49hg; GHSA-r9jc-w898-3fv6 | Nuxt 4.6.4 and matched framework packages                   |
| deepmerge-ts | GHSA-ggr8-5vv4-36mx                                                                                                          | Scoped Prisma-config dependency 8.0.2                       |
| glob         | GHSA-3g3m-2fjr-6pw4                                                                                                          | Fixed glob 14 through supported Nitro/NFT update            |
| minimatch    | GHSA-g3hv-75wg-m249                                                                                                          | Fixed 11.0.9, including the scoped archive traversal parent |
| node-forge   | GHSA-6889-vf6x-f3g5; GHSA-w4xr-hqv8-ch44; GHSA-6cv4-p8m7-4r25; GHSA-j8rw-jp99-435v                                           | Fixed 1.4.3 through listhen                                 |

The former high entries were propagated from one Prisma-CLI configuration advisory; ordinary JSON enquiries cannot construct its cyclic object prerequisite. Glob/archive/forge chains are build/development tooling. Nuxt renderer fixes remain relevant to the server bundle even without a Nuxt runtime package manifest. The handoff records final built-output inspection and runtime behavior; no residual known advisory is accepted on the owner's behalf.
