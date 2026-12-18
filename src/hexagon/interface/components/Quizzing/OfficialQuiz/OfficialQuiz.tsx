import type { JSX } from 'react';
import { useOfficialQuizPage } from '@application/useCases/useOfficialQuizPage/useOfficialQuizPage';
import { PageShell } from '@interface/components/general/PageShell/PageShell';
import { Loading } from '@interface/components/Loading';
import { RegularTextQuiz } from '@interface/components/Quizzing/TextQuiz';
import { useLocation, useNavigate } from 'react-router-dom';
import NotFoundPage from 'src/NotFoundPage';

/**
 * The fetch states sit inside `PageShell` so the legacy paper texture does
 * not flash after leaving the setup menu.
 */
export function OfficialQuiz(): JSX.Element {
  const location = useLocation();

  // ["", "officialquizzes", "courseCode", "quizNumber"]
  const relativePath = location.pathname.split('/');
  const courseCode = relativePath[2];

  const quizNumber = Number(relativePath[3]);

  const { quizExamples, isLoading, error, quizTitle, quizSessionRecording } =
    useOfficialQuizPage({
      courseCode,
      quizNumber,
    });

  const navigate = useNavigate();

  if (isLoading) {
    return (
      <PageShell>
        <Loading message="Loading Quiz..." />
      </PageShell>
    );
  }

  if (error) {
    if (
      (error as { response?: { status?: number } })?.response?.status === 404
    ) {
      return <NotFoundPage />;
    }
    console.error(error);
    return (
      <PageShell>
        <h2 className="error">Error Loading Official Quiz</h2>
      </PageShell>
    );
  }

  if (quizExamples) {
    return (
      <RegularTextQuiz
        quizTitle={quizTitle}
        textQuizProps={{
          examples: quizExamples,
          startWithSpanish: false,
          cleanupFunction: () => navigate('/officialquizzes'),
          quizSessionRecording,
        }}
      />
    );
  }

  return (
    <PageShell>
      <div>Error Loading Official Quiz</div>
    </PageShell>
  );
}
