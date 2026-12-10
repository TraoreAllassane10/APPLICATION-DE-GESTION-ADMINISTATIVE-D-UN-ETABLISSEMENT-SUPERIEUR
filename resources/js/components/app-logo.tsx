import AppLogoIcon from './app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-9 shrink-0 items-center justify-center overflow-hidden rounded-md bg-white [&>img]:size-full [&>img]:object-contain">
                <AppLogoIcon />
            </div>
            <div className="grid min-w-0 flex-1 text-left group-data-[collapsible=icon]:hidden">
                <span className="truncate text-[15px] leading-tight font-semibold text-white">
                    INEC Daloa
                </span>
                <span className="truncate text-xs font-medium text-sidebar-foreground">
                    Gestion académique
                </span>
            </div>
        </>
    );
}
