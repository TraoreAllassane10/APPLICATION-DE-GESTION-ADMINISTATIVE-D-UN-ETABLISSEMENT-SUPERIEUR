import FraisAnnexeController from '@/actions/App/Modules/FraisAnnexe/Controllers/FraisAnnexeController';
import { NavFooter } from '@/components/nav-footer';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import {
    bulletins,
    dashboard,
    enseignements,
    evaluations,
    filiere,
    historique,
    niveau,
    professeur,
    utilisateur,
} from '@/routes';
import { Auth, type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    BellDotIcon,
    ClipboardList,
    ClipboardPen,
    Coins,
    CreditCard,
    GraduationCap,
    History,
    Layers,
    LayoutDashboard,
    ListRestart,
    Presentation,
    Receipt,
    Settings2,
    Sheet,
    TrendingUp,
    User,
    UserCheck,
    UserCog,
    Users,
} from 'lucide-react';
import AppLogo from './app-logo';
import { NavMain } from './nav-main';

export function AppSidebar() {
    const { auth } = usePage<{ auth: Auth }>().props;

    const isAdmin = auth.user?.roles?.some(
        (role) => role.name == 'Administrateur',
    );

    const isComptable = auth.user?.roles?.some(
        (role) => role.name === 'Comptable',
    );

    const isSecretaireScolarite = auth.user?.roles?.some(
        (role) => role.name == 'Secrétaire de scolarité',
    );

    const isProfesseur = auth.user?.roles?.some(
        (role) => role.name == 'Professeur',
    );

    const isInspecteurPedagogie = auth.user?.roles?.some(
        (role) => role.name == 'Inspecteur pedagogique',
    );

    const mainNavItems: NavItem[] = [
        // Onglets disponible que pour les administrateurs
        ...(isAdmin
            ? [
                  {
                      title: 'Dashboard',
                      href: dashboard(),
                      icon: LayoutDashboard,
                  },
                  {
                      title: 'Etudiant',
                      href: '/etudiants',
                      icon: Users,
                  },

                  {
                      title: 'Inscriptions',
                      href: '/inscriptions',
                      icon: ClipboardList,
                  },
                  {
                      title: 'Filières',
                      href: filiere(),
                      icon: Layers,
                  },
                  {
                      title: 'Classes',
                      href: niveau(),
                      icon: GraduationCap,
                  },
                  {
                      title: 'Scolarités',
                      href: '/scolarite',
                      icon: Receipt,
                  },
                  {
                      title: 'Frais annexes',
                      href: FraisAnnexeController.index(),
                      icon: Coins,
                  },
                  {
                      title: 'Paiements',
                      href: '/paiements',
                      icon: CreditCard,
                  },
                  {
                      title: 'Utilisateurs',
                      href: utilisateur(),
                      icon: UserCog,
                  },
                  {
                      title: 'Historiques des activités',
                      href: historique(),
                      icon: History,
                  },
              ]
            : []),

        // Onglets disponnible que pour les comptables
        ...(isComptable
            ? [
                  {
                      title: 'Dashboard',
                      href: dashboard(),
                      icon: LayoutDashboard,
                  },
                  {
                      title: 'Inscriptions',
                      href: '/inscriptions',
                      icon: ClipboardList,
                  },
                  {
                      title: 'Scolarités',
                      href: '/scolarite',
                      icon: Receipt,
                  },
                  {
                      title: 'Frais annexes',
                      href: FraisAnnexeController.index(),
                      icon: Coins,
                  },
                  {
                      title: 'Paiements',
                      href: '/paiements',
                      icon: CreditCard,
                  },
              ]
            : []),

        // Onglets disponible que pour les administrateurs
        ...(isSecretaireScolarite
            ? [
                  {
                      title: 'Dashboard',
                      href: dashboard(),
                      icon: LayoutDashboard,
                  },
                  {
                      title: 'Etudiant',
                      href: '/etudiants',
                      icon: Users,
                  },

                  {
                      title: 'Inscriptions',
                      href: '/inscriptions',
                      icon: ClipboardList,
                  },

                  {
                      title: 'Classes',
                      href: niveau(),
                      icon: GraduationCap,
                  },
                  {
                      title: 'Enseignants',
                      href: professeur(),
                      icon: UserCheck,
                  },
              ]
            : []),

        // Onglets disponible pour inspecteur pédagogique
        ...(isInspecteurPedagogie
            ? [
                  {
                      title: 'Dashboard',
                      href: dashboard(),
                      icon: LayoutDashboard,
                  },
                  {
                      title: 'Filières',
                      href: filiere(),
                      icon: Layers,
                  },
                  {
                      title: 'Classes',
                      href: niveau(),
                      icon: GraduationCap,
                  },
                  {
                      title: 'Cours',
                      href: '/cours',
                      icon: Presentation,
                  },
                  {
                      title: 'Enseignants',
                      href: professeur(),
                      icon: UserCheck,
                  },
                  {
                      title: 'Enseignements',
                      href: enseignements(),
                      icon: ListRestart,
                  },
                  {
                      title: 'Evaluations',
                      href: evaluations(),
                      icon: ClipboardPen,
                  },
                  {
                      title: 'Moyennes',
                      href: '/moyennes',
                      icon: TrendingUp,
                  },
                  {
                      title: 'Bulletins',
                      href: bulletins(),
                      icon: Sheet,
                  },
              ]
            : []),

        // Onglets disponible pour les professeurs
        ...(isProfesseur
            ? [
                  {
                      title: 'Dashboard',
                      href: '/professeur/dashboard',
                      icon: LayoutDashboard,
                  },
                  {
                      title: 'Evaluations',
                      href: '/professeur/evaluations',
                      icon: ClipboardPen,
                  },
                  {
                      title: 'Moyennes',
                      href: '/professeur/moyennes',
                      icon: TrendingUp,
                  },
              ]
            : []),

        {
            title: 'Centre de notification',
            href: '/notifications',
            icon: BellDotIcon,
        },
    ];

    const mainNavItemsPersonnel: NavItem[] = [
        {
            title: 'Personnels',
            href: '/personnels',
            icon: User,
        },
    ];

    const footerNavItems: NavItem[] = [
        {
            title: 'Configurations',
            href: '/configurations',
            icon: Settings2,
        },
    ];

    return (
        <Sidebar
            collapsible="icon"
            variant="inset"
            className="border-r border-white/5 bg-slate-950"
        >
            <SidebarHeader className="border-b border-white/5 pb-3">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="hover:bg-white/5"
                        >
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="overflow-y-auto px-2 py-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <NavMain items={mainNavItems} title="Gestion académique" />
                {isAdmin && (
                    <NavMain items={mainNavItemsPersonnel} title="Personnel" />
                )}
            </SidebarContent>

            <SidebarFooter className="border-t border-white/5 p-2">
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
