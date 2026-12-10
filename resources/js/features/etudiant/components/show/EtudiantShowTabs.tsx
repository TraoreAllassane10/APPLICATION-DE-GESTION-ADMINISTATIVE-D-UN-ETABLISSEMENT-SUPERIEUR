import { cn } from '@/lib/utils';
import { KeyboardEvent, useRef } from 'react';
import { ShowTabs, Tab } from '../../types/etudiant.types';

interface EtudiantShowTabsProps {
    Tabs: ShowTabs[];
    activeTab: Tab;
    onActiveTab: (value: Tab) => void;
}

const EtudiantShowTabs = ({
    Tabs,
    activeTab,
    onActiveTab,
}: EtudiantShowTabsProps) => {
    const refs = useRef<(HTMLButtonElement | null)[]>([]);

    // Navigation clavier entre onglets (flèches, Début, Fin)
    const handleKeyDown = (
        e: KeyboardEvent<HTMLButtonElement>,
        index: number,
    ) => {
        let cible: number | null = null;
        if (e.key === 'ArrowRight') cible = (index + 1) % Tabs.length;
        if (e.key === 'ArrowLeft')
            cible = (index - 1 + Tabs.length) % Tabs.length;
        if (e.key === 'Home') cible = 0;
        if (e.key === 'End') cible = Tabs.length - 1;
        if (cible === null) return;

        e.preventDefault();
        onActiveTab(Tabs[cible].id);
        refs.current[cible]?.focus();
    };

    return (
        <div
            role="tablist"
            aria-label="Sections du dossier étudiant"
            className="flex gap-6 overflow-x-auto rounded-t-xl border-b bg-card px-4 sm:px-6"
        >
            {Tabs.map(({ id, label, icon: Icon }, index) => {
                const actif = activeTab === id;
                return (
                    <button
                        key={id}
                        ref={(el) => {
                            refs.current[index] = el;
                        }}
                        type="button"
                        role="tab"
                        id={`tab-${id}`}
                        aria-selected={actif}
                        aria-controls={`panel-${id}`}
                        tabIndex={actif ? 0 : -1}
                        onClick={() => onActiveTab(id)}
                        onKeyDown={(e) => handleKeyDown(e, index)}
                        className={cn(
                            '-mb-px inline-flex items-center gap-2 border-b-2 py-4 text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                            actif
                                ? 'border-primary text-primary'
                                : 'border-transparent text-muted-foreground hover:text-foreground',
                        )}
                    >
                        <Icon className="size-4" aria-hidden="true" />
                        {label}
                    </button>
                );
            })}
        </div>
    );
};

export default EtudiantShowTabs;
