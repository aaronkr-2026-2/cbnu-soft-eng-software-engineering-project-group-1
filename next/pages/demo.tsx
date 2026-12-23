import Head from 'next/head';
import { DemoWorkspace } from '../components/demo/DemoWorkspace';

export default function Demo() {
  return (
    <>
      <Head>
        <title>Browser demo | MedConnect</title>
        <meta
          name="description"
          content="Explore MedConnect as a fictional patient, doctor, or clinic."
        />
      </Head>
      <DemoWorkspace />
    </>
  );
}
