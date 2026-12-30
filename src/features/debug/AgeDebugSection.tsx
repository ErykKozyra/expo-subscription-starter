import { ListItem, ListSection } from '@/components/ui/list-item';
import { useAge } from '@/lib/age';
import { PEOPLE, person, playAs, type Person } from '@/lib/age/tester';

const LABELS: Record<Person, string> = {
  phone: 'As the phone says',
  child: 'Child, under 13',
  teen: 'Teenager, 13 to 17',
  adult: 'Adult',
  law: 'Adult, the law wants a consent first',
};

// English on purpose: debug and E2E builds only.
export function AgeDebugSection() {
  const { group, quiet } = useAge();
  const who = person();
  return (
    <ListSection title="Age">
      <ListItem kind="info" testID="debug-age" title="Now" value={`${group}${quiet ? ', quiet' : ''}`} />
      {(Object.keys(PEOPLE) as Person[]).map((it) => (
        <ListItem key={it} kind="option" testID={`debug-age-${it}`} title={LABELS[it]} selected={who === it} onPress={() => playAs(it)} />
      ))}
    </ListSection>
  );
}
