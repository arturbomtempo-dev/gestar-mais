import { Select } from './ui/select';
import { useCalendar } from './calendar-context';

export function UserSelect() {
    const { selectedUserId, filterEventsBySelectedUser } = useCalendar();

    return <Select value={selectedUserId!} onValueChange={filterEventsBySelectedUser}></Select>;
}
