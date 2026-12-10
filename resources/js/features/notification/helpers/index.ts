import dayjs from 'dayjs';
import {
    Bell,
    ClipboardList,
    PencilLine,
    UserPlus,
    type LucideIcon,
} from 'lucide-react';
import { EtudiantCreeNotification } from '../types/notification.types';

// Écart en jours de calendrier (et non en tranches de 24 h)
const joursEcoules = (iso: string) =>
    dayjs().startOf('day').diff(dayjs(iso).startOf('day'), 'day');

export function formatRelativeDate(iso: string): string {
    const minutes = dayjs().diff(dayjs(iso), 'minute');
    const heures = dayjs().diff(dayjs(iso), 'hour');
    const jours = joursEcoules(iso);

    if (minutes < 1) return "À l'instant";
    if (jours === 0) {
        if (minutes < 60)
            return `Il y a ${minutes} minute${minutes > 1 ? 's' : ''}`;
        return `Il y a ${heures} heure${heures > 1 ? 's' : ''}`;
    }
    if (jours === 1) return 'Hier';
    return `Il y a ${jours} jours`;
}

export function groupByDay(
    notifs: EtudiantCreeNotification[],
): [string, EtudiantCreeNotification[]][] {
    const groups: Record<string, EtudiantCreeNotification[]> = {};

    notifs.forEach((n) => {
        const jours = joursEcoules(n.created_at);
        const label =
            jours <= 0
                ? "Aujourd'hui"
                : jours === 1
                  ? 'Hier'
                  : `Il y a ${jours} jours`;
        if (!groups[label]) groups[label] = [];
        groups[label].push(n);
    });

    return Object.entries(groups);
}

interface TypeNotification {
    icon: LucideIcon;
    className: string;
}

const typeConfig: Record<string, TypeNotification> = {
    'App\\Notifications\\EtudiantCreatedNotification': {
        icon: UserPlus,
        className:
            'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
    },
    'App\\Notifications\\EvaluationCreatedNotification': {
        icon: ClipboardList,
        className:
            'bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-300',
    },
    'App\\Notifications\\NoteEditedNotification': {
        icon: PencilLine,
        className:
            'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
    },
};

// Un type inconnu ne doit jamais faire planter la page
export const getTypeConfig = (type: string): TypeNotification =>
    typeConfig[type] ?? {
        icon: Bell,
        className: 'bg-muted text-muted-foreground',
    };
