# OpenSTA identity verification — offline, no EDA

**Partial, not `PASS`.** `opensta_revision=7a034b56de14b485ddf8fd97b420a6f37a91c00d`, `OpenSTA 3.1.0`, `numeric_timing_comparison=NOT_EVALUATED`. No EDA, no install/rebuild/modification, no global tool change. Exact machine record `OPENSTA_IDENTITY_VERIFICATION.json`.

## Verified facts
- Installed standalone `D:\tools\opensta\bin\sta`, source/package `D:\tools\opensta`.
- `STA_VERSION "3.1.0"`, `STA_GIT_SHA1 "7a034b56de14b485ddf8fd97b420a6f37a91c00d"` in `include/sta/StaConfig.hh`.
- Same source `git rev-parse HEAD`, `CMakeLists.txt project(STA VERSION 3.1.0)`, `CMAKE_PROJECT_VERSION=3.1.0`, `CMAKE_BUILD_TYPE=Release`, `CMAKE_INSTALL_PREFIX=/mnt/d/tools/opensta`.
- Installed `bin/sta` `SHA-256 EA4DD5F16ADC60F12703D3BB06DC76DF8E8AD933F4471C35AB1783EBC8D75E43`, `7,250,144` bytes. `build/sta` `DB391857DA40F8CB67AEED736619A17F90C29AC2F05012D7B5D199F7DC72A962`, not identical to installed. `libOpenSTA.a` installed/build `352D6DBFA1C03EC3E75A7ACF28631E9CE09C505D28C3AA03C1DC089106AA6156`.
- `build/CMakeCache.txt`, `build/install_manifest.txt`, `build/compile_commands.json`, `build/CMakeFiles`, generated sources. Recorded original build `/mnt/d/tools/src/OpenSTA`, no rebuild. CUDD `3.0.0`, `libcudd`, TCL `TCL_READLINE=0`, zlib `ZLIB_FOUND`, `Eigen3`, C++20, compiler records. No package manager/signature proof. `opensta_revision` recorded-sample `UNKNOWN`, not overwritten historical evidence.

## ORFS compatibility
ORFS `25b6429c1644a8682852646bebf19ff164402c76`, `25b6429-dirty`, `OPENROAD_EXE`, `OpenSTA` embedded. `D:\tools\OpenROAD-flow-scripts\tools\OpenROAD` empty. ORFS `OpenROAD bazel-nostamp`, `D:\tools\openroad\bin\openroad`, `openroad_sha256=c1b90e0af69bc9779cde8fd1579a92a10738ddebb9ea16e459f280556c349ee9`. `OpenROAD` source `629aa76b94ae420170d18692016a7be9101a53e7`, embedded `src/sta` `F8E13CBF12D02A07A2D1EC4A64F3E6985B747EAB`, `f8e13cbf-dirty`, `v2.2.0-2663-gf8e13cbf`. Standalone `OpenSTA 3.1.0` not assumed ORFS-embedded `f8e...`, no `OpenROAD=OpenSTA`, no `OpenSTA=ORFS`. `scripts/audit_timing.tcl` `::sta::find_timing -full_update`, `sta_find_timing`, no `update_timing`. `timing_qualification=NOT_EVALUATED`, `timing_update=UNKNOWN`, `opensta_revision=UNKNOWN` honest for unrecorded runs.

**Not verified:** no actual `sta`/OpenROAD execution, no `info commands`, no `::sta::find_timing`, no `ORFS` run, no dynamic dependency load, no current host `WSL` `Linux` check, no `opensta_revision` output capture, no `PASS`, no numeric. `opensta_revision=UNKNOWN` for recorded outputs remains. 
