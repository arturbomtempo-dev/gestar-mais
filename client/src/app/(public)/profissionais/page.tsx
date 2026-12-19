import { NursesGrid } from './_components/NursesGrid';

export default function ProfessionalsPage() {
    return (
        <div className="min-h-screen bg-gray-50 pt-16 pl-0 sm:pt-0">
            <div className="p-4 sm:p-6 lg:p-8">
                <div className="mx-auto max-w-7xl">
                    <NursesGrid />
                </div>
            </div>
        </div>
    );
}
