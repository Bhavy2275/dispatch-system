'use client';
import dynamic from 'next/dynamic';

// Dynamically import Agentation with ssr:false inside a Client Component
// (next/dynamic with ssr:false is only allowed inside Client Components)
const Agentation = dynamic(
  () => import('agentation').then((m) => m.Agentation),
  { ssr: false }
);

export default function AgentationWrapper() {
  return <Agentation />;
}
