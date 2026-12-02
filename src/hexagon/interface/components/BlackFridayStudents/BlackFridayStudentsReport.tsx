import type { JSX } from 'react';
import { BlackFridayStudentsOpenReport } from '@interface/components/BlackFridayStudents/BlackFridayStudentsOpenReport';
import SectionHeader from '@interface/components/general/SectionHeader/SectionHeader';
import { useState } from 'react';

const TITLE = 'Black Friday Students';

export function BlackFridayStudentsReport(): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section aria-label={TITLE}>
      {/* Mounting the report on open is what loads it, and what resets it to All */}
      {isOpen ? (
        <BlackFridayStudentsOpenReport
          title={TITLE}
          onClose={() => setIsOpen(false)}
        />
      ) : (
        <SectionHeader
          title={TITLE}
          isOpen={false}
          openFunction={() => setIsOpen(true)}
        />
      )}
    </section>
  );
}
