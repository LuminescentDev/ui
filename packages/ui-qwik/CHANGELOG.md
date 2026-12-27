# Changelog

## 7.1.0 (2026-12-27)

- Add keyboard navigation for tabs, select menus and opacity controls. Support floating sidebars and horizontal color pickers.
- Keep form controls in sync across resets and parent updates. Fix color opacity, pointer capture, input bounds, focus restoration and listener cleanup.
- Limit hover measurements to one per frame. Support NodeNext types and CommonJS consumers, and exclude playground modules from the package.

## [7.0.0](https://github.com/LuminescentDev/ui/compare/v6.7.0...v7.0.0) (2026-10-01)


### ⚠ BREAKING CHANGES

* implement bottom tab bar for mobile and separate slot for hamburger panel and add ButtonContainer and Tabs

### Features

* add --lum-depth variable and integrate depth-based styling across components ([a2948b9](https://github.com/LuminescentDev/ui/commit/a2948b9e0091026eede84580c9ba678fdd9da2b2))
* add --lum-label-gap variable and update Label component for dynamic gap styling ([1128c44](https://github.com/LuminescentDev/ui/commit/1128c44dfb1b0a8390d33163bbc609ea59acf7e3))
* add border radius utility classes for enhanced styling options ([e906038](https://github.com/LuminescentDev/ui/commit/e9060387b9116cc1c8eeb221b7589818577c9daf))
* add Luminescent UI React library with components and documentation ([28d224b](https://github.com/LuminescentDev/ui/commit/28d224baf4be0898f2517317bd1b238f1aa2d233))
* add more color variables ([6bee32e](https://github.com/LuminescentDev/ui/commit/6bee32ead78a3e6fcbc70da60807e0d10609a937))
* add opacity support to ColorInput and document new Luminescent utility classes. ([26113c6](https://github.com/LuminescentDev/ui/commit/26113c62c4005665c71e87f06e69a065a626924c))
* add RangeInput component ([55bf12d](https://github.com/LuminescentDev/ui/commit/55bf12de78855f1c8e4aa30d072c5260c62e8e7a))
* add Sidebar component and update imports in elements and root ([6301903](https://github.com/LuminescentDev/ui/commit/6301903073342604338a9d5bff2e0a9d9e492e1e))
* add Slot support and update styling for Tabs component items ([e0cee1a](https://github.com/LuminescentDev/ui/commit/e0cee1a8ea51d692e83e60f4a93707fabf8e7b39))
* add support for panelProps and assign listbox role to SelectMenu dropdown panels ([f650bb6](https://github.com/LuminescentDev/ui/commit/f650bb6eae90fdc6cf578d8fdf35b7c4bfce1452))
* add Vite configuration for Qwik documentation with Tailwind CSS support ([0277c78](https://github.com/LuminescentDev/ui/commit/0277c78f4553ab1dae6dabc3e28fdb65538e4668))
* enhance Dropdown and SelectMenu components with top alignment option ([4b4d935](https://github.com/LuminescentDev/ui/commit/4b4d935bb2842a4701ac3fe0dc45605291abe0ec))
* enhance LumClasses and CSS utilities with detailed background class descriptions and improved utility definitions ([75e607e](https://github.com/LuminescentDev/ui/commit/75e607e6d88626dd2eedf85faecc71ac27cf5ef5))
* enhance SelectMenu component with additional props for customization ([435431b](https://github.com/LuminescentDev/ui/commit/435431bf46b255d5871f2789ce1af63d9837202b))
* enhance Tabs component to support permanent tabs and update TabValue type ([8182a70](https://github.com/LuminescentDev/ui/commit/8182a70fb3f913c7f5a78136075afad57be32520))
* highlight active value in selectmenu ([21c36be](https://github.com/LuminescentDev/ui/commit/21c36be3d0df00cafb07842d939d05b218ae6011))
* implement bottom tab bar for mobile and separate slot for hamburger panel and add ButtonContainer and Tabs ([262cb20](https://github.com/LuminescentDev/ui/commit/262cb207149323b5bf8065756d69457d9c8dd8b2))
* improved CSS utility styles, and dropdown interaction updates and accessibility ([b2f18d5](https://github.com/LuminescentDev/ui/commit/b2f18d5b07d6e8bee6891bc363ee45fd21881c5b))
* **nav:** auto-dismiss mobile menu on outside clicks; add nodismiss opt-out ([49b8ba1](https://github.com/LuminescentDev/ui/commit/49b8ba11bec95b2deafff7c4150d8981e0025228))
* opacity support in color picker ([b14de4b](https://github.com/LuminescentDev/ui/commit/b14de4b0c36011470d354cdf189baa5fb89370d0))
* remove blobs, will be added to a separate package maybe, add outerprops and innerprops for fine tuning some nested elements or wrapping elements, and make navbar simpler ([4056dcd](https://github.com/LuminescentDev/ui/commit/4056dcdfa24046ff1b0d994d8b0b80831a71dd09))
* split SelectMenu into Dropdown and SelectMenu components, rename Dropdown to DropdownButton ([8cc7c81](https://github.com/LuminescentDev/ui/commit/8cc7c81c8189a1fb9f8a1e3bd17e7d0fc1870740))
* **ui-docs, ui-qwik:** add new components and markdown documentation ([557b86f](https://github.com/LuminescentDev/ui/commit/557b86fce61b80fb22df0b8c3039cf9e9f84173e))
* update a bunch of stuff ([3e7ed79](https://github.com/LuminescentDev/ui/commit/3e7ed791fa0c1b2e4a2ffb3a9ad225df1e568c1f))
* update components to use ClassList and getClassObject for class management ([4d65907](https://github.com/LuminescentDev/ui/commit/4d65907f2f5015d459980e9ce317e450a3e179f7))
* update package.json files across multiple packages to include homepage, bugs, author, and repository information ([397765f](https://github.com/LuminescentDev/ui/commit/397765f6ea4ccd323a782a515e94db650df9f1c0))
* update SelectMenu to handle default selection and custom slots for dropdown rendering ([e9b1f11](https://github.com/LuminescentDev/ui/commit/e9b1f1108a003548631243e07fdd7a3bd2f57dc0))
* update text color variables to use lum-text and lum-text-secondary ([7934342](https://github.com/LuminescentDev/ui/commit/7934342690a73536ee069cc7ad35eeb890c6aadf))
* update Toggle component for new lum-bg classes and enhance customization options ([d965fb6](https://github.com/LuminescentDev/ui/commit/d965fb6cd2ebcd52059195dbf1c63815d75bfd4d))
* update version to 7.0.0-qwikv2 and enhance UI components ([8687da0](https://github.com/LuminescentDev/ui/commit/8687da0dc4fda3b6b9bd05e57ddc4c3a0e6b2465))
* vite+ ([73796db](https://github.com/LuminescentDev/ui/commit/73796dba80c1fe2e20e26ce1d600f5bd507d721a))
* working qwik v2 (kinda) and switch to bun ([9b16118](https://github.com/LuminescentDev/ui/commit/9b1611864398d76d5b59d9210bb5c0ce719112b7))


### Bug Fixes

* add flex class to body ([87b0381](https://github.com/LuminescentDev/ui/commit/87b038169cef0601ea134fa885154c343fa0e6a7))
* add return type to getClassObject function for better type safety ([fa977a8](https://github.com/LuminescentDev/ui/commit/fa977a8ec350ad381429ff420ba124ea7c6edd63))
* add type import to suppress TypeScript warnings ([359265a](https://github.com/LuminescentDev/ui/commit/359265a7c0d3c875fd2875c1791750bfede7a16c))
* adjust height of color gradient bar in ColorPicker component ([25f613f](https://github.com/LuminescentDev/ui/commit/25f613f926baad436e276d2e2b9da1a72a97ae11))
* adjust mobile navigation bottom margin for safe area insets and optimize transform rendering ([febebf6](https://github.com/LuminescentDev/ui/commit/febebf682f2bf95712180d966eec481939ce94af))
* adjust RangeInput layout to use 'justify-evenly' and add min support ([762d2ac](https://github.com/LuminescentDev/ui/commit/762d2acd5535757e21ae31041c8e6f8e9b93bb89))
* bump version to 6.8.3-2 in package.json ([c14c30e](https://github.com/LuminescentDev/ui/commit/c14c30e0713880122c915fa8757405d6f8213d23))
* change div to span for consistent element usage in SelectMenu options ([62d9092](https://github.com/LuminescentDev/ui/commit/62d90927fb7ed655ec099ccbf4ef3c16125278c0))
* change value parsing from parseInt to parseFloat in RangeInputRaw ([e2e6ada](https://github.com/LuminescentDev/ui/commit/e2e6ada5a88f4129753b9ae901aac450a8e44108))
* correct slot usage in Label component for before and after label rendering ([73ba812](https://github.com/LuminescentDev/ui/commit/73ba81285d8cee3705bfdede15511b9f38c49e81))
* correct version number in package.json to 7.0.0-0 ([900dad0](https://github.com/LuminescentDev/ui/commit/900dad07395dc6234968cc5a05aa78b8b34c330b))
* **hoverable:** use bounding rect for mouse coords, correct rotation math, and add smooth enter/leave transitions ([137de44](https://github.com/LuminescentDev/ui/commit/137de44582dd444f62397c2885c280e1a43d74cc))
* improve menu dismissal logic to ignore clicks on elements with 'nav-ignore-dismiss' class ([fed1049](https://github.com/LuminescentDev/ui/commit/fed1049a02bef98dfae51015146e28be080e8e15))
* **nav:** add title attribute to hamburger button for accessibility ([63647dd](https://github.com/LuminescentDev/ui/commit/63647ddf934c1607806fcbb8fcb799e4849e9326))
* prevent menu dismissal when clicking on elements with noNavDismiss attribute ([6ce45c2](https://github.com/LuminescentDev/ui/commit/6ce45c2a19de299da8c5ab1de837a2e82a1154c3))
* reorganize Tailwind configuration by excluding old file and adding new keyframe animations ([422cde8](https://github.com/LuminescentDev/ui/commit/422cde8c381a43661b30ff3ea73f3acdf6fc9845))
* **SelectMenu:** refactor to use useSignal for select reference and remove id prop ([fde776b](https://github.com/LuminescentDev/ui/commit/fde776b6c114f3dea135d40b583e843be7cef9aa))
* **styles:** add support for superellipse border shape in settings ([97794ad](https://github.com/LuminescentDev/ui/commit/97794ad74b545ef7a5f5e77cce0931f5528eb498))
* **styles:** update box-shadow to use border color for consistency ([98cf6e2](https://github.com/LuminescentDev/ui/commit/98cf6e202bbbd575a699b0b1641b5d4816cdc4e6))
* **toggle:** enhance focus styles for improved accessibility ([98cf6e2](https://github.com/LuminescentDev/ui/commit/98cf6e202bbbd575a699b0b1641b5d4816cdc4e6))
* **tsconfig:** correct path for @luminescent/ui-qwik to use index.ts ([d951b22](https://github.com/LuminescentDev/ui/commit/d951b22722a2ab80d333fa2d0ce7127b1f424bae))
* types ([76ee6bc](https://github.com/LuminescentDev/ui/commit/76ee6bc5a155a33e22bf58a4a009c2d1fa5c96ea))
* update color validation regex in ColorPicker component ([8d98476](https://github.com/LuminescentDev/ui/commit/8d984765c3814273cf6d1e381319954c1d8e27b2))
* update default min and max values in RangeInputRaw and adjust tick rendering logic ([0f8f872](https://github.com/LuminescentDev/ui/commit/0f8f872fc0800101ef08b4bb587eb8e620556dbb))
* update dependencies to latest versions ([d5524ad](https://github.com/LuminescentDev/ui/commit/d5524ad9341c5fc90eb97e191d435eeba97aec0d))
* update onChange$ type to use QRL again ([6663516](https://github.com/LuminescentDev/ui/commit/6663516fd89b3b3802e6283e798612d8eb48b3c7))
* update SelectMenu component to correctly set dropdown ID and improve accessibility ([0f63bef](https://github.com/LuminescentDev/ui/commit/0f63bef7e6cce2ca19fc0ae6b7ce1ada8957f98e))
* update Tabs component styling to conditionally apply padding based on tab permanence ([e7cf440](https://github.com/LuminescentDev/ui/commit/e7cf4409c968db818e7b504ed76c5dbbf8137823))


### Code Refactoring

* consolidate component architecture and unify build configuration across UI packages ([7f6552e](https://github.com/LuminescentDev/ui/commit/7f6552eb0be61ad5ecc00ace1e1b313cf51e96a0))
* encapsulate mouse interaction handlers within mouse down methods in ColorPicker component ([50903dc](https://github.com/LuminescentDev/ui/commit/50903dcbff4213d867fa5d34e0c2d6d8bea6b960))
* enhance Label component styling and class handling ([6c77eec](https://github.com/LuminescentDev/ui/commit/6c77eec9713ecc3e360cc8d3f71fd9f548bbc5af))
* **Nav:** simplify click handling and dismiss logic for menu ([b0d500c](https://github.com/LuminescentDev/ui/commit/b0d500ca2e635145cb0eb5a36f18fec3eab63ae9))
* remove --lum-default-alpha variable and related logic from settings and CSS ([ac66c06](https://github.com/LuminescentDev/ui/commit/ac66c068b700168021b6fc04cc888db0894d8b15))
* remove deprecated logo components and related types ([3cb6ebc](https://github.com/LuminescentDev/ui/commit/3cb6ebcb18a7e903980023f1acd34dd609c043de))
* remove requirement of onIncrement$ and onDecrement$ props from NumberInput components and only make it so that it overwrites the entire behaviour, add scroll support ([69f0444](https://github.com/LuminescentDev/ui/commit/69f04443957c33ccdcb6d6b6f49914e0f68ea074))
* rename borderLightness to borderMix and add bordercolor ([1d64b07](https://github.com/LuminescentDev/ui/commit/1d64b078ae400cb9dce13ac40563e48c5bc0b8a7))
* simplify click handling and class assignment in Nav component ([bd59e9b](https://github.com/LuminescentDev/ui/commit/bd59e9b1661f642b6b80ee332a93a4f87894cfd1))
* tighten transition utilities and standardize selector syntax ([411521b](https://github.com/LuminescentDev/ui/commit/411521b9fb5d0432210c10c9ccb633d6385ba3ff))
* update class handling in multiple components ([75d3947](https://github.com/LuminescentDev/ui/commit/75d39471e371c974c4d0c67c5984a989b5ef9f25))
* update ColorInput and ColorPicker components to use CSS variables for background color ([930d77c](https://github.com/LuminescentDev/ui/commit/930d77cbb48a9953febe5afac362a83380119daa))
* update SelectMenu to render custom slots within the button element ([8080183](https://github.com/LuminescentDev/ui/commit/80801834c7960c238c938ebe7efcc4cd436a0884))

## [6.7.0](https://github.com/LuminescentDev/ui/compare/v6.6.3...v6.7.0) (2026-03-09)

### Features

- add --lum-depth variable and integrate depth-based styling across components ([a2948b9](https://github.com/LuminescentDev/ui/commit/a2948b9e0091026eede84580c9ba678fdd9da2b2))
- add Luminescent UI React library with components and documentation ([28d224b](https://github.com/LuminescentDev/ui/commit/28d224baf4be0898f2517317bd1b238f1aa2d233))
- add more color variables ([6bee32e](https://github.com/LuminescentDev/ui/commit/6bee32ead78a3e6fcbc70da60807e0d10609a937))
- add RangeInput component ([55bf12d](https://github.com/LuminescentDev/ui/commit/55bf12de78855f1c8e4aa30d072c5260c62e8e7a))
- add Sidebar component and update imports in elements and root ([6301903](https://github.com/LuminescentDev/ui/commit/6301903073342604338a9d5bff2e0a9d9e492e1e))
- enhance SelectMenu component with additional props for customization ([435431b](https://github.com/LuminescentDev/ui/commit/435431bf46b255d5871f2789ce1af63d9837202b))
- **nav:** auto-dismiss mobile menu on outside clicks; add nodismiss opt-out ([49b8ba1](https://github.com/LuminescentDev/ui/commit/49b8ba11bec95b2deafff7c4150d8981e0025228))
- opacity support in color picker ([b14de4b](https://github.com/LuminescentDev/ui/commit/b14de4b0c36011470d354cdf189baa5fb89370d0))
- update a bunch of stuff ([3e7ed79](https://github.com/LuminescentDev/ui/commit/3e7ed791fa0c1b2e4a2ffb3a9ad225df1e568c1f))
- update text color variables to use lum-text and lum-text-secondary ([7934342](https://github.com/LuminescentDev/ui/commit/7934342690a73536ee069cc7ad35eeb890c6aadf))
- update Toggle component for new lum-bg classes and enhance customization options ([d965fb6](https://github.com/LuminescentDev/ui/commit/d965fb6cd2ebcd52059195dbf1c63815d75bfd4d))

### Bug Fixes

- adjust RangeInput layout to use 'justify-evenly' and add min support ([762d2ac](https://github.com/LuminescentDev/ui/commit/762d2acd5535757e21ae31041c8e6f8e9b93bb89))
- change value parsing from parseInt to parseFloat in RangeInputRaw ([e2e6ada](https://github.com/LuminescentDev/ui/commit/e2e6ada5a88f4129753b9ae901aac450a8e44108))
- **hoverable:** use bounding rect for mouse coords, correct rotation math, and add smooth enter/leave transitions ([137de44](https://github.com/LuminescentDev/ui/commit/137de44582dd444f62397c2885c280e1a43d74cc))
- improve menu dismissal logic to ignore clicks on elements with 'nav-ignore-dismiss' class ([fed1049](https://github.com/LuminescentDev/ui/commit/fed1049a02bef98dfae51015146e28be080e8e15))
- **nav:** add title attribute to hamburger button for accessibility ([63647dd](https://github.com/LuminescentDev/ui/commit/63647ddf934c1607806fcbb8fcb799e4849e9326))
- prevent menu dismissal when clicking on elements with noNavDismiss attribute ([6ce45c2](https://github.com/LuminescentDev/ui/commit/6ce45c2a19de299da8c5ab1de837a2e82a1154c3))
- **SelectMenu:** refactor to use useSignal for select reference and remove id prop ([fde776b](https://github.com/LuminescentDev/ui/commit/fde776b6c114f3dea135d40b583e843be7cef9aa))
- **styles:** add support for superellipse border shape in settings ([97794ad](https://github.com/LuminescentDev/ui/commit/97794ad74b545ef7a5f5e77cce0931f5528eb498))
- **styles:** update box-shadow to use border color for consistency ([98cf6e2](https://github.com/LuminescentDev/ui/commit/98cf6e202bbbd575a699b0b1641b5d4816cdc4e6))
- **toggle:** enhance focus styles for improved accessibility ([98cf6e2](https://github.com/LuminescentDev/ui/commit/98cf6e202bbbd575a699b0b1641b5d4816cdc4e6))
- update default min and max values in RangeInputRaw and adjust tick rendering logic ([0f8f872](https://github.com/LuminescentDev/ui/commit/0f8f872fc0800101ef08b4bb587eb8e620556dbb))
- update SelectMenu component to correctly set dropdown ID and improve accessibility ([0f63bef](https://github.com/LuminescentDev/ui/commit/0f63bef7e6cce2ca19fc0ae6b7ce1ada8957f98e))

### Code Refactoring

- remove --lum-default-alpha variable and related logic from settings and CSS ([ac66c06](https://github.com/LuminescentDev/ui/commit/ac66c068b700168021b6fc04cc888db0894d8b15))
- rename borderLightness to borderMix and add bordercolor ([1d64b07](https://github.com/LuminescentDev/ui/commit/1d64b078ae400cb9dce13ac40563e48c5bc0b8a7))
- tighten transition utilities and standardize selector syntax ([411521b](https://github.com/LuminescentDev/ui/commit/411521b9fb5d0432210c10c9ccb633d6385ba3ff))
- update ColorInput and ColorPicker components to use CSS variables for background color ([930d77c](https://github.com/LuminescentDev/ui/commit/930d77cbb48a9953febe5afac362a83380119daa))
