import { capitalize } from '../utils/formatters';

const styles = {
  draft: 'badge-draft',
  pending: 'badge-pending',
  approved: 'badge-approved',
  rejected: 'badge-rejected',
};

export default function StatusBadge({ status }) {
  return (
    <span className={styles[status] || styles.draft}>
      {capitalize(status)}
    </span>
  );
}
