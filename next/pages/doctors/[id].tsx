import Head from 'next/head';
import { MemberProfilePage } from '../../components/profiles/MemberProfilePage';
export default function DoctorProfile() {
  return (
    <>
      <Head>
        <title>Doctor profile | MedConnect</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <MemberProfilePage kind="doctors" />
    </>
  );
}
