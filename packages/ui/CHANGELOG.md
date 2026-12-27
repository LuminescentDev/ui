# Changelog

## 7.2.3 (2026-12-27)

- Run the exported CSS and directional radius regression tests through the package test script. Both stylesheets are unchanged from 7.2.2.

## [7.2.0](https://github.com/LuminescentDev/ui/compare/v7.1.0...v7.2.0) (2026-10-01)


### Features

* add --lum-depth variable and integrate depth-based styling across components ([a2948b9](https://github.com/LuminescentDev/ui/commit/a2948b9e0091026eede84580c9ba678fdd9da2b2))
* add --lum-label-gap variable and update Label component for dynamic gap styling ([1128c44](https://github.com/LuminescentDev/ui/commit/1128c44dfb1b0a8390d33163bbc609ea59acf7e3))
* add active for mobile click events ([52085c9](https://github.com/LuminescentDev/ui/commit/52085c91ce6665df2293c2880525980566822e7f))
* add border radius utility classes for enhanced styling options ([e906038](https://github.com/LuminescentDev/ui/commit/e9060387b9116cc1c8eeb221b7589818577c9daf))
* add lum-bg utility for enhanced background and border styling ([06e56fa](https://github.com/LuminescentDev/ui/commit/06e56fa69d36fb185cb326e7654037e1f4006b12))
* add more color variables ([6bee32e](https://github.com/LuminescentDev/ui/commit/6bee32ead78a3e6fcbc70da60807e0d10609a937))
* add release workflows and configuration ([3c6a613](https://github.com/LuminescentDev/ui/commit/3c6a6134a27d8c84d2d90f62bc6b89f46be33959))
* add Sidebar component and update imports in elements and root ([6301903](https://github.com/LuminescentDev/ui/commit/6301903073342604338a9d5bff2e0a9d9e492e1e))
* enhance border-radius utilities with superellipse support and multipliers ([da184de](https://github.com/LuminescentDev/ui/commit/da184de6aba665018860997a0e06e4dd67d2594f))
* enhance lum-toggle-bg utility with depth-based border and shadow effects ([d43c716](https://github.com/LuminescentDev/ui/commit/d43c7167adb4cbe98ec86ae01d2cc7cf46021c1c))
* enhance LumClasses and CSS utilities with detailed background class descriptions and improved utility definitions ([75e607e](https://github.com/LuminescentDev/ui/commit/75e607e6d88626dd2eedf85faecc71ac27cf5ef5))
* improved CSS utility styles, and dropdown interaction updates and accessibility ([b2f18d5](https://github.com/LuminescentDev/ui/commit/b2f18d5b07d6e8bee6891bc363ee45fd21881c5b))
* update a bunch of stuff ([3e7ed79](https://github.com/LuminescentDev/ui/commit/3e7ed791fa0c1b2e4a2ffb3a9ad225df1e568c1f))
* update package.json files across multiple packages to include homepage, bugs, author, and repository information ([397765f](https://github.com/LuminescentDev/ui/commit/397765f6ea4ccd323a782a515e94db650df9f1c0))
* update text color variables to use lum-text and lum-text-secondary ([7934342](https://github.com/LuminescentDev/ui/commit/7934342690a73536ee069cc7ad35eeb890c6aadf))
* update Toggle component for new lum-bg classes and enhance customization options ([d965fb6](https://github.com/LuminescentDev/ui/commit/d965fb6cd2ebcd52059195dbf1c63815d75bfd4d))
* vite+ ([73796db](https://github.com/LuminescentDev/ui/commit/73796dba80c1fe2e20e26ce1d600f5bd507d721a))


### Bug Fixes

* **lum-bg:** make focus state depth-aware with fading border and shadow ([87a97dc](https://github.com/LuminescentDev/ui/commit/87a97dce8e7817d289adcb57df5a80d85118dcd4))
* **lum-btn:** add gap to lum-btn-p-* utility for consistent button spacing ([6d022a4](https://github.com/LuminescentDev/ui/commit/6d022a4c214b60eb56616cd238c30b2d56b6e997))
* **lum-btn:** make button gap scalable via --lum-btn-gap-scale and remove hardcoded gap ([15f68d0](https://github.com/LuminescentDev/ui/commit/15f68d04868f1f9c652d3d7b10a12712c3c3722c))
* **lum-btn:** use clamp-based scaling for gap in lum-btn-p-* utility, removing --lum-btn-gap-scale ([8bd2ac3](https://github.com/LuminescentDev/ui/commit/8bd2ac3751503426972f1939023fbbd5823de49c))
* **styles:** add support for superellipse border shape in settings ([97794ad](https://github.com/LuminescentDev/ui/commit/97794ad74b545ef7a5f5e77cce0931f5528eb498))
* **styles:** simplify focus border color for consistency ([a6d3fec](https://github.com/LuminescentDev/ui/commit/a6d3fec641e9046a5c0a174da1d80ad0e2ea8806))
* **styles:** update box-shadow to use border color for consistency ([98cf6e2](https://github.com/LuminescentDev/ui/commit/98cf6e202bbbd575a699b0b1641b5d4816cdc4e6))
* **styles:** update focus styles for improved visibility and consistency ([9fe48cb](https://github.com/LuminescentDev/ui/commit/9fe48cbcba8b237e1cbef48eeee35450f5d279cc))
* **toggle:** enhance focus styles for improved accessibility ([98cf6e2](https://github.com/LuminescentDev/ui/commit/98cf6e202bbbd575a699b0b1641b5d4816cdc4e6))
* trigger erp ([d7d627d](https://github.com/LuminescentDev/ui/commit/d7d627dd280df85d363cc9c1630e2980beec07bb))
* update border color calculations to use background color in depth utilities ([b14c761](https://github.com/LuminescentDev/ui/commit/b14c761290b9766d39807f87b7a3a6cb393327a7))


### Code Refactoring

* consolidate component architecture and unify build configuration across UI packages ([7f6552e](https://github.com/LuminescentDev/ui/commit/7f6552eb0be61ad5ecc00ace1e1b313cf51e96a0))
* put depth css into one class that is shared among the other classes idk ([bad4712](https://github.com/LuminescentDev/ui/commit/bad4712912bd227186d08bd174e0b294b7b84ffa))
* remove --lum-default-alpha variable and related logic from settings and CSS ([ac66c06](https://github.com/LuminescentDev/ui/commit/ac66c068b700168021b6fc04cc888db0894d8b15))
* rename borderLightness to borderMix and add bordercolor ([1d64b07](https://github.com/LuminescentDev/ui/commit/1d64b078ae400cb9dce13ac40563e48c5bc0b8a7))

## [6.7.0](https://github.com/LuminescentDev/ui/compare/v6.6.3...v6.7.0) (2026-02-20)

### Features

- add --lum-depth variable and integrate depth-based styling across components ([a2948b9](https://github.com/LuminescentDev/ui/commit/a2948b9e0091026eede84580c9ba678fdd9da2b2))
- add active for mobile click events ([52085c9](https://github.com/LuminescentDev/ui/commit/52085c91ce6665df2293c2880525980566822e7f))
- add lum-bg utility for enhanced background and border styling ([06e56fa](https://github.com/LuminescentDev/ui/commit/06e56fa69d36fb185cb326e7654037e1f4006b12))
- add more color variables ([6bee32e](https://github.com/LuminescentDev/ui/commit/6bee32ead78a3e6fcbc70da60807e0d10609a937))
- add release workflows and configuration ([3c6a613](https://github.com/LuminescentDev/ui/commit/3c6a6134a27d8c84d2d90f62bc6b89f46be33959))
- add Sidebar component and update imports in elements and root ([6301903](https://github.com/LuminescentDev/ui/commit/6301903073342604338a9d5bff2e0a9d9e492e1e))
- enhance lum-toggle-bg utility with depth-based border and shadow effects ([d43c716](https://github.com/LuminescentDev/ui/commit/d43c7167adb4cbe98ec86ae01d2cc7cf46021c1c))
- update a bunch of stuff ([3e7ed79](https://github.com/LuminescentDev/ui/commit/3e7ed791fa0c1b2e4a2ffb3a9ad225df1e568c1f))
- update text color variables to use lum-text and lum-text-secondary ([7934342](https://github.com/LuminescentDev/ui/commit/7934342690a73536ee069cc7ad35eeb890c6aadf))
- update Toggle component for new lum-bg classes and enhance customization options ([d965fb6](https://github.com/LuminescentDev/ui/commit/d965fb6cd2ebcd52059195dbf1c63815d75bfd4d))

### Bug Fixes

- **lum-bg:** make focus state depth-aware with fading border and shadow ([87a97dc](https://github.com/LuminescentDev/ui/commit/87a97dce8e7817d289adcb57df5a80d85118dcd4))
- **lum-btn:** add gap to lum-btn-p-\* utility for consistent button spacing ([6d022a4](https://github.com/LuminescentDev/ui/commit/6d022a4c214b60eb56616cd238c30b2d56b6e997))
- **lum-btn:** make button gap scalable via --lum-btn-gap-scale and remove hardcoded gap ([15f68d0](https://github.com/LuminescentDev/ui/commit/15f68d04868f1f9c652d3d7b10a12712c3c3722c))
- **lum-btn:** use clamp-based scaling for gap in lum-btn-p-\* utility, removing --lum-btn-gap-scale ([8bd2ac3](https://github.com/LuminescentDev/ui/commit/8bd2ac3751503426972f1939023fbbd5823de49c))
- **styles:** add support for superellipse border shape in settings ([97794ad](https://github.com/LuminescentDev/ui/commit/97794ad74b545ef7a5f5e77cce0931f5528eb498))
- **styles:** simplify focus border color for consistency ([a6d3fec](https://github.com/LuminescentDev/ui/commit/a6d3fec641e9046a5c0a174da1d80ad0e2ea8806))
- **styles:** update box-shadow to use border color for consistency ([98cf6e2](https://github.com/LuminescentDev/ui/commit/98cf6e202bbbd575a699b0b1641b5d4816cdc4e6))
- **styles:** update focus styles for improved visibility and consistency ([9fe48cb](https://github.com/LuminescentDev/ui/commit/9fe48cbcba8b237e1cbef48eeee35450f5d279cc))
- **toggle:** enhance focus styles for improved accessibility ([98cf6e2](https://github.com/LuminescentDev/ui/commit/98cf6e202bbbd575a699b0b1641b5d4816cdc4e6))
- trigger erp ([d7d627d](https://github.com/LuminescentDev/ui/commit/d7d627dd280df85d363cc9c1630e2980beec07bb))

### Code Refactoring

- remove --lum-default-alpha variable and related logic from settings and CSS ([ac66c06](https://github.com/LuminescentDev/ui/commit/ac66c068b700168021b6fc04cc888db0894d8b15))
- rename borderLightness to borderMix and add bordercolor ([1d64b07](https://github.com/LuminescentDev/ui/commit/1d64b078ae400cb9dce13ac40563e48c5bc0b8a7))
