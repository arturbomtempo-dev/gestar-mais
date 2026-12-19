'use client';

import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ScheduleSelector } from '@/components/ScheduleSelector';
import { useAuth } from '@/hooks/use-auth';
import { buildSchedulingUrl } from '@/lib/scheduling';
import { slideFromLeft, slideFromRight } from '../animations';
import { useCalendar } from '../CalendarContext';
import { DateNavigator } from '../DateNavigator';
import { FilterEvents } from '../FilterEvents';
import { TodayButton } from '../TodayButton';
import { Button } from '../ui/button';
import { UserSelect } from '../UserSelect';
import { ViewTabs } from '../ViewTabs';

export function CalendarHeader() {
    const { view, events } = useCalendar();
    const { user } = useAuth();
    const router = useRouter();
    const isNurse = user?.role === 'NURSE';

    return (
        <div className="flex flex-col gap-4 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
            <motion.div
                className="flex items-center gap-3"
                variants={slideFromLeft}
                initial="initial"
                animate="animate"
                transition={{ stiffness: 100, damping: 20 }}
            >
                <TodayButton />
                <DateNavigator view={view} events={events} />
            </motion.div>

            <motion.div
                className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-1.5"
                variants={slideFromRight}
                initial="initial"
                animate="animate"
                transition={{ stiffness: 100, damping: 20 }}
            >
                <div className="options flex-wrap flex items-center gap-4 md:gap-2">
                    <FilterEvents />
                    <ViewTabs />
                </div>

                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-1.5">
                    <UserSelect />
                    {isNurse ? (
                        <ScheduleSelector viewMode={false} />
                    ) : (
                        <Button
                            variant="default"
                            onClick={() => router.push(buildSchedulingUrl({}))}
                        >
                            <Plus className="h-4 w-4" />
                            Agendar Consulta
                        </Button>
                    )}
                </div>
            </motion.div>
        </div>
    );
}
