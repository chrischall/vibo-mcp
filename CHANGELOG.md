# Changelog

## [2.7.2](https://github.com/chrischall/vibo-mcp/compare/v2.7.1...v2.7.2) (2026-12-23)


### Bug Fixes

* **deps:** bump @chrischall/mcp-utils to 3.17.1 ([#239](https://github.com/chrischall/vibo-mcp/issues/239)) ([ca70a0d](https://github.com/chrischall/vibo-mcp/commit/ca70a0d846218d536528079b45edaaf2f2e4a573))
* **deps:** bump the production-dependencies group with 3 updates ([#233](https://github.com/chrischall/vibo-mcp/issues/233)) ([0cfe063](https://github.com/chrischall/vibo-mcp/commit/0cfe063b7ffb979fa34884e9bbac8f5e2e9902a1))


### Documentation

* **readme:** say the ContextMint Bridge store listings aren't public yet ([#236](https://github.com/chrischall/vibo-mcp/issues/236)) ([fcd0838](https://github.com/chrischall/vibo-mcp/commit/fcd08385797790431e213485bc844c0c4dc62e03))
* **skills:** say the ContextMint Bridge store listings aren't public yet ([#238](https://github.com/chrischall/vibo-mcp/issues/238)) ([b42276a](https://github.com/chrischall/vibo-mcp/commit/b42276a000bba4e4b2959aeef73cf69d04d07190))

## [2.7.1](https://github.com/chrischall/vibo-mcp/compare/v2.7.0...v2.7.1) (2026-12-21)


### Bug Fixes

* **client:** pace requests and back off when the service is rate limiting ([#230](https://github.com/chrischall/vibo-mcp/issues/230)) ([a5afb39](https://github.com/chrischall/vibo-mcp/commit/a5afb395cfed9e7a7191a490f0ce3399707711e3))

## [2.7.0](https://github.com/chrischall/vibo-mcp/compare/v2.6.0...v2.7.0) (2026-12-18)


### Features

* **events:** list events within a date range ([#229](https://github.com/chrischall/vibo-mcp/issues/229)) ([9b5de55](https://github.com/chrischall/vibo-mcp/commit/9b5de552b277696475bb96aba50419b5000fb824))


### Bug Fixes

* adopt mcp-utils 3.13 shared kit (brief view, mint hints, bridge port) ([#224](https://github.com/chrischall/vibo-mcp/issues/224)) ([d45a68d](https://github.com/chrischall/vibo-mcp/commit/d45a68d08aef21760937dcfe0e58d9e73f54796b))
* **deps:** bump cross-spawn ([#223](https://github.com/chrischall/vibo-mcp/issues/223)) ([11293e7](https://github.com/chrischall/vibo-mcp/commit/11293e794225a1fb1c7dadaaef604a352f25e4e9))
* **deps:** bump mcp-utils to 3.13.1 and address 3.13 kit review follow-ups ([#226](https://github.com/chrischall/vibo-mcp/issues/226)) ([bdf59c4](https://github.com/chrischall/vibo-mcp/commit/bdf59c49396f31484d94618b57d0f8ca3739ac29))
* **deps:** bump the production-dependencies group across 1 directory with 3 updates ([#228](https://github.com/chrischall/vibo-mcp/issues/228)) ([c25ae2f](https://github.com/chrischall/vibo-mcp/commit/c25ae2f419f679ca07b2aa77a7ca36f8ee4e3184))
* **deps:** bump the production-dependencies group with 3 updates ([#217](https://github.com/chrischall/vibo-mcp/issues/217)) ([d490df8](https://github.com/chrischall/vibo-mcp/commit/d490df8fa59bb9718c104e9bd87ee49b1c0553f5))

## [2.6.0](https://github.com/chrischall/vibo-mcp/compare/v2.5.0...v2.6.0) (2026-11-07)


### Features

* **uploads:** decode inline files strictly, cap every route, and add hosted upload slots ([#209](https://github.com/chrischall/vibo-mcp/issues/209)) ([e634045](https://github.com/chrischall/vibo-mcp/commit/e63404594fe9106248b06f4154da9cdb7439fb05))


### Bug Fixes

* **deps:** upgrade @chrischall/mcp-utils to 3.7.2 so uploads carry only the file's bytes ([#214](https://github.com/chrischall/vibo-mcp/issues/214)) ([9f2718d](https://github.com/chrischall/vibo-mcp/commit/9f2718d4d15b72bdd3537dc695e8721bf54d4c7d))


### Documentation

* **readme:** name vibo_set_profile_photo in the 2.6.0 upgrading note ([#215](https://github.com/chrischall/vibo-mcp/issues/215)) ([a6f3383](https://github.com/chrischall/vibo-mcp/commit/a6f3383b467568dba4d1ded75a1bc18f94f141a1))
* **uploads:** note the upload preview change for upgraders ([#212](https://github.com/chrischall/vibo-mcp/issues/212)) ([90cb688](https://github.com/chrischall/vibo-mcp/commit/90cb688d0fd5d37ff7d70202f206f2a7a2b0cc27))

## [2.5.0](https://github.com/chrischall/vibo-mcp/compare/v2.4.5...v2.5.0) (2026-11-04)


### Features

* context-group hints ([#205](https://github.com/chrischall/vibo-mcp/issues/205)) ([6423a27](https://github.com/chrischall/vibo-mcp/commit/6423a27deef8530f1d5138d6f0d667206fe4570a))


### Bug Fixes

* **brief:** align the brief view with the fleet contract ([#208](https://github.com/chrischall/vibo-mcp/issues/208)) ([659e921](https://github.com/chrischall/vibo-mcp/commit/659e921d9eb09bd5a9bcdb83b208a62593fa35f5))
* **brief:** escape an event title or notification header that starts with "-- " ([#207](https://github.com/chrischall/vibo-mcp/issues/207)) ([d579296](https://github.com/chrischall/vibo-mcp/commit/d579296cd87f96bbb95ae515b6c0e7b6a43e7573)), closes [#206](https://github.com/chrischall/vibo-mcp/issues/206)
* **deps:** bump @chrischall/mcp-utils ([#204](https://github.com/chrischall/vibo-mcp/issues/204)) ([9242a6a](https://github.com/chrischall/vibo-mcp/commit/9242a6a071c8f00296402e6ef0670fa60ee3fb51))
* **deps:** bump the production-dependencies group with 2 updates ([#200](https://github.com/chrischall/vibo-mcp/issues/200)) ([beb503d](https://github.com/chrischall/vibo-mcp/commit/beb503d186ccd2998f466641d28297f51084be34))
* **deps:** bump the production-dependencies group with 4 updates ([#202](https://github.com/chrischall/vibo-mcp/issues/202)) ([e391d7b](https://github.com/chrischall/vibo-mcp/commit/e391d7b98252b0e2c00f5ccc0e9191e0a5db36ee))


### Documentation

* **manifest:** match the description to the concise catalog summary ([#198](https://github.com/chrischall/vibo-mcp/issues/198)) ([57875c6](https://github.com/chrischall/vibo-mcp/commit/57875c6f0f28b9e7df0e24869de2971e08272d24))
* **mint:** add sample prompts for the public catalog ([#194](https://github.com/chrischall/vibo-mcp/issues/194)) ([f6209d3](https://github.com/chrischall/vibo-mcp/commit/f6209d387e6e8db6cbab65cfe87814f5f2eb2fb5))
* **mint:** fit the catalog summary within 200 characters ([#196](https://github.com/chrischall/vibo-mcp/issues/196)) ([036a27e](https://github.com/chrischall/vibo-mcp/commit/036a27e0d10044f95843457dde4787c33d7f344b))

## [2.4.5](https://github.com/chrischall/vibo-mcp/compare/v2.4.4...v2.4.5) (2026-10-16)


### Bug Fixes

* **deps:** bump the production-dependencies group with 5 updates ([#189](https://github.com/chrischall/vibo-mcp/issues/189)) ([32f933c](https://github.com/chrischall/vibo-mcp/commit/32f933c3a50412d35c28aee8e8858cbcc1d9c784))
* **deps:** update to mcp-utils 3.0.3 and gate writes with its confirmWrite kit ([#191](https://github.com/chrischall/vibo-mcp/issues/191)) ([96dc6ed](https://github.com/chrischall/vibo-mcp/commit/96dc6ed25464f826a9df85fe2fcb52ac77c8eb05))

## [2.4.4](https://github.com/chrischall/vibo-mcp/compare/v2.4.3...v2.4.4) (2026-10-09)


### Bug Fixes

* annotate tools truthfully and sync manifests with the served tools ([#186](https://github.com/chrischall/vibo-mcp/issues/186)) ([bc197ad](https://github.com/chrischall/vibo-mcp/commit/bc197ad89ea870096547cb7688ffc631dc33f6e3))
* declare the plugin MCP config under the mcpServers key Claude Code reads ([#187](https://github.com/chrischall/vibo-mcp/issues/187)) ([d52312b](https://github.com/chrischall/vibo-mcp/commit/d52312b9beb172150912bcf05aba4f7931ffb8d0))
* **deps:** update @chrischall/mcp-utils to 3.0.0 ([#185](https://github.com/chrischall/vibo-mcp/issues/185)) ([01768bd](https://github.com/chrischall/vibo-mcp/commit/01768bd900a9ee68a014bef7f4d4818e78b4f59c))
* resolve low-severity audit findings ([#182](https://github.com/chrischall/vibo-mcp/issues/182)) ([c85b93b](https://github.com/chrischall/vibo-mcp/commit/c85b93b5c18fa6023223a2cabd168cb2648e29fb))

## [2.4.3](https://github.com/chrischall/vibo-mcp/compare/v2.4.2...v2.4.3) (2026-10-07)


### Bug Fixes

* **deps:** bump source-map-js ([#179](https://github.com/chrischall/vibo-mcp/issues/179)) ([d205df3](https://github.com/chrischall/vibo-mcp/commit/d205df3e2527ddd3a6e8e2f79cf194d24f16662f))
* **deps:** bump the production-dependencies group with 2 updates ([#177](https://github.com/chrischall/vibo-mcp/issues/177)) ([1cb2df6](https://github.com/chrischall/vibo-mcp/commit/1cb2df650195af939f648e56e2eafbe86d4b1fee))
* **deps:** pick up MCP_CONFIRM_ELICITATION=off and fetchproxy 3.6 bridge fixes ([#180](https://github.com/chrischall/vibo-mcp/issues/180)) ([9acfb36](https://github.com/chrischall/vibo-mcp/commit/9acfb36603a32cdd52c420f18cdb69ba3df35747))


### Documentation

* document MCP_CONFIRM_ELICITATION ([#181](https://github.com/chrischall/vibo-mcp/issues/181)) ([2034d77](https://github.com/chrischall/vibo-mcp/commit/2034d77db90c81365924b221aa29635c67a35641))

## [2.4.2](https://github.com/chrischall/vibo-mcp/compare/v2.4.1...v2.4.2) (2026-10-05)


### Bug Fixes

* **deps:** require @chrischall/mcp-utils 2.14.0 and MCP SDK 2.3.0 ([#173](https://github.com/chrischall/vibo-mcp/issues/173)) ([183a0dc](https://github.com/chrischall/vibo-mcp/commit/183a0dc3ac9b2ef0b1c3a282ec48681a5f3bbc17))

## [2.4.1](https://github.com/chrischall/vibo-mcp/compare/v2.4.0...v2.4.1) (2026-10-03)


### Bug Fixes

* **deps:** adopt @chrischall/mcp-utils 2.12.0 upload vetting and GraphQL transport ([#168](https://github.com/chrischall/vibo-mcp/issues/168)) ([6b2276f](https://github.com/chrischall/vibo-mcp/commit/6b2276fa454182cc2bcc5ebc573df69579db4042))
* **deps:** bump @chrischall/mcp-utils to 2.10.0 ([#166](https://github.com/chrischall/vibo-mcp/issues/166)) ([e324394](https://github.com/chrischall/vibo-mcp/commit/e32439424408e7672e97872816297f3279d27d56))
* **deps:** bump @chrischall/mcp-utils to 2.13.0 ([#172](https://github.com/chrischall/vibo-mcp/issues/172)) ([6707c07](https://github.com/chrischall/vibo-mcp/commit/6707c0745a82a2f6c80bbbe5c355c69858ffea17))
* **deps:** bump dotenv in the production-dependencies group ([#163](https://github.com/chrischall/vibo-mcp/issues/163)) ([a77c7f7](https://github.com/chrischall/vibo-mcp/commit/a77c7f73afcf28025450542be4d91be1d53d8fbb))
* keep write approvals valid across a hosted restart (mcp-utils 2.11.0) ([#167](https://github.com/chrischall/vibo-mcp/issues/167)) ([6361372](https://github.com/chrischall/vibo-mcp/commit/6361372e2ea3343f4ade5573a13356fd56c23901))
* report CDN/WAF blocks as edge_blocked, not a rejected credential (mcp-utils 2.9.0) ([#165](https://github.com/chrischall/vibo-mcp/issues/165)) ([50a7123](https://github.com/chrischall/vibo-mcp/commit/50a7123dd91f18d544f1d73adb6ddb13b387ba6f))


### Documentation

* document the photo-upload symlink rule and fix stale requestSignal doc ([#170](https://github.com/chrischall/vibo-mcp/issues/170)) ([bfbb815](https://github.com/chrischall/vibo-mcp/commit/bfbb815e078467a6a48916f318ca7be7b6247715))
* replace restated PR policy with the fleet-policy pointer ([#171](https://github.com/chrischall/vibo-mcp/issues/171)) ([af2981c](https://github.com/chrischall/vibo-mcp/commit/af2981c21b67b5df33454a7cf72cd14f5b8674c0))

## [2.4.0](https://github.com/chrischall/vibo-mcp/compare/v2.3.1...v2.4.0) (2026-09-27)


### Features

* add section create/delete/reorder tools; fix song reorder, remove, add and comment validation ([#156](https://github.com/chrischall/vibo-mcp/issues/156)) ([35ee056](https://github.com/chrischall/vibo-mcp/commit/35ee0566f946304d5d9e0ca3c4af12edc8328c73))


### Bug Fixes

* **deps:** move to [@fetchproxy](https://github.com/fetchproxy) 3.4 for ContextMint Bridge errors, capability subsets and managed pins ([#157](https://github.com/chrischall/vibo-mcp/issues/157)) ([1c484b7](https://github.com/chrischall/vibo-mcp/commit/1c484b711b3cf1c0d94cbbda6f791b9c1fc58db1))
* **deps:** move to @chrischall/mcp-utils 2.8 and [@fetchproxy](https://github.com/fetchproxy) 3.4.1 for clearer browser-bridge errors ([#160](https://github.com/chrischall/vibo-mcp/issues/160)) ([f4b4c10](https://github.com/chrischall/vibo-mcp/commit/f4b4c10c7d33d6e2a5f3499c29388e16522ce692))

## [2.3.1](https://github.com/chrischall/vibo-mcp/compare/v2.3.0...v2.3.1) (2026-09-24)


### Bug Fixes

* **deps:** bump dotenv in the production-dependencies group ([#153](https://github.com/chrischall/vibo-mcp/issues/153)) ([1ab3aee](https://github.com/chrischall/vibo-mcp/commit/1ab3aee35f661c344953c646bf1f241fe42920a4))
* **vibo_list_event_users:** stop returning other members' emails by default ([#155](https://github.com/chrischall/vibo-mcp/issues/155)) ([db9f7c4](https://github.com/chrischall/vibo-mcp/commit/db9f7c4e71cce1944a66105375ced68cfd9a7089))

## [2.3.0](https://github.com/chrischall/vibo-mcp/compare/v2.2.3...v2.3.0) (2026-09-24)


### Features

* confirm writes with a preview token instead of confirm: true ([#150](https://github.com/chrischall/vibo-mcp/issues/150)) ([708c9cc](https://github.com/chrischall/vibo-mcp/commit/708c9cc575ad93ac7bc031fdb11676e97ac17ec0))

## [2.2.3](https://github.com/chrischall/vibo-mcp/compare/v2.2.2...v2.2.3) (2026-09-23)


### Bug Fixes

* vibo auth/permission errors, rotated-token restarts, write-timeout hints and upload-path confinement ([#148](https://github.com/chrischall/vibo-mcp/issues/148)) ([6429c93](https://github.com/chrischall/vibo-mcp/commit/6429c93af63c5dfb619e1ec32a7a3f9b6c15737c))

## [2.2.2](https://github.com/chrischall/vibo-mcp/compare/v2.2.1...v2.2.2) (2026-09-23)


### Bug Fixes

* **deps:** bump dotenv from 17.4.2 to 18.0.1 ([#144](https://github.com/chrischall/vibo-mcp/issues/144)) ([b574ddc](https://github.com/chrischall/vibo-mcp/commit/b574ddc19c2b4ec0499a02769d1ad9734212a34a))
* **deps:** bump zod in the production-dependencies group ([#143](https://github.com/chrischall/vibo-mcp/issues/143)) ([3f1cb72](https://github.com/chrischall/vibo-mcp/commit/3f1cb728771a7aa4f3d42d28f2d5a19a5810bc18))
* **deps:** require zod ^4.6.5 to match @chrischall/mcp-utils 2.4.0 ([#147](https://github.com/chrischall/vibo-mcp/issues/147)) ([b1a7e64](https://github.com/chrischall/vibo-mcp/commit/b1a7e648e63f3d4880aa93ab9d2918ff45e56d21))
* **deps:** upgrade @chrischall/mcp-utils to 2.4.0 and @fetchproxy/* to 3.2.0 ([#146](https://github.com/chrischall/vibo-mcp/issues/146)) ([949f6c5](https://github.com/chrischall/vibo-mcp/commit/949f6c591fde9fa1db3dc3ea083c43dc8a0bf859))

## [2.2.1](https://github.com/chrischall/vibo-mcp/compare/v2.2.0...v2.2.1) (2026-09-21)


### Bug Fixes

* **tools:** say which writes are destructive ([#137](https://github.com/chrischall/vibo-mcp/issues/137)) ([a4fe026](https://github.com/chrischall/vibo-mcp/commit/a4fe026d9a1e53fac3e8b64665295a8663ce959e))

## [2.2.0](https://github.com/chrischall/vibo-mcp/compare/v2.1.0...v2.2.0) (2026-09-20)


### Features

* **client:** honour the caller's cancellation on Vibo requests ([#133](https://github.com/chrischall/vibo-mcp/issues/133)) ([b808295](https://github.com/chrischall/vibo-mcp/commit/b8082957146500f17db4f713b08fad731a4a0646))


### Refactor

* **client:** one signal helper for both request paths, and test the upload one ([#136](https://github.com/chrischall/vibo-mcp/issues/136)) ([7742f12](https://github.com/chrischall/vibo-mcp/commit/7742f125b545413dcf51b75797e478b7fc06978c)), closes [#134](https://github.com/chrischall/vibo-mcp/issues/134)

## [2.1.0](https://github.com/chrischall/vibo-mcp/compare/v2.0.0...v2.1.0) (2026-09-19)


### Features

* **deps:** take mcp-utils 1.0.0 so server/discover works ([#131](https://github.com/chrischall/vibo-mcp/issues/131)) ([74749d8](https://github.com/chrischall/vibo-mcp/commit/74749d861b9a7fdbce252b5271aaac8ab04a7a1c))


### Bug Fixes

* **deps:** raise the manifest node floor to match mcp-utils 1.0.0 ([#132](https://github.com/chrischall/vibo-mcp/issues/132)) ([d3b939f](https://github.com/chrischall/vibo-mcp/commit/d3b939f6bb2c8fd228d628292304c468a1712015))


### Performance

* **bundle:** drop the zod/v4 alias that doubled dist/bundle.js ([#129](https://github.com/chrischall/vibo-mcp/issues/129)) ([a95e42b](https://github.com/chrischall/vibo-mcp/commit/a95e42b3a81e4c4fe6049e226ce1a7aefa57368a)), closes [#127](https://github.com/chrischall/vibo-mcp/issues/127)

## [2.0.0](https://github.com/chrischall/vibo-mcp/compare/v1.8.2...v2.0.0) (2026-09-19)


### ⚠ BREAKING CHANGES

* **mcp:** migrate server to SDK v2 ([#126](https://github.com/chrischall/vibo-mcp/issues/126))

### Features

* **mcp:** migrate server to SDK v2 ([#126](https://github.com/chrischall/vibo-mcp/issues/126)) ([49a51d0](https://github.com/chrischall/vibo-mcp/commit/49a51d089236df297e3fdd3993f2506b59b09a25))

## [1.8.2](https://github.com/chrischall/vibo-mcp/compare/v1.8.1...v1.8.2) (2026-09-15)


### Bug Fixes

* **deps:** @fetchproxy/server 3.0.1 — capped peer frames, logged load drops, atomic identity writes ([#124](https://github.com/chrischall/vibo-mcp/issues/124)) ([f1e62a5](https://github.com/chrischall/vibo-mcp/commit/f1e62a59b5d7d7899a30aff1523d3cb3809c3855))
* **deps:** bump the production-dependencies group with 3 updates ([#122](https://github.com/chrischall/vibo-mcp/issues/122)) ([eb61a93](https://github.com/chrischall/vibo-mcp/commit/eb61a93028066dfe527e4f4172e25bea9dcea7b7))

## [1.8.1](https://github.com/chrischall/vibo-mcp/compare/v1.8.0...v1.8.1) (2026-09-10)


### Bug Fixes

* **deps:** @chrischall/mcp-utils 0.26.1 ([#118](https://github.com/chrischall/vibo-mcp/issues/118)) ([e4abf10](https://github.com/chrischall/vibo-mcp/commit/e4abf10bbe7dbb7006592dc0f834f3570be03487))
* **deps:** bump hono from 4.13.0 to 4.13.7 ([#116](https://github.com/chrischall/vibo-mcp/issues/116)) ([a735cb5](https://github.com/chrischall/vibo-mcp/commit/a735cb5b0305221d03edd37c48139a44e89e2a74))

## [1.8.0](https://github.com/chrischall/vibo-mcp/compare/v1.7.1...v1.8.0) (2026-09-07)


### Features

* **view:** the rung now reaches every read that asks Vibo for media ([#108](https://github.com/chrischall/vibo-mcp/issues/108)) ([49f0660](https://github.com/chrischall/vibo-mcp/commit/49f0660d0f6ca369973425e9a848cbff93c82378)), closes [#107](https://github.com/chrischall/vibo-mcp/issues/107)

## [1.7.1](https://github.com/chrischall/vibo-mcp/compare/v1.7.0...v1.7.1) (2026-09-04)


### Documentation

* **skill:** document the `view` response-shape parameter ([#105](https://github.com/chrischall/vibo-mcp/issues/105)) ([f0ecdb0](https://github.com/chrischall/vibo-mcp/commit/f0ecdb0c6eb656349d1da4eea53434f6fa6299d6))

## [1.7.0](https://github.com/chrischall/vibo-mcp/compare/v1.6.0...v1.7.0) (2026-09-04)


### Features

* **tools:** compact by default — strip media URLs, and minify every response ([#101](https://github.com/chrischall/vibo-mcp/issues/101)) ([bad36c2](https://github.com/chrischall/vibo-mcp/commit/bad36c2a39611b0cd05afe29ca8b0409dd312fbb))


### Bug Fixes

* **deps:** pick up @chrischall/mcp-utils 0.23.2 ([#104](https://github.com/chrischall/vibo-mcp/issues/104)) ([e3658bb](https://github.com/chrischall/vibo-mcp/commit/e3658bb9ab9263f414c2bd800156ee0d705a59ed))

## [1.6.0](https://github.com/chrischall/vibo-mcp/compare/v1.5.5...v1.6.0) (2026-08-29)


### Features

* **deps:** take @fetchproxy/server 2.2.0 so the concentrator can bind its sandbox address ([#87](https://github.com/chrischall/vibo-mcp/issues/87)) ([9d4b9c7](https://github.com/chrischall/vibo-mcp/commit/9d4b9c75e21b472076cdadf545a9988b06200aaa))

## [1.5.5](https://github.com/chrischall/vibo-mcp/compare/v1.5.4...v1.5.5) (2026-08-28)


### Bug Fixes

* **egress:** declare only the hosts the server process dials in mint.yaml ([#85](https://github.com/chrischall/vibo-mcp/issues/85)) ([1d76992](https://github.com/chrischall/vibo-mcp/commit/1d769926a4365b81cd2d63316266247375a1e1c9))

## [1.5.4](https://github.com/chrischall/vibo-mcp/compare/v1.5.3...v1.5.4) (2026-08-07)


### Refactor

* **connector:** retire the standalone Cloudflare Worker connector ([#70](https://github.com/chrischall/vibo-mcp/issues/70)) ([ccbf3ec](https://github.com/chrischall/vibo-mcp/commit/ccbf3ec8c33933713bc7c241b16cecf6c406c7ba))

## [1.5.3](https://github.com/chrischall/vibo-mcp/compare/v1.5.2...v1.5.3) (2026-08-06)


### Bug Fixes

* **deps:** move to @fetchproxy/server 2.0.0 for the v3 handshake ([#68](https://github.com/chrischall/vibo-mcp/issues/68)) ([65f9f33](https://github.com/chrischall/vibo-mcp/commit/65f9f33973c3927fbd98c866b2d46b96016e0749))

## [1.5.2](https://github.com/chrischall/vibo-mcp/compare/v1.5.1...v1.5.2) (2026-07-30)


### Bug Fixes

* **deps:** bump @fetchproxy/* to 1.7.0 and @chrischall/mcp-utils to 0.14.0 ([#60](https://github.com/chrischall/vibo-mcp/issues/60)) ([100001e](https://github.com/chrischall/vibo-mcp/commit/100001e95ea63f0a61771b12c2133d45a45e70e8))

## [1.5.1](https://github.com/chrischall/vibo-mcp/compare/v1.5.0...v1.5.1) (2026-07-27)


### Bug Fixes

* **deps:** lift @chrischall/mcp-connector to 1.1.1 ([#44](https://github.com/chrischall/vibo-mcp/issues/44)) ([7fe7938](https://github.com/chrischall/vibo-mcp/commit/7fe79385a280182379229680a43c019176ecfb69))
* **songs:** abstain on the SoundCloud check for short-named artists ([#51](https://github.com/chrischall/vibo-mcp/issues/51)) ([16861fb](https://github.com/chrischall/vibo-mcp/commit/16861fbeff52bab7342aa74d8d87041b9f3fc56e)), closes [#49](https://github.com/chrischall/vibo-mcp/issues/49)

## [1.5.0](https://github.com/chrischall/vibo-mcp/compare/v1.4.3...v1.5.0) (2026-07-27)


### Features

* **songs:** grade search results and steer callers to "&lt;Artist&gt; - &lt;Title&gt;" ([#48](https://github.com/chrischall/vibo-mcp/issues/48)) ([6be410c](https://github.com/chrischall/vibo-mcp/commit/6be410c8a914752c33a9a927c42e17ebc4a0a360))

## [1.4.3](https://github.com/chrischall/vibo-mcp/compare/v1.4.2...v1.4.3) (2026-07-20)


### Documentation

* correct the connector deploy runbook ([#39](https://github.com/chrischall/vibo-mcp/issues/39)) ([a369eee](https://github.com/chrischall/vibo-mcp/commit/a369eee332d2a98eb13a6277ad95d279ca9ddbea))

## [1.4.2](https://github.com/chrischall/vibo-mcp/compare/v1.4.1...v1.4.2) (2026-07-19)


### Bug Fixes

* **deps:** move to workers-oauth-provider 0.8.x and mcp-connector 1.0.0 ([#34](https://github.com/chrischall/vibo-mcp/issues/34)) ([6dbf025](https://github.com/chrischall/vibo-mcp/commit/6dbf025776d56fb3d829e36c737d6ede619c181b))

## [1.4.1](https://github.com/chrischall/vibo-mcp/compare/v1.4.0...v1.4.1) (2026-07-19)


### Bug Fixes

* **ci:** run the Workers test pool in CI ([#32](https://github.com/chrischall/vibo-mcp/issues/32)) ([c4c7dd1](https://github.com/chrischall/vibo-mcp/commit/c4c7dd1efc5dabb2add2c0de67b3f94de1f6b3b5))

## [1.4.0](https://github.com/chrischall/vibo-mcp/compare/v1.3.2...v1.4.0) (2026-07-14)


### Features

* add hosted Cloudflare Worker connector (password accounts) ([#29](https://github.com/chrischall/vibo-mcp/issues/29)) ([c27ca4a](https://github.com/chrischall/vibo-mcp/commit/c27ca4a1922c6ccb841a686b489132a7f1ad6453))

## [1.3.2](https://github.com/chrischall/vibo-mcp/compare/v1.3.1...v1.3.2) (2026-07-14)


### Bug Fixes

* **plugin:** move SKILL.md into skills/ directory so plugin skills load ([#23](https://github.com/chrischall/vibo-mcp/issues/23)) ([5fef5f8](https://github.com/chrischall/vibo-mcp/commit/5fef5f8cce78154bb46faff67a888db2829faabd))

## [1.3.1](https://github.com/chrischall/vibo-mcp/compare/v1.3.0...v1.3.1) (2026-07-07)


### Bug Fixes

* bump @chrischall/mcp-utils to ^0.12.0 ([#19](https://github.com/chrischall/vibo-mcp/issues/19)) ([70f50e4](https://github.com/chrischall/vibo-mcp/commit/70f50e4ed3a0b4664355f43e3ad9c5b1cd3ad37f))


### Refactor

* adopt SessionStore from mcp-utils/session ([#17](https://github.com/chrischall/vibo-mcp/issues/17)) ([fcf1d01](https://github.com/chrischall/vibo-mcp/commit/fcf1d01d0a858db023f374a95650ef9021ecb616))


### Documentation

* document first-party dependency-bump label exception ([#22](https://github.com/chrischall/vibo-mcp/issues/22)) ([e002c1d](https://github.com/chrischall/vibo-mcp/commit/e002c1db61c46ce151abfac9a8b1ada956756d02))

## [1.3.0](https://github.com/chrischall/vibo-mcp/compare/v1.2.0...v1.3.0) (2026-06-16)


### Features

* SSO browser token auto-capture (fetchproxy) + docs polish ([#9](https://github.com/chrischall/vibo-mcp/issues/9)) ([7b061b5](https://github.com/chrischall/vibo-mcp/commit/7b061b5038e2cf0bc3a6b3d4603c33e1fd50b226))


### Bug Fixes

* persist captured Vibo session only after GET_ME verify ([#12](https://github.com/chrischall/vibo-mcp/issues/12)) ([976d194](https://github.com/chrischall/vibo-mcp/commit/976d194a634fc8205b5f3dc42aeff0ffcd148792)), closes [#10](https://github.com/chrischall/vibo-mcp/issues/10)
* use the real x-token/x-refresh-token localStorage keys for SSO capture ([#13](https://github.com/chrischall/vibo-mcp/issues/13)) ([a5a5f99](https://github.com/chrischall/vibo-mcp/commit/a5a5f99472e82620e80bb75a2596113320e32c4d))

## [1.2.0](https://github.com/chrischall/vibo-mcp/compare/v1.1.0...v1.2.0) (2026-06-16)


### Features

* v2/v3 tools — song management, comments, song ideas, imports, collaboration, section edits, uploads ([#5](https://github.com/chrischall/vibo-mcp/issues/5)) ([44a0e82](https://github.com/chrischall/vibo-mcp/commit/44a0e82fc9d4ef16de4794a785d4438535de5b42))

## [1.1.0](https://github.com/chrischall/vibo-mcp/compare/v1.0.0...v1.1.0) (2026-06-16)


### Features

* add section planning questions (list + answer) ([#2](https://github.com/chrischall/vibo-mcp/issues/2)) ([26839f5](https://github.com/chrischall/vibo-mcp/commit/26839f5adf5cb5404406609310de70571b191016))
* vibo-mcp — host/couple event music planning for Vibo (vibodj.com) ([bde0038](https://github.com/chrischall/vibo-mcp/commit/bde0038267c0cfef0479d20dec2e37406522f2f1))


### Bug Fixes

* tighten question-answer validation and cover the link path ([#4](https://github.com/chrischall/vibo-mcp/issues/4)) ([bd7c35c](https://github.com/chrischall/vibo-mcp/commit/bd7c35ceb1a0852fe90bf45daf8e854b929aa53e))
