# alr.bin.gz

All-sky light pollution ratio on a 2 arc-minute grid. Licence: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

This product was made utilizing VIIRS Nighttime Lights (VNL) data produced by the Earth Observation Group, Payne Institute for Public Policy, Colorado School of Mines.

Source file: `VNL_npp_2025_global_vcmslcfg_v2_c202604011200.average_masked`. Changes: weighted by pixel area, convolved with the skyglow model of Duriscoe et al. (2018), resampled, quantized and masked to land with Natural Earth polygons.

Method and format: [docs/light-pollution.md](../../docs/light-pollution.md). All credits: [ATTRIBUTIONS.md](../../ATTRIBUTIONS.md#light-pollution).
