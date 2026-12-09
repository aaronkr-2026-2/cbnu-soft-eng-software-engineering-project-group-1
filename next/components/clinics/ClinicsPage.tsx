import { DirectoryPage } from '../directory/DirectoryPage';
import { ClinicCard } from './ClinicCard';

export function ClinicsPage() {
  return (
    <DirectoryPage
      kind="clinics"
      renderEntry={(clinic) => <ClinicCard key={clinic._id} clinic={clinic} />}
    />
  );
}
