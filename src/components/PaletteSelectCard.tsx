import { PRESET_COLOR_PALETTES } from "../constants/defaultData";

type PaletteName = keyof typeof PRESET_COLOR_PALETTES;

interface PaletteSelectCardProps {
    palette: PaletteName;
}

export function PaletteSelectCard({ palette }: PaletteSelectCardProps) {
    return (
        <>
            <p>현재 선택: {palette}</p>
        </>
    );
}