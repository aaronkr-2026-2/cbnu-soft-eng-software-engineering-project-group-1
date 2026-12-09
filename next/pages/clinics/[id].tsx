import Head from 'next/head';
import { MemberProfilePage } from '../../components/profiles/MemberProfilePage';
export default function ClinicProfile() {
  return (
    <>
      <Head>
        <title>Clinic profile | MedConnect</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <MemberProfilePage kind="clinics" />
    </>
  );
}
